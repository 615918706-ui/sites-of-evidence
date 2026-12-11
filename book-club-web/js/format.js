(function (root) {
  var MONTHS = ['一月', '二月', '三月', '四月', '五月', '六月', '七月', '八月', '九月', '十月', '十一月', '十二月']
  var WEEKDAYS = ['周日', '周一', '周二', '周三', '周四', '周五', '周六']

  function splitDate(iso) {
    var matched = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso || '')
    if (!matched) return { year: '', month: '', day: '', weekday: '', dateText: iso || '' }
    var monthIndex = Number(matched[2]) - 1
    var utc = Date.UTC(Number(matched[1]), monthIndex, Number(matched[3]))
    return {
      year: matched[1],
      month: MONTHS[monthIndex] || matched[2],
      day: String(Number(matched[3])),
      weekday: WEEKDAYS[new Date(utc).getUTCDay()] || '',
      dateText: matched[1] + '年' + Number(matched[2]) + '月' + Number(matched[3]) + '日',
    }
  }

  function statusText(status) {
    if (status === 'open') return '报名中'
    if (status === 'full') return '已满'
    return '已结束'
  }

  function decorateActivity(activity) {
    var date = splitDate(activity.date)
    return Object.assign({}, activity, date, { statusText: statusText(activity.status) })
  }

  function decorateActivities(list) {
    var items = (list || []).map(decorateActivity)
    var open = items.filter(function (item) { return item.status === 'open' })
    var rest = items.filter(function (item) { return item.status !== 'open' })
    open.sort(function (a, b) { return a.date < b.date ? -1 : a.date > b.date ? 1 : 0 })
    rest.sort(function (a, b) { return a.date < b.date ? 1 : a.date > b.date ? -1 : 0 })
    return open.concat(rest)
  }

  function pad(n) { return n < 10 ? '0' + n : '' + n }

  function formatMs(ms) {
    var n = Number(ms)
    if (!n) return ''
    var shifted = new Date(n + 8 * 60 * 60 * 1000)
    return shifted.getUTCFullYear() + '-' + pad(shifted.getUTCMonth() + 1) + '-' + pad(shifted.getUTCDate()) + ' ' + pad(shifted.getUTCHours()) + ':' + pad(shifted.getUTCMinutes())
  }

  function prettyPhone(phone) {
    var text = String(phone || '')
    if (!/^1\d{10}$/.test(text)) return text
    return text.slice(0, 3) + ' ' + text.slice(3, 7) + ' ' + text.slice(7)
  }

  var api = {
    decorateActivity: decorateActivity,
    decorateActivities: decorateActivities,
    formatMs: formatMs,
    prettyPhone: prettyPhone,
  }
  root.BookClubFormat = api
  if (typeof module !== 'undefined' && module.exports) module.exports = api
})(typeof window !== 'undefined' ? window : global)
