var club = require('../../config/club.js')
var nav = require('../../utils/nav.js')
var share = require('../../behaviors/share.js')

Page({
  behaviors: [share],

  data: {
    showNotice: club.showPlaceholderNotice,
    notice: club.placeholderNotice,
    companyName: club.companyName,
    culture: club.culture,
  },

  onLoad: function () {
    this.enableShare()
  },

  goSignup: function () {
    nav.openSignup('')
  },
})
