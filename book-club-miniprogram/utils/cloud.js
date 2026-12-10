var club = require('../config/club.js')
var validate = require('./validate.js')
var csv = require('./csv.js')
var format = require('./format.js')

var STORAGE_KEY = 'shiguang_signups_v1'

function readAll() {
  try {
    var raw = wx.getStorageSync(STORAGE_KEY)
    return Array.isArray(raw) ? raw : []
  } catch (err) {
    return []
  }
}

function writeAll(list) {
  wx.setStorageSync(STORAGE_KEY, list)
}

function isMockAdmin() {
  return !!club.devPreviewAsAdmin
}

function forbidden() {
  return { ok: false, code: 'FORBIDDEN', message: '没有访问权限' }
}

function publicRow(row) {
  return {
    id: row.id,
    name: row.name,
    phone: row.phone,
    company: row.company,
    activityId: row.activityId,
    activityTitle: row.activityTitle,
    activityDate: row.activityDate,
    attendees: row.attendees,
    source: row.source,
    notes: row.notes || '',
    createdAtMs: row.createdAtMs || 0,
    createdAtText: row.createdAtText || format.formatMs(row.createdAtMs),
  }
}

function mockWhoami() {
  return {
    ok: true,
    mock: true,
    openid: '',
    isAdmin: isMockAdmin(),
  }
}

function mockSubmit(data) {
  var parsed = validate.validateSignup(data, {
    maxAttendees: club.maxAttendees,
    maxNotes: club.maxNotes,
  })
  if (!parsed.ok) {
    return {
      ok: false,
      code: 'BAD_INPUT',
      message: parsed.first ? parsed.first.message : '请完善报名信息',
      errors: parsed.errors,
    }
  }
  var title = validate.trim(data.activityTitle)
  var when = validate.trim(data.activityDate)
  if (!title) return { ok: false, code: 'BAD_INPUT', message: '请选择一场活动' }

  var value = parsed.value
  var all = readAll()
  var i
  for (i = 0; i < all.length; i++) {
    if (all[i].phone === value.phone && all[i].activityId === value.activityId) {
      if (data.clientRequestId && all[i].clientRequestId === data.clientRequestId) {
        return { ok: true, id: all[i].id, idempotent: true }
      }
      return { ok: false, code: 'DUPLICATE', message: '你已报名这场，不用再提交一次' }
    }
  }

  var createdAtMs = Date.now()
  var row = {
    id: 'local_' + createdAtMs.toString(36),
    name: value.name,
    phone: value.phone,
    company: value.company,
    activityId: value.activityId,
    activityTitle: title.slice(0, 40),
    activityDate: when.slice(0, 40),
    attendees: value.attendees,
    source: value.source,
    notes: value.notes,
    clientRequestId: data.clientRequestId || '',
    createdAtMs: createdAtMs,
    createdAtText: format.formatMs(createdAtMs),
  }
  all.unshift(row)
  writeAll(all)
  return { ok: true, id: row.id }
}

function mockList(data) {
  if (!isMockAdmin()) return forbidden()
  var activityId = data.activityId || ''
  var all = readAll().filter(function (row) {
    return !activityId || row.activityId === activityId
  })
  all.sort(function (a, b) { return (b.createdAtMs || 0) - (a.createdAtMs || 0) })
  return {
    ok: true,
    total: all.length,
    truncated: all.length > 200,
    list: all.slice(0, 200).map(publicRow),
  }
}

function mockExport(data) {
  if (!isMockAdmin()) return forbidden()
  var activityId = (data && data.activityId) || ''
  var all = readAll().filter(function (row) {
    return !activityId || row.activityId === activityId
  }).sort(function (a, b) {
    return (b.createdAtMs || 0) - (a.createdAtMs || 0)
  })
  if (!all.length) return { ok: false, code: 'EMPTY', message: '还没有报名记录' }
  var filePath = wx.env.USER_DATA_PATH + '/signups.csv'
  wx.getFileSystemManager().writeFileSync(filePath, '\uFEFF' + csv.build(all.map(publicRow)), 'utf8')
  return {
    ok: true,
    mock: true,
    count: all.length,
    filePath: filePath,
    fileName: '读书会报名.csv',
  }
}

function mockRemove(data) {
  if (!isMockAdmin()) return forbidden()
  var id = data.id || ''
  var all = readAll()
  var next = all.filter(function (row) { return row.id !== id })
  if (next.length === all.length) return { ok: false, code: 'NOT_FOUND', message: '没有找到这条报名' }
  writeAll(next)
  return { ok: true }
}

function dispatchMock(action, data) {
  if (action === 'whoami') return mockWhoami()
  if (action === 'submit') return mockSubmit(data)
  if (action === 'list') return mockList(data)
  if (action === 'export') return mockExport(data)
  if (action === 'remove') return mockRemove(data)
  return { ok: false, code: 'BAD_ACTION', message: '未知操作' }
}

function call(action, data) {
  if (club.useMock) return Promise.resolve(dispatchMock(action, data || {}))
  return new Promise(function (resolve) {
    if (!wx.cloud || !wx.cloud.callFunction) {
      resolve({ ok: false, code: 'NO_CLOUD', message: '当前基础库不支持云开发。可在 config/club.js 打开 useMock 进行预览。' })
      return
    }
    wx.cloud.callFunction({
      name: club.cloudFunctionName,
      data: Object.assign({ action: action }, data || {}),
      success: function (res) {
        resolve((res && res.result) || { ok: false, code: 'EMPTY', message: '没有收到服务器响应' })
      },
      fail: function (err) {
        console.error(err)
        resolve({
          ok: false,
          code: 'CALL_FAIL',
          message: '云函数调用失败。请确认已部署 bookclub，或暂时把 useMock 设为 true。',
        })
      },
    })
  })
}

module.exports = {
  whoami: function () { return call('whoami', {}) },
  submitSignup: function (payload) { return call('submit', payload) },
  listSignups: function (query) { return call('list', query || {}) },
  exportSignups: function (query) { return call('export', query || {}) },
  removeSignup: function (id) { return call('remove', { id: id }) },
}
