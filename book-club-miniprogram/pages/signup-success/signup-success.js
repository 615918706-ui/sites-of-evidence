var club = require('../../config/club.js')
var share = require('../../behaviors/share.js')

Page({
  behaviors: [share],

  data: {
    success: club.success,
    title: '',
    when: '',
  },

  onLoad: function (options) {
    this.enableShare()
    this.setData({
      title: (options && options.title) || '',
      when: (options && options.when) || '',
    })
  },

  goHome: function () {
    wx.switchTab({ url: '/pages/home/home' })
  },

  goActivities: function () {
    wx.switchTab({ url: '/pages/activities/activities' })
  },
})
