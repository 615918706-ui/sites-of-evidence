function openSignup(activityId) {
  var app = getApp()
  app.globalData.pendingActivityId = activityId || ''
  wx.switchTab({ url: '/pages/signup/signup' })
}

function openActivity(id) {
  if (!id) return
  wx.navigateTo({ url: '/pages/activity-detail/activity-detail?id=' + id })
}

module.exports = {
  openSignup: openSignup,
  openActivity: openActivity,
}
