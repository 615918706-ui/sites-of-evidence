var club = require('../../config/club.js')
var share = require('../../behaviors/share.js')

Page({
  behaviors: [share],

  data: {
    showNotice: club.showPlaceholderNotice,
    privacy: club.privacy,
    name: club.name,
  },

  onLoad: function () {
    this.enableShare()
  },

  onCopyMail: function () {
    wx.setClipboardData({ data: this.data.privacy.contactEmail })
  },
})
