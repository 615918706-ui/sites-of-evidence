var club = require('./config/club.js')

App({
  globalData: {
    pendingActivityId: '',
  },

  onLaunch: function () {
    if (club.useMock) return
    if (!wx.cloud) {
      console.error('当前基础库不支持云开发')
      return
    }
    var options = { traceUser: true }
    if (club.cloudEnvId) options.env = club.cloudEnvId
    wx.cloud.init(options)
  },
})
