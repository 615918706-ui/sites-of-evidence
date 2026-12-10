/**
 * 报名接口。
 * local：读写 localStorage。
 * http：POST { action, ... } 到 CLUB.api.baseUrl，响应与云函数 bookclub 相同。
 */
(function (root) {
  var KEY = 'shiguang_signups_v1'
  var requestSeq = ''

  function club() { return root.CLUB }
  function format() { return root.BookClubFormat }
  function validate() { return root.BookClubValidate }

  function isRemote() {
    var api = club().api || {}
    return api.mode === 'http' && !!api.baseUrl
  }

  function readAll() {
    try {
      var raw = root.localStorage.getItem(KEY)
      var list = raw ? JSON.parse(raw) : []
      return Array.isArray(list) ? list : []
    } catch (err) {
      return []
    }
  }

  function writeAll(list) {
    root.localStorage.setItem(KEY, JSON.stringify(list))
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
        row.name, row.phone, row.company, row.activityTitle, row.activityDate,
        row.attendees, row.source, row.notes, row.createdAtText, row.id,
      ].map(csvCell).join(','))
    })
    return lines.join('\r\n')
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
      createdAtText: row.createdAtText || format().formatMs(row.createdAtMs),
    }
  }

  function whoamiLocal() {
    return {
      ok: true,
      mock: true,
      openid: '',
      isAdmin: !!club().devPreviewAsAdmin,
    }
  }

  function submitLocal(data) {
    var parsed = validate().validateSignup(data, {
      maxAttendees: club().maxAttendees,
      maxNotes: club().maxNotes,
    })
    if (!parsed.ok) {
      return {
        ok: false,
        code: 'BAD_INPUT',
        message: parsed.first ? parsed.first.message : '请完善报名信息',
        errors: parsed.errors,
      }
    }
    var title = validate().trim(data.activityTitle)
    var when = validate().trim(data.activityDate)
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
      createdAtText: format().formatMs(createdAtMs),
    }
    all.unshift(row)
    writeAll(all)
    return { ok: true, id: row.id }
  }

  function listLocal(data) {
    if (!whoamiLocal().isAdmin) return { ok: false, code: 'FORBIDDEN', message: '没有访问权限' }
    var activityId = (data && data.activityId) || ''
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

  function exportLocal(data) {
    if (!whoamiLocal().isAdmin) return { ok: false, code: 'FORBIDDEN', message: '没有访问权限' }
    var activityId = (data && data.activityId) || ''
    var all = readAll().filter(function (row) {
      return !activityId || row.activityId === activityId
    }).sort(function (a, b) { return (b.createdAtMs || 0) - (a.createdAtMs || 0) })
    if (!all.length) return { ok: false, code: 'EMPTY', message: '还没有报名记录' }
    var rows = all.map(publicRow)
    return {
      ok: true,
      mock: true,
      count: rows.length,
      csv: toCsv(rows),
      fileName: '读书会报名.csv',
    }
  }

  function removeLocal(data) {
    if (!whoamiLocal().isAdmin) return { ok: false, code: 'FORBIDDEN', message: '没有访问权限' }
    var id = (data && data.id) || ''
    var all = readAll()
    var next = all.filter(function (row) { return row.id !== id })
    if (next.length === all.length) return { ok: false, code: 'NOT_FOUND', message: '没有找到这条报名' }
    writeAll(next)
    return { ok: true }
  }

  function localCall(action, data) {
    if (action === 'whoami') return whoamiLocal()
    if (action === 'submit') return submitLocal(data || {})
    if (action === 'list') return listLocal(data || {})
    if (action === 'export') return exportLocal(data || {})
    if (action === 'remove') return removeLocal(data || {})
    return { ok: false, code: 'BAD_ACTION', message: '未知操作' }
  }

  function remoteCall(action, data) {
    return fetch(club().api.baseUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(Object.assign({ action: action }, data || {})),
    }).then(function (res) {
      return res.json()
    }).then(function (body) {
      return body || { ok: false, code: 'EMPTY', message: '没有收到服务器响应' }
    }).catch(function () {
      return { ok: false, code: 'CALL_FAIL', message: '接口调用失败。请检查 js/data.js 里的 api.baseUrl，或暂时改回 local。' }
    })
  }

  function call(action, data) {
    if (!isRemote()) return Promise.resolve(localCall(action, data))
    return remoteCall(action, data)
  }

  function downloadCsv(text, fileName) {
    var blob = new Blob(['\ufeff' + text], { type: 'text/csv;charset=utf-8' })
    var url = URL.createObjectURL(blob)
    var link = document.createElement('a')
    link.href = url
    link.download = fileName || '读书会报名.csv'
    document.body.appendChild(link)
    link.click()
    link.remove()
    setTimeout(function () { URL.revokeObjectURL(url) }, 1000)
  }

  function nextRequestId() {
    if (!requestSeq) requestSeq = 'c' + Date.now().toString(36) + Math.random().toString(36).slice(2, 10)
    return requestSeq
  }

  function clearRequestId() { requestSeq = '' }

  root.BookClubApi = {
    isRemote: isRemote,
    call: call,
    whoami: function () { return call('whoami', {}) },
    submitSignup: function (payload) { return call('submit', payload) },
    listSignups: function (query) { return call('list', query || {}) },
    exportSignups: function (query) { return call('export', query || {}) },
    removeSignup: function (id) { return call('remove', { id: id }) },
    downloadCsv: downloadCsv,
    nextRequestId: nextRequestId,
    clearRequestId: clearRequestId,
    whoamiLocal: whoamiLocal,
    listLocal: listLocal,
  }
})(typeof window !== 'undefined' ? window : global)
