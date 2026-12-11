var club = require('../../config/club.js')
var format = require('../../utils/format.js')
var nav = require('../../utils/nav.js')
var share = require('../../behaviors/share.js')

function buildEntries() {
  var spec = [
    { no: '01', key: 'activities', url: '/pages/activities/activities', tab: true },
    { no: '02', key: 'culture', url: '/pages/culture/culture', tab: true },
    { no: '03', key: 'gallery', url: '/pages/gallery/gallery', tab: true },
    { no: '04', key: 'signup', action: 'signup' },
  ]
  return spec.map(function (item) {
    var section = club.sections[item.key]
    return {
      no: item.no,
      title: section.title,
      desc: section.desc,
      url: item.url || '',
      tab: !!item.tab,
      action: item.action || '',
    }
  })
}

Page({
  behaviors: [share],

  data: {
    name: club.name,
    logo: club.logo,
    companyName: club.companyName,
    slogan: club.slogan,
    eyebrow: club.eyebrow,
    intro: club.intro,
    showNotice: club.showPlaceholderNotice,
    notice: club.placeholderNotice,
    slides: club.heroSlides,
    current: 0,
    quote: club.quote,
    entries: buildEntries(),
    next: null,
  },

  onLoad: function () {
    this.enableShare()
    var list = format.decorateActivities(club.activities)
    var next = null
    var i
    for (i = 0; i < list.length; i++) {
      if (list[i].status === 'open') {
        next = list[i]
        break
      }
    }
    this.setData({ next: next })
  },

  onSlideChange: function (e) {
    var current = e.detail.current
    if (typeof current !== 'number') return
    this.setData({ current: current })
  },

  onSlideTap: function (e) {
    nav.openActivity(e.currentTarget.dataset.id)
  },

  openDetail: function (e) {
    nav.openActivity(e.currentTarget.dataset.id)
  },

  signupNext: function () {
    var next = this.data.next
    nav.openSignup(next ? next.id : '')
  },

  onEntry: function (e) {
    var item = this.data.entries[Number(e.currentTarget.dataset.index)]
    if (!item) return
    if (item.action === 'signup') {
      var next = this.data.next
      nav.openSignup(next ? next.id : '')
      return
    }
    if (item.tab) wx.switchTab({ url: item.url })
    else wx.navigateTo({ url: item.url })
  },

  goAdmin: function () {
    wx.navigateTo({ url: '/pages/admin/admin' })
  },
})
