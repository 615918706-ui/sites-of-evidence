var club = require('../../config/club.js')
var format = require('../../utils/format.js')
var nav = require('../../utils/nav.js')
var share = require('../../behaviors/share.js')

Page({
  behaviors: [share],

  data: {
    showNotice: club.showPlaceholderNotice,
    notice: club.placeholderNotice,
    intro: club.activitiesIntro,
    list: [],
  },

  onLoad: function () {
    this.enableShare()
    this.setData({ list: format.decorateActivities(club.activities) })
  },

  openDetail: function (e) {
    nav.openActivity(e.currentTarget.dataset.id)
  },

  onSignup: function (e) {
    nav.openSignup(e.currentTarget.dataset.id)
  },

  goSignup: function () {
    nav.openSignup('')
  },
})
