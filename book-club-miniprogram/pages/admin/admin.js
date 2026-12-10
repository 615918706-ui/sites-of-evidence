var club = require('../../config/club.js')
var format = require('../../utils/format.js')
var cloud = require('../../utils/cloud.js')
var share = require('../../behaviors/share.js')

Page({
  behaviors: [share],

  data: {
    loading: true,
    ready: false,
    isAdmin: false,
    mock: false,
    openid: '',
    list: [],
    total: 0,
    truncated: false,
    filterId: '',
    error: '',
    exportedPath: '',
    exportedCount: 0,
    activities: format.decorateActivities(club.activities),
    forbiddenDesc: '',
  },

  onLoad: function () {
    this.enableShare()
  },

  onShow: function () {
    this.refresh()
  },

  onPullDownRefresh: function () {
    var task = this.refresh()
    Promise.resolve(task).then(function () {
      wx.stopPullDownRefresh()
    })
  },

  onFilter: function (e) {
    var id = e.currentTarget.dataset.id || ''
    this.setData({ filterId: id, exportedPath: '' })
    this.refresh(id)
  },

  refresh: function (filterId) {
    var that = this
    var activityId = typeof filterId === 'string' ? filterId : (that.data.filterId || '')
    var ticket = (that._ticket || 0) + 1
    that._ticket = ticket
    if (!that.data.ready) that.setData({ loading: true, error: '' })

    return cloud.whoami().then(function (me) {
      if (that._ticket !== ticket) return null
      if (!me || !me.ok) {
        that.setData({
          loading: false,
          ready: true,
          error: (me && me.message) || '无法确认身份',
        })
        return null
      }
      var forbiddenDesc = me.mock
        ? '当前是本地模拟，且没有打开管理员预览。请在 config/club.js 把 devPreviewAsAdmin 设为 true。'
        : '把下面的 openid 写入 cloudfunctions/bookclub/config.js 的 adminOpenids，然后重新部署云函数。'
      that.setData({
        mock: !!me.mock,
        openid: me.openid || '',
        isAdmin: !!me.isAdmin,
        forbiddenDesc: forbiddenDesc,
      })
      if (!me.isAdmin) {
        that.setData({ loading: false, ready: true, list: [], total: 0 })
        return null
      }
      return cloud.listSignups({ activityId: activityId })
    }).then(function (res) {
      if (!res || that._ticket !== ticket) return
      if (!res.ok) {
        that.setData({ loading: false, ready: true, error: res.message || '读取失败' })
        return
      }
      var list = (res.list || []).map(function (item) {
        return Object.assign({}, item, { phoneText: format.prettyPhone(item.phone) })
      })
      that.setData({
        loading: false,
        ready: true,
        error: '',
        list: list,
        total: res.total || list.length,
        truncated: !!res.truncated,
      })
    }).catch(function () {
      if (that._ticket !== ticket) return
      that.setData({ loading: false, ready: true, error: '读取失败，请稍后再试' })
    })
  },

  onRetry: function () {
    this.setData({ ready: false, loading: true })
    this.refresh()
  },

  onCopyOpenid: function () {
    if (!this.data.openid) return
    wx.setClipboardData({ data: this.data.openid })
  },

  onRemove: function (e) {
    var that = this
    var id = e.currentTarget.dataset.id
    wx.showModal({
      title: '删除这条报名？',
      content: '删除后无法恢复。对方如需参加，可以重新提交。',
      confirmText: '删除',
      confirmColor: '#8E463C',
      success: function (result) {
        if (!result.confirm) return
        wx.showLoading({ title: '删除中', mask: true })
        cloud.removeSignup(id).then(function (res) {
          wx.hideLoading()
          if (!res || !res.ok) {
            wx.showToast({ title: (res && res.message) || '删除失败', icon: 'none' })
            return
          }
          that.setData({ exportedPath: '' })
          that.refresh()
        }).catch(function () {
          wx.hideLoading()
          wx.showToast({ title: '删除失败', icon: 'none' })
        })
      },
    })
  },

  onExport: function () {
    var that = this
    if (that._exporting) return
    that._exporting = true
    wx.showLoading({ title: '正在导出', mask: true })
    cloud.exportSignups({ activityId: that.data.filterId }).then(function (res) {
      wx.hideLoading()
      that._exporting = false
      if (!res || !res.ok) {
        wx.showToast({ title: (res && res.message) || '导出失败', icon: 'none' })
        return
      }
      if (res.mock && res.filePath) {
        that.setData({ exportedPath: res.filePath, exportedCount: res.count })
        wx.showToast({ title: '已生成表格', icon: 'success' })
        return
      }
      if (!res.fileID || !wx.cloud || !wx.cloud.downloadFile) {
        if (res.tempFileURL) {
          wx.setClipboardData({ data: res.tempFileURL })
        }
        wx.showToast({ title: '请复制链接下载', icon: 'none' })
        return
      }
      wx.cloud.downloadFile({
        fileID: res.fileID,
        success: function (down) {
          that.setData({ exportedPath: down.tempFilePath, exportedCount: res.count })
          wx.showToast({ title: '已生成表格', icon: 'success' })
        },
        fail: function () {
          if (res.tempFileURL) {
            wx.setClipboardData({ data: res.tempFileURL })
            wx.showModal({
              title: '链接已复制',
              content: '文件已生成。本机下载未成功时，可把链接粘贴到浏览器打开。',
              showCancel: false,
            })
          } else {
            wx.showToast({ title: '下载失败', icon: 'none' })
          }
        },
      })
    }).catch(function () {
      wx.hideLoading()
      that._exporting = false
      wx.showToast({ title: '导出失败', icon: 'none' })
    })
  },

  onShareFile: function () {
    var filePath = this.data.exportedPath
    if (!filePath) return
    if (!wx.shareFileMessage) {
      wx.showToast({ title: '请在手机微信里转发文件', icon: 'none' })
      return
    }
    wx.shareFileMessage({
      filePath: filePath,
      fileName: '读书会报名.csv',
      fail: function () {
        wx.showToast({ title: '请在手机微信里转发文件', icon: 'none' })
      },
    })
  },
})
