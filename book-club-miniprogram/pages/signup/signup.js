var club = require('../../config/club.js')
var format = require('../../utils/format.js')
var validate = require('../../utils/validate.js')
var cloud = require('../../utils/cloud.js')
var share = require('../../behaviors/share.js')

function emptyForm() {
  var open = openActivities()
  return {
    name: '',
    phone: '',
    company: '',
    activityId: open[0] ? open[0].id : '',
    attendees: 1,
    source: '',
    notes: '',
    consent: false,
  }
}

function openActivities() {
  return format.decorateActivities(club.activities).filter(function (item) {
    return item.status === 'open'
  })
}

Page({
  behaviors: [share],

  data: {
    showNotice: club.showPlaceholderNotice,
    notice: club.placeholderNotice,
    useMock: club.useMock,
    openList: openActivities(),
    sources: club.sources,
    maxAttendees: club.maxAttendees,
    maxNotes: club.maxNotes,
    phoneHint: club.phoneHint,
    consentLead: club.consentLead,
    consentLink: club.consentLink,
    consentTail: club.consentTail,
    form: emptyForm(),
    errors: {},
    focusField: '',
    submitting: false,
  },

  onLoad: function () {
    this.enableShare()
  },

  onShow: function () {
    var app = getApp()
    var pending = app.globalData.pendingActivityId
    if (!pending) return
    app.globalData.pendingActivityId = ''
    var found = false
    var i
    for (i = 0; i < this.data.openList.length; i++) {
      if (this.data.openList[i].id === pending) found = true
    }
    if (!found) {
      wx.showToast({ title: '该活动暂不开放报名', icon: 'none' })
      return
    }
    this.setData({ 'form.activityId': pending, 'errors.activityId': '' })
  },

  onInput: function (e) {
    var field = e.currentTarget.dataset.field
    var patch = {}
    patch['form.' + field] = e.detail.value || ''
    patch['errors.' + field] = ''
    this.setData(patch)
  },

  onPhone: function (e) {
    var value = String(e.detail.value || '').replace(/\D/g, '').slice(0, 11)
    this.setData({ 'form.phone': value, 'errors.phone': '' })
  },

  onNotes: function (e) {
    var value = e.detail.value || ''
    if (value.length > club.maxNotes) value = value.slice(0, club.maxNotes)
    this.setData({ 'form.notes': value, 'errors.notes': '' })
  },

  onFocus: function (e) {
    this.setData({ focusField: e.currentTarget.dataset.field })
  },

  onBlur: function () {
    this.setData({ focusField: '' })
  },

  onPickActivity: function (e) {
    this.setData({
      'form.activityId': e.currentTarget.dataset.id,
      'errors.activityId': '',
    })
  },

  onSource: function (e) {
    this.setData({
      'form.source': e.currentTarget.dataset.value,
      'errors.source': '',
    })
  },

  changeCount: function (e) {
    var delta = Number(e.currentTarget.dataset.delta)
    var next = this.data.form.attendees + delta
    if (next < 1) next = 1
    if (next > club.maxAttendees) next = club.maxAttendees
    this.setData({ 'form.attendees': next, 'errors.attendees': '' })
  },

  toggleConsent: function () {
    this.setData({
      'form.consent': !this.data.form.consent,
      'errors.consent': '',
    })
  },

  openPrivacy: function () {
    wx.navigateTo({ url: '/pages/privacy/privacy' })
  },

  goActivities: function () {
    wx.switchTab({ url: '/pages/activities/activities' })
  },

  findActivity: function (id) {
    var i
    for (i = 0; i < this.data.openList.length; i++) {
      if (this.data.openList[i].id === id) return this.data.openList[i]
    }
    return null
  },

  onSubmit: function () {
    var that = this
    if (that._submitting) return
    var parsed = validate.validateSignup(that.data.form, {
      maxAttendees: club.maxAttendees,
      maxNotes: club.maxNotes,
    })
    if (!parsed.ok) {
      that.setData({ errors: parsed.errors })
      if (parsed.first) {
        wx.pageScrollTo({ selector: '#field-' + parsed.first.field, duration: 240 })
      }
      wx.showToast({ title: parsed.first ? parsed.first.message : '请完善报名信息', icon: 'none' })
      return
    }

    var activity = that.findActivity(parsed.value.activityId)
    if (!activity) {
      that.setData({ 'errors.activityId': '请选择一场活动' })
      wx.showToast({ title: '请选择一场活动', icon: 'none' })
      return
    }

    if (!that._requestId) {
      that._requestId = 'c' + Date.now().toString(36) + Math.random().toString(36).slice(2, 10)
    }

    that._submitting = true
    that.setData({ submitting: true })
    wx.showLoading({ title: '提交中', mask: true })

    cloud.submitSignup({
      name: parsed.value.name,
      phone: parsed.value.phone,
      company: parsed.value.company,
      activityId: activity.id,
      activityTitle: activity.theme,
      activityDate: activity.dateText + ' ' + activity.time,
      attendees: parsed.value.attendees,
      source: parsed.value.source,
      notes: parsed.value.notes,
      consent: true,
      clientRequestId: that._requestId,
    }).then(function (res) {
      wx.hideLoading()
      that._submitting = false
      that.setData({ submitting: false })
      if (!res || !res.ok) {
        if (res && res.code === 'DUPLICATE') {
          that._requestId = ''
          wx.showModal({
            title: '已经报过名',
            content: res.message || '你已报名这场，不用再提交一次',
            showCancel: false,
            confirmText: '知道了',
          })
          return
        }
        wx.showToast({ title: (res && res.message) || '提交失败', icon: 'none' })
        return
      }
      that._requestId = ''
      that.setData({ form: emptyForm(), errors: {} })
      wx.navigateTo({
        url: '/pages/signup-success/signup-success?title=' + encodeURIComponent(activity.theme) + '&when=' + encodeURIComponent(activity.dateText + ' ' + activity.weekday + ' ' + activity.time),
      })
    }).catch(function () {
      wx.hideLoading()
      that._submitting = false
      that.setData({ submitting: false })
      wx.showToast({ title: '提交失败，请稍后再试', icon: 'none' })
    })
  },
})
