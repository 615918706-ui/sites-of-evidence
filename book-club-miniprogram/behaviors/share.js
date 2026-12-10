var club = require('../config/club.js')

function enableShareMenu() {
  if (!wx.showShareMenu) return
  wx.showShareMenu({
    withShareTicket: false,
    menus: ['shareAppMessage', 'shareTimeline'],
  })
}

module.exports = Behavior({
  methods: {
    enableShare: function () {
      enableShareMenu()
    },
    onShareAppMessage: function () {
      return {
        title: club.name + ' · ' + club.slogan,
        path: '/pages/home/home',
        imageUrl: club.shareImage,
      }
    },
    onShareTimeline: function () {
      return {
        title: club.name + ' · ' + club.slogan,
        imageUrl: club.shareImage,
      }
    },
  },
})
