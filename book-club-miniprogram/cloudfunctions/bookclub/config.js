/**
 * 线上权限只看这里。
 * 小程序「工作人员入口」在未授权时会显示当前微信 openid，
 * 把 openid 填进 adminOpenids，再右键本云函数「上传并部署：云端安装依赖」。
 * 数组留空时，任何人都不能查看、导出或删除报名。
 *
 * maxAttendees / maxNotes 请与 miniprogram 的 config/club.js 保持一致。
 */
module.exports = {
  adminOpenids: [],
  collections: {
    signups: 'signups',
    locks: 'signup_locks',
  },
  maxAttendees: 6,
  maxNotes: 200,
}
