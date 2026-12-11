Component({
  properties: {
    title: { type: String, value: '' },
    showBack: { type: Boolean, value: false },
    background: { type: String, value: '#FDFAF5' },
  },

  data: {
    statusBarHeight: 20,
    navBarHeight: 44,
  },

  lifetimes: {
    attached: function () {
      var statusBarHeight = 20
      var navBarHeight = 44
      try {
        var sys = wx.getSystemInfoSync()
        statusBarHeight = sys.statusBarHeight || 20
        var menu = wx.getMenuButtonBoundingClientRect()
        if (menu && menu.top && menu.height) {
          navBarHeight = (menu.top - statusBarHeight) * 2 + menu.height
        }
      } catch (err) {}
      if (navBarHeight < 40 || navBarHeight > 88) navBarHeight = 44
      this.setData({
        statusBarHeight: statusBarHeight,
        navBarHeight: navBarHeight,
      })
    },
  },

  methods: {
    onBack: function () {
      if (!this.data.showBack) return
      wx.navigateBack({
        delta: 1,
        fail: function () {
          wx.switchTab({ url: '/pages/home/home' })
        },
      })
    },
  },
})
