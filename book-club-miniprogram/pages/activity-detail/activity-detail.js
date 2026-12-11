var club = require('../../config/club.js')
var format = require('../../utils/format.js')
var nav = require('../../utils/nav.js')
var share = require('../../behaviors/share.js')

Page({
  behaviors: [share],

  data: {
    missing: false,
    activity: null,
    others: [],
  },

  onLoad: function (options) {
    this.enableShare()
    var id = (options && options.id) || ''
    var list = format.decorateActivities(club.activities)
    var activity = null
    var others = []
    list.forEach(function (item) {
      if (item.id === id) activity = item
      else others.push(item)
    })
    this.setData({
      missing: !activity,
      activity: activity,
      others: others.slice(0, 3),
    })
  },

  onShareAppMessage: function () {
    var activity = this.data.activity
    if (!activity) {
      return {
        title: club.name + ' · ' + club.slogan,
        path: '/pages/home/home',
        imageUrl: club.shareImage,
      }
    }
    return {
      title: activity.theme + ' · ' + club.name,
      path: '/pages/activity-detail/activity-detail?id=' + activity.id,
      imageUrl: activity.cover,
    }
  },

  onShareTimeline: function () {
    var activity = this.data.activity
    if (!activity) return { title: club.name + ' · ' + club.slogan }
    return {
      title: activity.theme + ' · ' + club.name,
      query: 'id=' + activity.id,
      imageUrl: activity.cover,
    }
  },

  onSignup: function () {
    var activity = this.data.activity
    if (!activity || activity.status !== 'open') {
      wx.showToast({ title: '这场暂不开放报名', icon: 'none' })
      return
    }
    nav.openSignup(activity.id)
  },

  openOther: function (e) {
    var id = e.currentTarget.dataset.id
    if (!id) return
    wx.redirectTo({ url: '/pages/activity-detail/activity-detail?id=' + id })
  },

  goActivities: function () {
    wx.switchTab({ url: '/pages/activities/activities' })
  },
})
