var club = require('../../config/club.js')
var nav = require('../../utils/nav.js')
var share = require('../../behaviors/share.js')

Page({
  behaviors: [share],

  data: {
    showNotice: club.showPlaceholderNotice,
    notice: club.placeholderNotice,
    intro: club.galleryIntro,
    left: [],
    right: [],
    urls: [],
  },

  onLoad: function () {
    this.enableShare()
    var left = []
    var right = []
    var urls = []
    ;(club.gallery || []).forEach(function (item, index) {
      var card = {
        id: item.id,
        src: item.src,
        caption: item.caption,
        tall: index % 2 === 0,
      }
      urls.push(item.src)
      if (index % 2 === 0) left.push(card)
      else right.push(card)
    })
    this.setData({ left: left, right: right, urls: urls })
  },

  onPreview: function (e) {
    var src = e.currentTarget.dataset.src
    if (!src || !this.data.urls.length) return
    wx.previewImage({ current: src, urls: this.data.urls })
  },

  goSignup: function () {
    nav.openSignup('')
  },
})
