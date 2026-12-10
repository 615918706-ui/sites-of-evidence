function cell(value) {
  var text = value == null ? '' : String(value)
  if (/^[=+\-@]/.test(text)) text = "'" + text
  if (/[",\n\r]/.test(text)) text = '"' + text.replace(/"/g, '""') + '"'
  return text
}

function build(rows) {
  var header = ['姓名', '手机号', '公司或职业', '活动', '活动日期', '人数', '了解渠道', '备注', '提交时间', '记录编号']
  var lines = [header.map(cell).join(',')]
  ;(rows || []).forEach(function (row) {
    lines.push([
      row.name,
      row.phone,
      row.company,
      row.activityTitle,
      row.activityDate,
      row.attendees,
      row.source,
      row.notes,
      row.createdAtText,
      row.id,
    ].map(cell).join(','))
  })
  return lines.join('\r\n')
}

module.exports = {
  cell: cell,
  build: build,
}
