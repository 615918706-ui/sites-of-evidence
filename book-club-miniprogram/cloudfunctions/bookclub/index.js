var cloud = require('wx-server-sdk')
var config = require('./config.js')

cloud.init({ env: cloud.DYNAMIC_CURRENT_ENV })

var db = cloud.database()

function fail(code, message) {
  return { ok: false, code: code, message: message }
}

function clean(value, max) {
  return String(value == null ? '' : value).replace(/[\u0000-\u001f]/g, '').trim().slice(0, max)
}

function pad(n) {
  return n < 10 ? '0' + n : '' + n
}

function formatMs(ms) {
  var n = Number(ms)
  if (!n) return ''
  var shifted = new Date(n + 8 * 60 * 60 * 1000)
  return shifted.getUTCFullYear() + '-' + pad(shifted.getUTCMonth() + 1) + '-' + pad(shifted.getUTCDate()) + ' ' + pad(shifted.getUTCHours()) + ':' + pad(shifted.getUTCMinutes())
}

function stamp() {
  var shifted = new Date(Date.now() + 8 * 60 * 60 * 1000)
  return shifted.getUTCFullYear() + pad(shifted.getUTCMonth() + 1) + pad(shifted.getUTCDate()) + '-' + pad(shifted.getUTCHours()) + pad(shifted.getUTCMinutes())
}

function csvCell(value) {
  var text = value == null ? '' : String(value)
  if (/^[=+\-@]/.test(text)) text = "'" + text
  if (/[",\n\r]/.test(text)) text = '"' + text.replace(/"/g, '""') + '"'
  return text
}

function toCsv(rows) {
  var header = ['姓名', '手机号', '公司或职业', '活动', '活动日期', '人数', '了解渠道', '备注', '提交时间', '记录编号']
  var lines = [header.map(csvCell).join(',')]
  rows.forEach(function (row) {
    lines.push([
      row.name,
      row.phone,
      row.company,
      row.activityTitle,
      row.activityDate,
      row.attendees,
      row.source,
      row.notes,
      row.createdAtText,
      row.id,
    ].map(csvCell).join(','))
  })
  return lines.join('\r\n')
}

function isDuplicateError(err) {
  var message = ((err && (err.errMsg || err.message)) || '') + ''
  var code = err && (err.errCode || err.code)
  if (code === -502005 || code === -501001) return true
  return /duplicate|E11000|唯一|重复/.test(message)
}

function ensureAdmin(openid) {
  var list = config.adminOpenids || []
  if (!openid || list.indexOf(openid) === -1) return fail('FORBIDDEN', '没有访问权限')
  return null
}

function whoami(openid) {
  var list = config.adminOpenids || []
  return {
    ok: true,
    openid: openid || '',
    isAdmin: !!(openid && list.indexOf(openid) !== -1),
  }
}

function parseSignup(event) {
  var name = clean(event.name, 20)
  var phone = clean(event.phone, 11)
  var company = clean(event.company, 40)
  var activityId = clean(event.activityId, 40)
  var activityTitle = clean(event.activityTitle, 40)
  var activityDate = clean(event.activityDate, 40)
  var source = clean(event.source, 20)
  var notes = clean(event.notes, config.maxNotes)
  var clientRequestId = clean(event.clientRequestId, 40)
  var attendees = Number(event.attendees)

  if (name.length < 2 || !/^[\u4e00-\u9fa5A-Za-z·.\s-]+$/.test(name)) {
    return fail('BAD_INPUT', '请填写真实姓名')
  }
  if (!/^1[3-9]\d{9}$/.test(phone)) return fail('BAD_INPUT', '请填写 11 位中国大陆手机号')
  if (company.length < 2) return fail('BAD_INPUT', '请填写公司或职业')
  if (!/^[A-Za-z0-9_-]{1,40}$/.test(activityId) || !activityTitle) {
    return fail('BAD_INPUT', '请选择一场活动')
  }
  if (!Number.isInteger(attendees) || attendees < 1 || attendees > config.maxAttendees) {
    return fail('BAD_INPUT', '单次报名不超过 ' + config.maxAttendees + ' 人')
  }
  if (!source) return fail('BAD_INPUT', '请选择你如何知道我们')
  if (notes.length > config.maxNotes) return fail('BAD_INPUT', '备注过长')
  if (event.consent !== true) return fail('NO_CONSENT', '请先同意隐私说明')
  if (clientRequestId && !/^[A-Za-z0-9_-]{8,40}$/.test(clientRequestId)) {
    return fail('BAD_INPUT', '请求无效，请重试')
  }

  return {
    ok: true,
    value: {
      name: name,
      phone: phone,
      company: company,
      activityId: activityId,
      activityTitle: activityTitle,
      activityDate: activityDate,
      attendees: attendees,
      source: source,
      notes: notes,
      clientRequestId: clientRequestId,
    },
  }
}

function mapRow(row) {
  return {
    id: row._id,
    name: row.name,
    phone: row.phone,
    company: row.company,
    activityId: row.activityId,
    activityTitle: row.activityTitle,
    activityDate: row.activityDate || '',
    attendees: row.attendees,
    source: row.source,
    notes: row.notes || '',
    createdAtMs: row.createdAtMs || 0,
    createdAtText: formatMs(row.createdAtMs),
  }
}

async function findSignup(where) {
  var res = await db.collection(config.collections.signups).where(where).limit(1).get()
  return res.data && res.data[0]
}

async function submit(openid, event) {
  if (!openid) return fail('NO_AUTH', '请在微信内打开后再报名')
  var parsed = parseSignup(event)
  if (!parsed.ok) return parsed
  var value = parsed.value
  var signups = config.collections.signups
  var locks = config.collections.locks

  if (value.clientRequestId) {
    var sameRequest = await findSignup({
      clientRequestId: value.clientRequestId,
      phone: value.phone,
    })
    if (sameRequest) return { ok: true, id: sameRequest._id, idempotent: true }
  }

  var existed = await findSignup({
    phone: value.phone,
    activityId: value.activityId,
  })
  if (existed) return fail('DUPLICATE', '你已报名这场，不用再提交一次')

  var lockId = value.activityId + '_' + value.phone
  try {
    await db.collection(locks).add({
      data: {
        _id: lockId,
        createdAtMs: Date.now(),
      },
    })
  } catch (err) {
    if (!isDuplicateError(err)) throw err
    var again = await findSignup({
      phone: value.phone,
      activityId: value.activityId,
    })
    if (again && value.clientRequestId && again.clientRequestId === value.clientRequestId) {
      return { ok: true, id: again._id, idempotent: true }
    }
    if (again) return fail('DUPLICATE', '你已报名这场，不用再提交一次')
    var lock
    try {
      lock = await db.collection(locks).doc(lockId).get()
    } catch (readErr) {
      lock = null
    }
    var createdAtMs = lock && lock.data && lock.data.createdAtMs
    if (createdAtMs && Date.now() - createdAtMs > 2 * 60 * 1000) {
      try { await db.collection(locks).doc(lockId).remove() } catch (ignore) {}
      return fail('RETRY', '请再提交一次')
    }
    return fail('PENDING', '正在提交，请稍候再试')
  }

  try {
    var countRes = await db.collection(signups).where({ openid: openid }).count()
    if (countRes.total >= 30) {
      try { await db.collection(locks).doc(lockId).remove() } catch (ignore) {}
      return fail('LIMIT', '提交次数过多，请稍后再试')
    }
    var createdAtMs = Date.now()
    var added = await db.collection(signups).add({
      data: {
        name: value.name,
        phone: value.phone,
        company: value.company,
        activityId: value.activityId,
        activityTitle: value.activityTitle,
        activityDate: value.activityDate,
        attendees: value.attendees,
        source: value.source,
        notes: value.notes,
        consent: true,
        consentAtMs: createdAtMs,
        clientRequestId: value.clientRequestId,
        openid: openid,
        createdAt: db.serverDate(),
        createdAtMs: createdAtMs,
      },
    })
    return { ok: true, id: added._id }
  } catch (err) {
    try { await db.collection(locks).doc(lockId).remove() } catch (ignore) {}
    throw err
  }
}

async function fetchSignups(activityId) {
  var all = []
  var skip = 0
  var pageSize = 100
  while (all.length < 2000) {
    var query = db.collection(config.collections.signups)
    if (activityId) query = query.where({ activityId: activityId })
    var res = await query.skip(skip).limit(pageSize).get()
    var batch = res.data || []
    all = all.concat(batch)
    if (batch.length < pageSize) break
    skip += pageSize
  }
  all.sort(function (a, b) { return (b.createdAtMs || 0) - (a.createdAtMs || 0) })
  return all
}

async function list(openid, event) {
  var denied = ensureAdmin(openid)
  if (denied) return denied
  var activityId = clean(event.activityId, 40)
  if (activityId && !/^[A-Za-z0-9_-]{1,40}$/.test(activityId)) {
    return fail('BAD_INPUT', '活动筛选无效')
  }
  var all = await fetchSignups(activityId)
  return {
    ok: true,
    total: all.length,
    truncated: all.length > 200,
    list: all.slice(0, 200).map(mapRow),
  }
}

async function exportCsv(openid, event) {
  var denied = ensureAdmin(openid)
  if (denied) return denied
  var activityId = clean(event.activityId, 40)
  if (activityId && !/^[A-Za-z0-9_-]{1,40}$/.test(activityId)) {
    return fail('BAD_INPUT', '活动筛选无效')
  }
  var all = await fetchSignups(activityId)
  if (!all.length) return fail('EMPTY', '还没有报名记录')
  var rows = all.map(mapRow)
  var fileContent = Buffer.from('\uFEFF' + toCsv(rows), 'utf8')
  var cloudPath = 'exports/signups-' + stamp() + '.csv'
  var upload = await cloud.uploadFile({
    cloudPath: cloudPath,
    fileContent: fileContent,
  })
  var tempFileURL = ''
  try {
    var temp = await cloud.getTempFileURL({ fileList: [upload.fileID] })
    tempFileURL = (temp.fileList && temp.fileList[0] && temp.fileList[0].tempFileURL) || ''
  } catch (err) {}
  return {
    ok: true,
    count: rows.length,
    fileID: upload.fileID,
    tempFileURL: tempFileURL,
    fileName: '读书会报名-' + stamp() + '.csv',
  }
}

async function remove(openid, event) {
  var denied = ensureAdmin(openid)
  if (denied) return denied
  var id = clean(event.id, 64)
  if (!/^[A-Za-z0-9_-]{1,64}$/.test(id)) return fail('BAD_INPUT', '记录无效')
  var doc
  try {
    doc = await db.collection(config.collections.signups).doc(id).get()
  } catch (err) {
    return fail('NOT_FOUND', '没有找到这条报名')
  }
  var row = doc && doc.data
  if (!row) return fail('NOT_FOUND', '没有找到这条报名')
  await db.collection(config.collections.signups).doc(id).remove()
  if (row.activityId && row.phone) {
    try {
      await db.collection(config.collections.locks).doc(row.activityId + '_' + row.phone).remove()
    } catch (err) {}
  }
  return { ok: true }
}

exports.main = async function (event) {
  var wxContext = cloud.getWXContext()
  var openid = wxContext.OPENID || ''
  var action = event && event.action
  try {
    if (action === 'whoami') return whoami(openid)
    if (action === 'submit') return await submit(openid, event || {})
    if (action === 'list') return await list(openid, event || {})
    if (action === 'export') return await exportCsv(openid, event || {})
    if (action === 'remove') return await remove(openid, event || {})
    return fail('BAD_ACTION', '未知操作')
  } catch (err) {
    console.error(action, err && err.errCode, err && (err.errMsg || err.message))
    return fail('SERVER', '服务暂时不可用，请稍后再试')
  }
}
