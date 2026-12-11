Component({
  data: {
    show: false,
  },

  lifetimes: {
    attached: function () {
      var that = this
      if (!wx.onNeedPrivacyAuthorization) return
      wx.onNeedPrivacyAuthorization(function (resolve) {
        that._resolve = resolve
        that.setData({ show: true })
      })
    },
  },

  methods: {
    openContract: function () {
      if (!wx.openPrivacyContract) {
        wx.showToast({ title: '隐私指引尚未配置', icon: 'none' })
        return
      }
      wx.openPrivacyContract({
        fail: function () {
          wx.showToast({ title: '请先在公众平台填写隐私保护指引', icon: 'none' })
        },
      })
    },

    onAgree: function () {
      this.setData({ show: false })
      if (this._resolve) {
        this._resolve({ buttonId: 'agree-btn', event: 'agree' })
        this._resolve = null
      }
    },

    onDisagree: function () {
      this.setData({ show: false })
      if (this._resolve) {
        this._resolve({ event: 'disagree' })
        this._resolve = null
      }
    },

    noop: function () {},
  },
})
