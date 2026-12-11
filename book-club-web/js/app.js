(function () {
  var CLUB = window.CLUB
  var format = window.BookClubFormat
  var validate = window.BookClubValidate
  var api = window.BookClubApi

  var main = document.getElementById('main')
  var appEl = document.getElementById('app')
  var tabbar = document.getElementById('tabbar')
  var navTitle = document.getElementById('nav-title')
  var navBack = document.getElementById('nav-back')
  var toastEl = document.getElementById('toast')
  var modalEl = document.getElementById('modal')
  var lightbox = document.getElementById('lightbox')
  var cleanups = []
  var lbIndex = 0
  var submitting = false
  var attendees = 1
  var toastTimer = 0
  var modalConfirm = function () {}

  var TABS = [
    { id: 'home', href: '#/home', label: '首页', icon: 'home' },
    { id: 'activities', href: '#/activities', label: '活动', icon: 'activity' },
    { id: 'culture', href: '#/culture', label: '文化', icon: 'culture' },
    { id: 'gallery', href: '#/gallery', label: '相册', icon: 'gallery' },
    { id: 'signup', href: '#/signup', label: '报名', icon: 'signup' },
  ]

  function esc(value) {
    return String(value == null ? '' : value)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
  }

  function activities() { return format.decorateActivities(CLUB.activities) }
  function openActivities() {
    return activities().filter(function (item) { return item.status === 'open' })
  }
  function eventSub(item) {
    if (item.subtitle) return item.subtitle
    if (item.book) return item.book + (item.author ? ' · ' + item.author : '')
    return ''
  }
  function eventWhen(item) {
    var bits = []
    if (item.dateText) bits.push(item.dateText)
    if (item.weekday) bits.push(item.weekday)
    if (item.checkin) bits.push('签到 ' + item.checkin)
    if (item.time) bits.push((item.checkin ? '分享 ' : '') + item.time)
    return bits.join(' · ')
  }
  function findActivity(id) {
    var list = activities()
    var i
    for (i = 0; i < list.length; i++) if (list[i].id === id) return list[i]
    return null
  }

  function parseRoute() {
    var raw = (location.hash || '#/home').replace(/^#/, '')
    if (!raw || raw === '/') raw = '/home'
    var q = raw.indexOf('?')
    var path = q >= 0 ? raw.slice(0, q) : raw
    var query = new URLSearchParams(q >= 0 ? raw.slice(q + 1) : '')
    var activity = path.match(/^\/activity\/([A-Za-z0-9_-]+)$/)
    if (activity) return { name: 'activity', id: activity[1], query: query, path: path }
    var name = path.replace(/^\//, '')
    var known = { home: 1, activities: 1, culture: 1, gallery: 1, signup: 1, success: 1, privacy: 1, admin: 1 }
    if (!known[name]) name = 'home'
    return { name: name, id: '', query: query, path: '/' + name }
  }

  function tabOf(route) {
    if (route.name === 'home' || route.name === 'activities' || route.name === 'culture' || route.name === 'gallery' || route.name === 'signup') {
      return route.name
    }
    return ''
  }

  function onLeave(fn) { cleanups.push(fn) }
  function cleanup() {
    cleanups.forEach(function (fn) { fn() })
    cleanups = []
  }

  function toast(message) {
    toastEl.textContent = message
    toastEl.hidden = false
    clearTimeout(toastTimer)
    toastTimer = setTimeout(function () { toastEl.hidden = true }, 2200)
  }

  function showModal(title, content, confirmText, onOk) {
    modalEl.querySelector('h3').textContent = title
    modalEl.querySelector('p').textContent = content
    modalEl.querySelector('[data-action="modal-ok"]').textContent = confirmText || '知道了'
    modalConfirm = typeof onOk === 'function' ? onOk : function () {}
    modalEl.hidden = false
  }

  function setChrome(route) {
    var titles = {
      home: '',
      activities: '活动',
      activity: '活动详情',
      culture: '文化',
      gallery: '相册',
      signup: '报名',
      success: '已报名',
      privacy: '隐私说明',
      admin: '报名名单',
    }
    var tab = tabOf(route)
    navTitle.textContent = titles[route.name] || ''
    navBack.hidden = !!tab
    tabbar.hidden = !tab
    appEl.classList.toggle('has-tab', !!tab)
    appEl.classList.toggle('has-back', !tab)
    appEl.classList.toggle('is-home', route.name === 'home')
    appEl.classList.toggle('has-dock', route.name === 'activity')
    document.querySelectorAll('.desk-nav a[data-tab]').forEach(function (link) {
      link.classList.toggle('active', link.getAttribute('data-tab') === tab)
    })
    tabbar.querySelectorAll('a').forEach(function (link) {
      link.classList.toggle('active', link.getAttribute('data-tab') === tab)
    })
    document.title = (titles[route.name] ? titles[route.name] + ' · ' : '') + CLUB.name
  }

  function renderHome() {
    var next = openActivities()[0]
    var slides = CLUB.heroSlides.map(function (item) {
      return '<div class="slide"><a class="slide-card" href="#/activity/' + esc(item.activityId) + '"><img src="' + esc(item.src) + '" alt="' + esc(item.title) + '" style="object-position:' + esc(item.focus || 'center center') + '"></a></div>'
    }).join('')
    var dots = CLUB.heroSlides.map(function (_, index) {
      return '<i class="dot' + (index === 0 ? ' on' : '') + '"></i>'
    }).join('')
    var entries = [
      { no: '01', key: 'activities', href: '#/activities' },
      { no: '02', key: 'culture', href: '#/culture' },
      { no: '03', key: 'gallery', href: '#/gallery' },
      { no: '04', key: 'signup', href: next ? '#/signup?activity=' + encodeURIComponent(next.id) : '#/signup' },
    ].map(function (item) {
      var section = CLUB.sections[item.key]
      return '<a class="toc-item" href="' + item.href + '"><div class="toc-no">' + item.no + '</div><div class="toc-main"><div class="toc-title serif">' + esc(section.title) + '</div><div class="toc-desc">' + esc(section.desc) + '</div></div><i class="chevron"></i></a>'
    }).join('')
    var feature = ''
    if (next) {
      feature = '<div class="section-label">最近一场</div><a class="feature" href="#/activity/' + esc(next.id) + '"><img class="feature-img" src="' + esc(next.cover) + '" alt="" style="object-position:' + esc(next.focus || 'center 62%') + '"><div class="feature-body"><div class="feature-meta">' + esc(next.edition ? next.edition + ' · ' : '') + esc(eventWhen(next)) + '</div><div class="feature-title serif">' + esc(next.theme) + '</div><div class="feature-book">' + esc(eventSub(next)) + '</div><div class="feature-loc">' + esc(next.location) + '</div></div></a>'
    }
    var signupHref = next ? '#/signup?activity=' + encodeURIComponent(next.id) : '#/signup'
    var quoteFrom = CLUB.quote.from ? '<div class="quote-from">' + esc(CLUB.quote.from) + '</div>' : ''
    return '<div class="home-hero"><h1 class="logo-hero"><picture><source srcset="' + esc(CLUB.logo) + '" type="image/webp"><img src="' + esc(CLUB.logoPng) + '" alt="' + esc(CLUB.name) + '"></picture></h1><div class="home-visual"><div class="swiper"><div class="track">' + slides + '</div></div><a class="caption" id="slide-caption" href="#/activity/' + esc(CLUB.heroSlides[0].activityId) + '"><div class="caption-kicker">' + esc(CLUB.heroSlides[0].kicker) + '</div><div class="caption-title serif">' + esc(CLUB.heroSlides[0].title) + '</div></a><div class="dots" id="slide-dots">' + dots + '</div></div><div class="home-copy"><div class="slogan serif">' + esc(CLUB.slogan) + '</div><div class="intro">' + esc(CLUB.intro) + '</div><a class="btn" href="' + signupHref + '">报名参加</a></div></div>' +
      '<div class="wrap">' + feature +
      '<div class="toc">' + entries + '</div>' +
      '<div class="quote"><div class="quote-text serif">' + esc(CLUB.quote.text) + '</div>' + quoteFrom + '</div>' +
      '<div class="foot"><div class="logo-foot"><img src="' + esc(CLUB.logoPng) + '" alt=""></div><div class="foot-line">' + esc(CLUB.slogan) + '</div><a class="staff" href="#/admin">工作人员入口</a></div></div>'
  }

  function initSwiper() {
    var swiper = main.querySelector('.swiper')
    var track = main.querySelector('.track')
    if (!swiper || !track) return
    var total = CLUB.heroSlides.length
    var index = 0
    var timer = 0
    function apply(animate) {
      var width = swiper.clientWidth
      if (!width) return
      track.style.transition = animate ? 'transform .8s cubic-bezier(.22,.61,.36,1)' : 'none'
      track.style.transform = 'translate3d(' + (-index * width) + 'px,0,0)'
      var item = CLUB.heroSlides[index]
      var caption = document.getElementById('slide-caption')
      if (caption && item) {
        caption.href = '#/activity/' + item.activityId
        caption.querySelector('.caption-kicker').textContent = item.kicker
        caption.querySelector('.caption-title').textContent = item.title
      }
      var dots = document.querySelectorAll('#slide-dots .dot')
      dots.forEach(function (dot, i) { dot.classList.toggle('on', i === index) })
    }
    function go(next, animate) {
      index = (next + total) % total
      apply(animate !== false)
    }
    function start() {
      stop()
      if (total < 2) return
      timer = setInterval(function () { go(index + 1, true) }, 4800)
    }
    function stop() { if (timer) clearInterval(timer); timer = 0 }
    apply(false)
    start()
    var startX = 0
    function onResize() { apply(false) }
    function onTouchStart(e) { startX = e.changedTouches[0].clientX; stop() }
    function onTouchEnd(e) {
      var dx = e.changedTouches[0].clientX - startX
      if (dx < -36) go(index + 1, true)
      else if (dx > 36) go(index - 1, true)
      start()
    }
    swiper.addEventListener('touchstart', onTouchStart, { passive: true })
    swiper.addEventListener('touchend', onTouchEnd)
    window.addEventListener('resize', onResize)
    onLeave(function () {
      stop()
      window.removeEventListener('resize', onResize)
      swiper.removeEventListener('touchstart', onTouchStart)
      swiper.removeEventListener('touchend', onTouchEnd)
    })
  }

  function renderActivities() {
    var list = activities()
    if (!list.length) {
      return emptyBlock('还没有排期', '新的一场确定后，会出现在这里。')
    }
    var rows = list.map(function (item) {
      var link = item.status === 'open'
        ? '<a class="signup-link" href="#/signup?activity=' + encodeURIComponent(item.id) + '">报名</a>'
        : ''
      return '<div class="row" data-href="#/activity/' + esc(item.id) + '"><div class="date"><div class="day serif">' + esc(item.day) + '</div><div class="month">' + esc(item.month) + '</div></div><div class="main"><div class="top"><span class="status ' + esc(item.status) + '">' + esc(item.edition || item.statusText) + '</span><span class="time">' + esc(item.weekday) + (item.checkin ? ' 签到 ' + item.checkin : ' ' + item.time) + '</span></div><div class="theme serif">' + esc(item.theme) + '</div><div class="book-line">' + esc(eventSub(item)) + (item.time ? ' · 分享 ' + item.time : '') + '</div><div class="loc">' + esc(item.location) + '</div>' + link + '</div></div>'
    }).join('')
    return '<div class="wrap page-top"><div class="lede">' + esc(CLUB.activitiesIntro) + '</div>' + rows + '<a class="btn" href="#/signup">报名参加</a></div>'
  }

  function renderActivity(route) {
    var activity = findActivity(route.id)
    if (!activity) {
      appEl.classList.remove('has-dock')
      return emptyBlock('没有找到这场活动', '它可能已从日程里取下。') + '<div class="wrap"><a class="btn" href="#/activities">返回活动列表</a></div>'
    }
    var others = activities().filter(function (item) { return item.id !== activity.id }).slice(0, 3)
    var paras = (activity.description || []).map(function (para) {
      return '<p class="para">' + esc(para) + '</p>'
    }).join('')
    var questions = (activity.questions || []).map(function (q) {
      return '<p class="question">' + esc(q) + '</p>'
    }).join('')
    var bios = (activity.guestBio || []).map(function (para) {
      return '<p class="para">' + esc(para) + '</p>'
    }).join('')
    var otherHtml = others.map(function (item) {
      return '<a class="other" href="#/activity/' + esc(item.id) + '"><div class="other-date">' + esc(item.month) + esc(item.day) + '日</div><div class="other-theme serif">' + esc(item.theme) + '</div><div class="other-book">' + esc(item.book) + '</div></a>'
    }).join('')
    var open = activity.status === 'open'
    var dock = '<div class="dock"><div class="dock-meta"><div class="dock-status">' + esc(activity.statusText) + '</div>' +
      (activity.capacity ? '<div class="dock-sub">限 ' + esc(activity.capacity) + ' 人</div>' : '') +
      '</div>' + (open
        ? '<a class="dock-btn" href="#/signup?activity=' + encodeURIComponent(activity.id) + '">报名参加</a>'
        : '<button type="button" class="dock-btn disabled" data-action="closed">报名已截止</button>') +
      '</div>'
    return '<div class="hero"><img class="hero-img" src="' + esc(activity.cover) + '" alt="" style="object-position:' + esc(activity.focus || 'center 62%') + '"></div>' +
      '<div class="wrap body-pad"><div class="status ' + esc(activity.status) + '">' + esc(activity.edition || activity.statusText) + '</div>' +
      '<div class="title serif">' + esc(activity.theme) + '</div>' +
      (activity.opening ? '<p class="opening serif">' + esc(activity.opening) + '</p>' : '') +
      questions +
      (activity.lead ? '<p class="para lead">' + esc(activity.lead) + '</p>' : '') +
      (activity.summary ? '<div class="summary">' + esc(activity.summary) + '</div>' : '') +
      (activity.book ? '<div class="book"><div class="kicker">这一本</div><div class="book-title serif">' + esc(activity.book) + '</div><div class="book-author">' + esc(activity.author) + '</div></div>' : '') +
      (activity.guestName ? '<div class="book"><div class="kicker">嘉宾简介</div><div class="book-title serif">' + esc(activity.guestName) + '</div>' + (activity.guestEn ? '<div class="book-author en">' + esc(activity.guestEn) + '</div>' : '') + '</div>' + bios : '') +
      '<div class="meta"><div class="meta-row"><div class="meta-k">时间</div><div class="meta-v">' + esc(activity.dateText + ' ' + activity.weekday) + '</div></div>' +
      (activity.checkin ? '<div class="meta-row"><div class="meta-k">签到</div><div class="meta-v">' + esc(activity.checkin) + '</div></div>' : '') +
      (activity.time ? '<div class="meta-row"><div class="meta-k">' + (activity.checkin ? '分享' : '时间') + '</div><div class="meta-v">' + esc(activity.time) + '</div></div>' : '') +
      '<div class="meta-row"><div class="meta-k">地点</div><div class="meta-v">' + esc(activity.location) + '</div></div>' +
      (activity.address ? '<div class="meta-row"><div class="meta-k">地址</div><div class="meta-v">' + esc(activity.address) + '</div></div>' : '') +
      (activity.capacity ? '<div class="meta-row"><div class="meta-k">人数</div><div class="meta-v">限 ' + esc(activity.capacity) + ' 人</div></div>' : '') +
      '</div>' + paras +
      (activity.bring ? '<div class="bring">' + esc(activity.bring) + '</div>' : '') +
      (others.length ? '<div class="section-label">其他场次</div>' + otherHtml : '') +
      '</div>' + dock
  }

  function renderCulture() {
    var culture = CLUB.culture
    var values = culture.values.map(function (item, index) {
      return '<div class="value"><div class="value-no">0' + (index + 1) + '</div><div><div class="value-title serif">' + esc(item.title) + '</div><div class="value-text">' + esc(item.text) + '</div></div></div>'
    }).join('')
    var story = culture.story.map(function (para) { return '<p class="story">' + esc(para) + '</p>' }).join('')
    return '<div class="wrap page-top"><div class="eyebrow-page">' + esc(CLUB.companyName) + '</div><h1 class="h1 serif">' + esc(culture.headline) + '</h1><div class="lede">' + esc(culture.lede) + '</div>' +
      '<div class="mission"><div class="kicker">使命</div><div class="mission-text serif">' + esc(culture.mission) + '</div></div>' +
      '<div class="vision"><div class="kicker">愿景</div><div class="vision-text">' + esc(culture.vision) + '</div></div>' +
      '<div class="kicker block-kicker">价值</div>' + values +
      '<div class="kicker block-kicker">关于我们</div>' + story +
      '<a class="btn" href="#/signup">报名参加</a></div>'
  }

  function renderGallery() {
    var photos = CLUB.gallery || []
    if (!photos.length) return emptyBlock('相册还是空的', '照片还在整理。')
    var left = []
    var right = []
    photos.forEach(function (item, index) {
      var html = '<button type="button" class="photo-btn" data-action="preview" data-index="' + index + '"><img class="photo' + (index % 2 === 0 ? ' tall' : '') + '" src="' + esc(item.src) + '" alt="' + esc(item.caption) + '"><div class="cap">' + esc(item.caption) + '</div></button>'
      if (index % 2 === 0) left.push(html)
      else right.push(html)
    })
    return '<div class="wrap page-top"><div class="lede">' + esc(CLUB.galleryIntro) + '</div><div class="grid"><div class="col">' + left.join('') + '</div><div class="col">' + right.join('') + '</div></div><a class="btn" href="#/signup">报名参加</a></div>'
  }

  function renderSignup(route) {
    var open = openActivities()
    if (!open.length) {
      return emptyBlock('眼下没有开放的场次', '日程还在排。你可以先看看已经写好的活动。') + '<div class="wrap"><a class="btn" href="#/activities">去看活动</a></div>'
    }
    var selected = route.query.get('activity') || ''
    if (!open.some(function (item) { return item.id === selected })) selected = open[0].id
    attendees = 1
    var choices = open.map(function (item) {
      return '<button type="button" class="choice' + (item.id === selected ? ' on' : '') + '" data-action="pick" data-id="' + esc(item.id) + '"><div class="choice-date">' + esc(eventWhen(item)) + '</div><div class="choice-title serif">' + esc(item.theme) + '</div><div class="choice-book">' + esc(eventSub(item) ? eventSub(item) + ' · ' : '') + esc(item.location) + '</div></button>'
    }).join('')
    var chips = CLUB.sources.map(function (item) {
      return '<button type="button" class="chip" data-action="source" data-value="' + esc(item) + '">' + esc(item) + '</button>'
    }).join('')
    return '<form class="wrap page-top" id="signup-form">' +
      '<h1 class="h1 serif">留下你的座位</h1><div class="lede">填一份很短的表。我们只在活动前打电话确认，不会把信息公开展示。</div>' +
      '<div class="field" id="field-activityId"><div class="label">选择场次</div>' + choices + '<input type="hidden" name="activityId" value="' + esc(selected) + '"><div class="err" data-err="activityId"></div></div>' +
      fieldInput('name', '姓名', '怎么称呼你', 'text', 20) +
      '<div class="field" id="field-phone"><div class="label">手机号</div><input class="input" name="phone" inputmode="numeric" maxlength="11" placeholder="11 位中国大陆手机号" autocomplete="tel"><div class="hint">' + esc(CLUB.phoneHint) + '</div><div class="err" data-err="phone"></div></div>' +
      fieldInput('company', '公司 / 职业', '例如：策展 · 编辑', 'text', 40) +
      '<div class="field" id="field-attendees"><div class="label">参加人数</div><div class="stepper"><button type="button" class="step" data-action="count" data-delta="-1">－</button><div class="step-num serif" id="attendee-num">1</div><button type="button" class="step" data-action="count" data-delta="1">＋</button></div><div class="hint">一次最多 ' + esc(CLUB.maxAttendees) + ' 人，含你自己。</div><div class="err" data-err="attendees"></div></div>' +
      '<div class="field" id="field-source"><div class="label">如何知道我们</div><div class="chips">' + chips + '</div><input type="hidden" name="source" value=""><div class="err" data-err="source"></div></div>' +
      '<div class="field" id="field-notes"><div class="label-row"><div class="label">备注</div><div class="count" id="notes-count">0/' + esc(CLUB.maxNotes) + '</div></div><textarea class="textarea" name="notes" maxlength="' + esc(CLUB.maxNotes) + '" placeholder="选填。饮食、同行人，或想提前说的话。"></textarea><div class="err" data-err="notes"></div></div>' +
      '<div class="field" id="field-consent"><button type="button" class="consent" data-action="consent"><i class="box" id="consent-box"></i><span class="consent-text">' + esc(CLUB.consentLead) + '<a class="link" href="#/privacy">' + esc(CLUB.consentLink) + '</a>' + esc(CLUB.consentTail) + '</span></button><input type="checkbox" name="consent" hidden><div class="err" data-err="consent"></div></div>' +
      '<button class="btn" type="submit" id="submit-btn">提交报名</button></form>'
  }

  function fieldInput(name, label, placeholder, type, max) {
    return '<div class="field" id="field-' + name + '"><div class="label">' + esc(label) + '</div><input class="input" name="' + name + '" type="' + type + '" maxlength="' + max + '" placeholder="' + esc(placeholder) + '" autocomplete="' + (name === 'name' ? 'name' : 'organization') + '"><div class="err" data-err="' + name + '"></div></div>'
  }

  function bindSignup() {
    var form = document.getElementById('signup-form')
    if (!form) return
    var notes = form.elements.notes
    notes.addEventListener('input', function () {
      var count = document.getElementById('notes-count')
      if (count) count.textContent = notes.value.length + '/' + CLUB.maxNotes
    })
    form.addEventListener('submit', function (event) {
      event.preventDefault()
      submitForm(form)
    })
  }

  function showErrors(form, errors) {
    form.querySelectorAll('[data-err]').forEach(function (node) {
      var key = node.getAttribute('data-err')
      node.textContent = errors[key] || ''
    })
    form.querySelectorAll('.input').forEach(function (input) {
      input.classList.toggle('bad', !!errors[input.name])
    })
    var box = document.getElementById('consent-box')
    if (box) box.classList.toggle('bad', !!errors.consent)
  }

  function submitForm(form) {
    if (submitting) return
    var data = {
      name: form.elements.name.value,
      phone: String(form.elements.phone.value || '').replace(/\D/g, '').slice(0, 11),
      company: form.elements.company.value,
      activityId: form.elements.activityId.value,
      attendees: attendees,
      source: form.elements.source.value,
      notes: form.elements.notes.value,
      consent: form.elements.consent.checked,
    }
    var parsed = validate.validateSignup(data, {
      maxAttendees: CLUB.maxAttendees,
      maxNotes: CLUB.maxNotes,
    })
    showErrors(form, parsed.errors)
    if (!parsed.ok) {
      var node = document.getElementById('field-' + (parsed.first ? parsed.first.field : 'name'))
      if (node) node.scrollIntoView({ behavior: 'smooth', block: 'center' })
      toast(parsed.first ? parsed.first.message : '请完善报名信息')
      return
    }
    var activity = findActivity(parsed.value.activityId)
    if (!activity || activity.status !== 'open') {
      toast('请选择一场活动')
      return
    }
    submitting = true
    var button = document.getElementById('submit-btn')
    if (button) { button.textContent = '提交中'; button.disabled = true }
    api.submitSignup({
      name: parsed.value.name,
      phone: parsed.value.phone,
      company: parsed.value.company,
      activityId: activity.id,
      activityTitle: activity.theme,
      activityDate: activity.dateText + ' ' + activity.time,
      attendees: parsed.value.attendees,
      source: parsed.value.source,
      notes: parsed.value.notes,
      consent: true,
      clientRequestId: api.nextRequestId(),
    }).then(function (res) {
      submitting = false
      if (button) { button.textContent = '提交报名'; button.disabled = false }
      if (!res || !res.ok) {
        if (res && res.code === 'DUPLICATE') {
          api.clearRequestId()
          showModal('已经报过名', res.message || '你已报名这场，不用再提交一次', '知道了')
          return
        }
        toast((res && res.message) || '提交失败')
        return
      }
      api.clearRequestId()
      location.hash = '#/success?title=' + encodeURIComponent(activity.theme) + '&when=' + encodeURIComponent(activity.dateText + ' ' + activity.weekday + ' ' + activity.time)
    })
  }

  function renderSuccess(route) {
    var title = route.query.get('title') || ''
    var when = route.query.get('when') || ''
    return '<div class="wrap success"><div class="success-rule"></div><h1 class="h1 serif">' + esc(CLUB.success.title) + '</h1>' +
      (title ? '<div class="success-event serif">' + esc(title) + '</div>' : '') +
      (when ? '<div class="success-when">' + esc(when) + '</div>' : '') +
      '<div class="success-body">' + esc(CLUB.success.body) + '</div><div class="success-quiet">' + esc(CLUB.success.quiet) + '</div>' +
      '<a class="btn" href="#/home">返回首页</a><a class="btn-ghost" href="#/activities">看看其他场次</a></div>'
  }

  function renderPrivacy() {
    var privacy = CLUB.privacy
    var sections = privacy.sections.map(function (section) {
      return '<section class="sec"><h2 class="serif">' + esc(section.heading) + '</h2>' +
        section.paragraphs.map(function (para) { return '<p>' + esc(para) + '</p>' }).join('') + '</section>'
    }).join('')
    return '<div class="wrap page-top"><div class="kicker">' + esc(CLUB.name) + '</div><h1 class="h1 serif">' + esc(privacy.title) + '</h1><div class="updated">更新于 ' + esc(privacy.updated) + '</div>' + sections +
      '<div class="mail-label">联系邮箱</div><div class="mail">' + esc(privacy.contactEmail) + '</div></div>'
  }

  function renderAdmin(route) {
    var activityId = route.query.get('activity') || ''
    if (api.isRemote()) {
      main.innerHTML = '<div class="loading"><div class="loading-mark"></div>载入中</div>'
      api.whoami().then(function (me) {
        if (parseRoute().name !== 'admin') return
        paintAdmin(me, null, activityId, true)
        if (me && me.ok && me.isAdmin) {
          api.listSignups({ activityId: activityId }).then(function (res) {
            if (parseRoute().name !== 'admin') return
            paintAdmin(me, res, activityId, false)
          })
        }
      })
      return
    }
    var me = { ok: true, mock: true, isAdmin: !!CLUB.devPreviewAsAdmin, openid: '' }
    var res = me.isAdmin ? null : null
    paintAdmin(me, me.isAdmin ? window.BookClubApi.listLocal({ activityId: activityId }) : null, activityId, false)
  }

  function paintAdmin(me, res, activityId) {
    if (!me || !me.ok) {
      main.innerHTML = emptyBlock('没有读到名单', (me && me.message) || '无法确认身份') + '<div class="wrap"><button class="btn" type="button" data-action="reload">重试</button></div>'
      return
    }
    if (!me.isAdmin) {
      main.innerHTML = emptyBlock('仅工作人员可查看', '这份名单不对来宾开放。')
      return
    }
    if (res && !res.ok) {
      main.innerHTML = emptyBlock('没有读到名单', res.message || '读取失败') + '<div class="wrap"><button class="btn" type="button" data-action="reload">重试</button></div>'
      return
    }
    var list = (res && res.list) || []
    var chips = '<a class="chip' + (activityId ? '' : ' on') + '" href="#/admin">全部</a>' + activities().map(function (item) {
      return '<a class="chip' + (activityId === item.id ? ' on' : '') + '" href="#/admin?activity=' + encodeURIComponent(item.id) + '">' + esc(item.theme) + '</a>'
    }).join('')
    var cards = list.map(function (item) {
      return '<article class="admin-card"><div class="card-top"><div><div class="card-name serif">' + esc(item.name) + '</div><div class="card-phone">' + esc(format.prettyPhone(item.phone)) + '</div></div><div class="people">' + esc(item.attendees) + ' 人</div></div><div class="card-activity">' + esc(item.activityTitle) + '</div><div class="card-meta">' + esc(item.activityDate) + ' · ' + esc(item.createdAtText) + '</div><div class="card-meta">' + esc(item.company) + ' · ' + esc(item.source) + '</div>' +
        (item.notes ? '<div class="card-notes">' + esc(item.notes) + '</div>' : '') +
        '<button type="button" class="del" data-action="remove" data-id="' + esc(item.id) + '">删除</button></article>'
    }).join('')
    var empty = list.length ? '' : emptyBlock('还没有报名', '有人提交之后，名字和电话会出现在这里。')
    main.innerHTML = '<div class="wrap">' +
      '' +
      '<div class="head-row"><div><div class="count serif">' + esc((res && res.total) || 0) + '</div><div class="count-label">条报名</div></div><button type="button" class="export" data-action="export" data-activity="' + esc(activityId) + '">导出表格</button></div>' +
      '<div class="filters">' + chips + '</div>' +
      (res && res.truncated ? '<div class="trunc">这里显示最近 200 条。导出的表格会包含当前筛选下的记录。</div>' : '') +
      cards + empty + '</div>'
  }

  function emptyBlock(title, desc) {
    return '<div class="empty"><div class="rule"></div><div class="empty-title serif">' + esc(title) + '</div><div class="empty-desc">' + esc(desc) + '</div></div>'
  }

  function openLightbox(index) {
    var photos = CLUB.gallery
    if (!photos.length) return
    lbIndex = (index + photos.length) % photos.length
    var item = photos[lbIndex]
    document.getElementById('lb-img').src = item.src
    document.getElementById('lb-img').alt = item.caption
    document.getElementById('lb-cap').textContent = item.caption
    lightbox.hidden = false
  }

  function render() {
    cleanup()
    lightbox.hidden = true
    var route = parseRoute()
    setChrome(route)
    window.scrollTo(0, 0)
    if (route.name === 'admin') {
      renderAdmin(route)
      return
    }
    var html = ''
    if (route.name === 'home') html = renderHome()
    else if (route.name === 'activities') html = renderActivities()
    else if (route.name === 'activity') html = renderActivity(route)
    else if (route.name === 'culture') html = renderCulture()
    else if (route.name === 'gallery') html = renderGallery()
    else if (route.name === 'signup') html = renderSignup(route)
    else if (route.name === 'success') html = renderSuccess(route)
    else if (route.name === 'privacy') html = renderPrivacy()
    main.innerHTML = html
    Array.prototype.forEach.call(main.children, function (el) {
      if (!el.classList.contains('dock')) el.classList.add('rise')
    })
    if (route.name === 'home') initSwiper()
    if (route.name === 'signup') bindSignup()
    if (route.name !== 'activity') appEl.classList.remove('has-dock')
  }

  document.body.addEventListener('click', function (event) {
    var privacyLink = event.target.closest('a.link')
    if (privacyLink) return
    var actionEl = event.target.closest('[data-action]')
    if (!actionEl) {
      var row = event.target.closest('[data-href]')
      if (row && !event.target.closest('a')) location.hash = row.getAttribute('data-href')
      return
    }
    var action = actionEl.getAttribute('data-action')
    if (action === 'pick') {
      var form = document.getElementById('signup-form')
      form.elements.activityId.value = actionEl.getAttribute('data-id')
      form.querySelectorAll('.choice').forEach(function (node) {
        node.classList.toggle('on', node === actionEl)
      })
      var err = form.querySelector('[data-err="activityId"]')
      if (err) err.textContent = ''
    } else if (action === 'source') {
      var form2 = document.getElementById('signup-form')
      form2.elements.source.value = actionEl.getAttribute('data-value')
      form2.querySelectorAll('.chip').forEach(function (node) {
        node.classList.toggle('on', node === actionEl)
      })
      var err2 = form2.querySelector('[data-err="source"]')
      if (err2) err2.textContent = ''
    } else if (action === 'count') {
      var delta = Number(actionEl.getAttribute('data-delta'))
      attendees += delta
      if (attendees < 1) attendees = 1
      if (attendees > CLUB.maxAttendees) attendees = CLUB.maxAttendees
      document.getElementById('attendee-num').textContent = String(attendees)
    } else if (action === 'consent') {
      if (event.target.closest('a')) return
      var box = document.getElementById('consent-box')
      var checkbox = document.querySelector('#signup-form input[name="consent"]')
      var on = !box.classList.contains('on')
      box.classList.toggle('on', on)
      checkbox.checked = on
      var err3 = document.querySelector('[data-err="consent"]')
      if (err3) err3.textContent = ''
    } else if (action === 'preview') {
      openLightbox(Number(actionEl.getAttribute('data-index')))
    } else if (action === 'lb-close') {
      lightbox.hidden = true
    } else if (action === 'lb-prev') {
      openLightbox(lbIndex - 1)
    } else if (action === 'lb-next') {
      openLightbox(lbIndex + 1)
    } else if (action === 'modal-ok') {
      modalEl.hidden = true
      var confirm = modalConfirm
      modalConfirm = function () {}
      confirm()
    } else if (action === 'closed') {
      toast('这场暂不开放报名')
    } else if (action === 'reload') {
      render()
    } else if (action === 'export') {
      api.exportSignups({ activityId: actionEl.getAttribute('data-activity') || '' }).then(function (res) {
        if (!res || !res.ok) {
          toast((res && res.message) || '导出失败')
          return
        }
        if (res.csv) {
          api.downloadCsv(res.csv, res.fileName)
          toast('已导出 ' + res.count + ' 条')
          return
        }
        if (res.tempFileURL) {
          window.open(res.tempFileURL, '_blank')
          return
        }
        toast('已生成，但没有可下载的文件')
      })
    } else if (action === 'remove') {
      var id = actionEl.getAttribute('data-id')
      showModal('删除这条报名？', '删除后无法恢复。对方如需参加，可以重新提交。', '删除', function () {
        api.removeSignup(id).then(function (res) {
          if (!res || !res.ok) {
            toast((res && res.message) || '删除失败')
            return
          }
          render()
        })
      })
    }
  })

  document.addEventListener('keydown', function (event) {
    if (event.key === 'Escape' && !lightbox.hidden) lightbox.hidden = true
  })

  navBack.addEventListener('click', function () {
    if (window.history.length > 1) history.back()
    else location.hash = '#/home'
  })

  window.addEventListener('hashchange', render)
  if (!location.hash) location.hash = '#/home'
  else render()
})()
