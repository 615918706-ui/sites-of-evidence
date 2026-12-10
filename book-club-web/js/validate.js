(function (root) {
  function trim(value) {
    return String(value == null ? '' : value).replace(/[\u0000-\u001f]/g, '').trim()
  }

  function firstError(errors) {
    var keys = ['name', 'phone', 'company', 'activityId', 'attendees', 'source', 'notes', 'consent']
    var i
    for (i = 0; i < keys.length; i++) {
      if (errors[keys[i]]) return { field: keys[i], message: errors[keys[i]] }
    }
    return null
  }

  function validateSignup(input, options) {
    var settings = options || {}
    var maxAttendees = settings.maxAttendees || 6
    var maxNotes = settings.maxNotes || 200
    var source = input || {}
    var errors = {}
    var name = trim(source.name)
    if (!name) errors.name = '请填写姓名'
    else if (name.length < 2) errors.name = '姓名至少 2 个字'
    else if (name.length > 20) errors.name = '姓名请控制在 20 个字以内'
    else if (!/^[\u4e00-\u9fa5A-Za-z·.\s-]+$/.test(name)) errors.name = '请填写真实姓名'

    var phone = trim(source.phone)
    if (!phone) errors.phone = '请填写手机号'
    else if (!/^1[3-9]\d{9}$/.test(phone)) errors.phone = '请填写 11 位中国大陆手机号'

    var company = trim(source.company)
    if (!company) errors.company = '请填写公司或职业'
    else if (company.length < 2) errors.company = '请再写具体一点'
    else if (company.length > 40) errors.company = '请控制在 40 个字以内'

    var activityId = trim(source.activityId)
    if (!activityId) errors.activityId = '请选择一场活动'
    else if (!/^[A-Za-z0-9_-]{1,40}$/.test(activityId)) errors.activityId = '请重新选择活动'

    var attendees = Number(source.attendees)
    if (!attendees || attendees < 1) errors.attendees = '请填写参加人数'
    else if (!isFinite(attendees) || Math.floor(attendees) !== attendees || attendees > maxAttendees) {
      errors.attendees = '单次报名不超过 ' + maxAttendees + ' 人'
    }

    var channel = trim(source.source)
    if (!channel) errors.source = '请选择你如何知道我们'
    else if (channel.length > 20) errors.source = '了解渠道过长'

    var notes = trim(source.notes)
    if (notes.length > maxNotes) errors.notes = '备注请控制在 ' + maxNotes + ' 字以内'

    if (!source.consent) errors.consent = '请先阅读并同意隐私说明'

    return {
      ok: Object.keys(errors).length === 0,
      errors: errors,
      first: firstError(errors),
      value: {
        name: name,
        phone: phone,
        company: company,
        activityId: activityId,
        attendees: attendees,
        source: channel,
        notes: notes,
        consent: !!source.consent,
      },
    }
  }

  var api = { trim: trim, validateSignup: validateSignup }
  root.BookClubValidate = api
  if (typeof module !== 'undefined' && module.exports) module.exports = api
})(typeof window !== 'undefined' ? window : global)
