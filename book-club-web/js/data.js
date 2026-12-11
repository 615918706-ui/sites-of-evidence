/**
 * 听萍气和读书会 · 网页版内容配置
 * 与小程序 config/club.js 同一份文案。换活动、地址、照片说明，优先只改这个文件。
 * 照片可写相对路径（assets/photos/01.jpg），也可改成 https 地址。
 */
(function (root) {
  // 业主文稿写「昕萍气和」，标识为「听萍气和」。改这一处即可全站切换。
  var clubName = '听萍气和'
  var photos = {
    scroll: 'assets/photos/01.jpg',
    door: 'assets/photos/02.jpg',
    figure: 'assets/photos/03.jpg',
    detail: 'assets/photos/04.jpg',
    hall: 'assets/photos/05.jpg',
  }

  root.CLUB = {
    name: clubName + '读书会',
    clubName: clubName,
    nameEn: 'Reading Club',
    companyName: clubName + '读书会',
    slogan: '把一天的光，留给一本书。',
    eyebrow: '',
    logo: 'assets/brand/logo.webp',
    logoPng: 'assets/brand/logo.png',

    showPlaceholderNotice: false,
    placeholderNotice: '',

    /**
     * 报名提交。
     * mode: 'local' 把名单放在这台浏览器的 localStorage，方便现在预览。
     * mode: 'http' 时 POST JSON 到 baseUrl，正文为 { action, ...字段 }，
     * 与小程序云函数 bookclub 的 action 一致：submit / list / export / remove / whoami。
     */
    api: {
      mode: 'local',
      baseUrl: '',
    },

    devPreviewAsAdmin: true,

    shareImage: photos.scroll,
    maxAttendees: 6,
    maxNotes: 200,

    intro: clubName + '读书会。每月一次，我们在同一张桌子旁坐下。',
    activitiesIntro: '第二十五期，特邀李伊宁老师。报上名之后，我们会在活动前与你确认。',
    galleryIntro: '散场以后，光还留在桌子上。',

    sections: {
      activities: { title: '活动介绍', desc: '近期场次与书目' },
      culture: { title: '企业文化', desc: '我们为何坐在一起' },
      gallery: { title: '活动照片', desc: '房间里的光' },
      signup: { title: '报名参加', desc: '留下你的座位' },
    },

    phoneHint: '只用于活动确认，不会公开展示。',
    consentLead: '我已阅读并同意',
    consentLink: '《隐私说明》',
    consentTail: '，并同意为活动报名与座位确认收集上述个人信息。',

    sources: ['朋友推荐', '公司同事', '微信朋友圈', '公众号', '路过问起', '其他'],

    success: {
      title: '报名已收下',
      body: '座位我们先为你留着。活动前会有一通简短的电话，确认时间与人数。',
      quiet: '若临时不能来，请尽早回覆那通电话，把位子让给下一位。',
    },

    quote: {
      text: '阅读是一次缓慢的相遇。',
      from: '',
    },

    heroSlides: [
      { id: 'slide-scroll', src: photos.scroll, kicker: '第二十五期', title: '当代艺术的跨界实践', activityId: 'session-25', focus: 'center 58%' },
      { id: 'slide-figure', src: photos.figure, kicker: '光', title: '一页之间', activityId: 'session-25', focus: 'center 78%' },
      { id: 'slide-hall', src: photos.hall, kicker: '室', title: '把光留在纸上', activityId: 'session-25', focus: 'center 62%' },
      { id: 'slide-door', src: photos.door, kicker: '门', title: '进来坐一会儿', activityId: 'session-25', focus: 'center 48%' },
      { id: 'slide-detail', src: photos.detail, kicker: '墨', title: '字还温着', activityId: 'session-25', focus: 'center 70%' },
    ],

    gallery: [
      { id: 'g-scroll', src: photos.scroll, caption: '卷上的名字' },
      { id: 'g-door', src: photos.door, caption: '门前的光' },
      { id: 'g-figure', src: photos.figure, caption: '一页之间' },
      { id: 'g-detail', src: photos.detail, caption: '纸上的路' },
      { id: 'g-hall', src: photos.hall, caption: '读到此处' },
    ],

    activities: [
      {
        id: 'session-25',
        edition: '第二十五期',
        theme: '当代艺术的跨界实践及最新国际趋势',
        subtitle: '李伊宁',
        guestName: '李伊宁',
        guestEn: 'Erin Li',
        date: '2026-12-20',
        checkin: '14:00',
        time: '14:30–17:00',
        location: '蔚来汽车先进制造新桥二工厂 牛屋',
        address: '安徽省合肥市蜀山区高刘街道冒北路1677号',
        status: 'open',
        cover: photos.scroll,
        focus: 'center 58%',
        opening: '看见树叶飘落时，寒风吹起枯叶在裙边飞舞，我想着“冬天来了”',
        questions: [
          '什么是当代艺术？',
          '当代艺术对我们的生活和灵魂有着怎样启示和碰撞？',
        ],
        lead: '“' + clubName + '”读书会第二十五期，特邀当代知名策展人李伊宁老师带来——当代艺术的跨界实践及最新国际趋势。',
        guestBio: [
          '李伊宁（Erin Li）当代艺术知名策展人。毕业于香港大学社会学及艺术史专业，曾就职于香港大馆当代美术馆和英国Delfina基金会，现任伦敦YDP艺术空间策展人。',
          '常受邀于牛津大学、英国皇家艺术学院、英国泰特美术馆等院校和机构做演讲和访谈，并担任多个国际艺术奖项的评审。',
          '她的代表性策展项目有“Bubbling”(2026年, YDP) 和“圆缺俱乐部”（2022年，大馆当代美术馆）等，其策展实践多关注具身性、现场性和鲜活性，涉及街舞与现场艺术等跨领域的当代艺术探索，具有可辩识的艺术风格和专业影响力。',
        ],
      },
    ],

    culture: {
      headline: '把光留在纸上',
      lede: clubName + '读书会，每月一个下午，同事、朋友与客人坐到同一张桌子旁。',
      mission: '留出一个不被占用的下午，让阅读成为见面的方式。',
      vision: '人们想起这里，会想起暖纸、墨迹，和一本一起读完的书。',
      values: [
        { title: '看见', text: '我们靠注视工作。读书会是把同一种注视，用在人和书上。' },
        { title: '耐心', text: '一本书用一个下午。不被进度表催促。' },
        { title: '克制', text: '少而清楚。一场只读一本，一次只谈一件事。' },
        { title: '同在', text: '头衔留在门外。座位之间没有主次。' },
      ],
      story: [
        clubName + '从一张桌子开始。没有讲台，座位之间没有主次。茶是热的，书可以慢半拍。',
        '窗边的卷、门前的光、纸上的小人，都是这场聚会的样子。',
      ],
    },

    privacy: {
      title: '隐私说明',
      updated: '2026年4月',
      contactEmail: 'hello@example.com',
      sections: [
        {
          heading: '我们是谁',
          paragraphs: [
            '「' + clubName + '读书会」邀请同事、朋友与客人参加线下活动。',
          ],
        },
        {
          heading: '我们收集哪些信息',
          paragraphs: [
            '当你填写报名表，我们会收集：姓名、手机号、公司或职业、要参加的场次、参加人数、你如何知道我们，以及你主动填写的备注。',
            '我们不通过微信接口读取你的手机号，号码由你亲手填写。我们不收集精确位置、相册或通讯录。',
          ],
        },
        {
          heading: '用来做什么',
          paragraphs: [
            '这些信息只用于确认座位、在活动前电话通知你，以及在人数有变时与你联系。',
            '我们不会把名单公开，也不会出售给第三方，或用于与读书会无关的推广。',
          ],
        },
        {
          heading: '存在哪里，保留多久',
          paragraphs: [
            '正式环境中，报名记录保存在微信云开发数据库，由云函数写入。建议将数据库权限设为所有用户不可读写。',
            '我们会在对应活动结束满 12 个月后删除该场报名，或在你来信要求删除时删除。',
          ],
        },
        {
          heading: '你的权利',
          paragraphs: [
            '你可以拒绝勾选同意，那将无法完成报名。你也可以来信要求查阅、更正或删除自己的报名信息。',
            '工作人员可在管理页删除单条记录。删除后，你可以用同一手机号重新报名该场。',
          ],
        },
        {
          heading: '联系我们',
          paragraphs: [
            '隐私相关事宜，请来信。',
          ],
        },
      ],
    },
  }
})(typeof window !== 'undefined' ? window : global)
