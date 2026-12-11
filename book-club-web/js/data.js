/**
 * 听萍气和读书会 · 网页版内容配置
 * 与小程序 config/club.js 同一份文案。换活动、地址、照片说明，优先只改这个文件。
 * 照片可写相对路径（assets/photos/01.jpg），也可改成 https 地址。
 */
(function (root) {
  var photos = {
    scroll: 'assets/photos/01.jpg',
    door: 'assets/photos/02.jpg',
    figure: 'assets/photos/03.jpg',
    detail: 'assets/photos/04.jpg',
    hall: 'assets/photos/05.jpg',
  }

  root.CLUB = {
    name: '听萍气和读书会',
    nameEn: 'Reading Club',
    companyName: '听萍气和读书会',
    slogan: '把一天的光，留给一本书。',
    eyebrow: 'Reading Club',
    logo: 'assets/brand/logo.webp',
    logoPng: 'assets/brand/logo.png',

    showPlaceholderNotice: true,
    placeholderNotice: '品牌已换成听萍气和。场次、地址与部分句子仍可在 js/data.js 中替换。',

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

    intro: '听萍气和，是一间把光留在纸上的读书会。每月一次，我们在同一张桌子旁坐下，把一本书读完。',
    activitiesIntro: '一场只读一本。报上名之后，我们会在活动前打电话，和你确认座位。',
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
      from: '示例题词',
    },

    heroSlides: [
      { id: 'slide-scroll', src: photos.scroll, kicker: '卷', title: '听萍气和', activityId: 'slow-spring' },
      { id: 'slide-figure', src: photos.figure, kicker: '光', title: '一页之间', activityId: 'winter-room' },
      { id: 'slide-hall', src: photos.hall, kicker: '室', title: '把光留在纸上', activityId: 'photo-seeing' },
      { id: 'slide-door', src: photos.door, kicker: '门', title: '进来坐一会儿', activityId: 'slow-spring' },
      { id: 'slide-detail', src: photos.detail, kicker: '墨', title: '字还温着', activityId: 'unsent-letter' },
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
        id: 'winter-room',
        theme: '冬天的房间',
        book: '《人间草木》',
        author: '汪曾祺',
        date: '2027-01-16',
        time: '14:00–16:30',
        location: '听萍书室 · 光廊',
        address: '示例地址，请替换为真实街道',
        status: 'open',
        capacity: 18,
        cover: photos.figure,
        summary: '读短章，像在炉边听人把一件小事说完。',
        bring: '空手来就好。现场备有章节摘录，也可以自带书。',
        description: [
          '汪曾祺写草木、吃食和故人，句子短，气味长。一月的下午适合这种温度。',
          '我们会挑几篇慢慢读，再留一段不说话的时间。你可以说一句喜欢的，也可以只是听。',
          '房间有暖气。茶是热的。',
        ],
      },
      {
        id: 'slow-spring',
        theme: '缓慢的力量',
        book: '《慢的美学》',
        author: '卡尔·奥诺雷',
        date: '2027-04-17',
        time: '14:00–16:30',
        location: '听萍书室 · 光廊',
        address: '示例地址，请替换为真实街道',
        status: 'open',
        capacity: 18,
        cover: photos.scroll,
        summary: '用一个下午，把被催促的时间还回来。',
        bring: '请提前十分钟到。座位按报名顺序留。',
        description: [
          '这本书不为效率辩护。它讲走路、吃饭、读一页书时，人可以不被催促。',
          '我们先安静读完摘选的章节，再轮流说一句真正留下来的话。没有演讲，也不打卡。',
          '若你只想来坐着听，也很好。',
        ],
      },
      {
        id: 'photo-seeing',
        theme: '看见，以及不看见',
        book: '《论摄影》',
        author: '苏珊·桑塔格',
        date: '2027-05-15',
        time: '14:00–16:30',
        location: '听萍书室 · 光廊',
        address: '示例地址，请替换为真实街道',
        status: 'open',
        capacity: 16,
        cover: photos.hall,
        summary: '我们靠图像工作，更要问问图像在做什么。',
        bring: '可以带一张犹豫要不要交出的照片，也可以不拿出来。',
        description: [
          '桑塔格写人们如何透过照片占有世界。对一间影像公司，这是一本该当面读的书。',
          '讨论只留两个问题：我们在看什么，我们没在看什么。',
          '不设投影。光线以房间为准。',
        ],
      },
      {
        id: 'unsent-letter',
        theme: '一封不必寄出的信',
        book: '《情人》',
        author: '玛格丽特·杜拉斯',
        date: '2026-11-21',
        time: '14:00–16:30',
        location: '听萍书室 · 光廊',
        address: '示例地址，请替换为真实街道',
        status: 'ended',
        capacity: 16,
        cover: photos.detail,
        summary: '关于记忆怎样改写一个下午。',
        bring: '',
        description: [
          '杜拉斯把一段旧事写成信。我们读了开头的渡轮，又谈记忆如何选择光线。',
          '这场已经结束。若你错过了，下一本在报名页里。',
        ],
      },
    ],

    culture: {
      headline: '把光留在纸上',
      lede: '听萍气和是一间读书会。名字里有听、有萍、有气、有和。每月一个下午，同事、朋友与客人坐到同一张桌子旁。',
      mission: '留出一个不被占用的下午，让阅读成为见面的方式。',
      vision: '人们想起这里，会想起暖纸、墨迹，和一本一起读完的书。',
      values: [
        { title: '看见', text: '我们靠注视工作。读书会是把同一种注视，用在人和书上。' },
        { title: '耐心', text: '一本书用一个下午。不被进度表催促。' },
        { title: '克制', text: '少而清楚。一场只读一本，一次只谈一件事。' },
        { title: '同在', text: '头衔留在门外。座位之间没有主次。' },
      ],
      story: [
        '听萍气和从一张桌子开始。没有讲台，座位之间没有主次。茶是热的，书可以慢半拍。',
        '窗边的卷、门前的光、纸上的小人，都是这场聚会的样子。日程与地址仍可替换，名称与标识以品牌为准。',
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
            '「听萍气和读书会」邀请同事、朋友与客人参加线下读书活动。',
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
            '我们会在对应活动结束满 12 个月后删除该场报名，或在你来信要求删除时删除。网页演示把记录存在这台浏览器的本地存储里；接上接口之后，会改为提交到服务端。',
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
            '隐私相关事宜请写到下面的邮箱。这是示例地址，上线前务必换成可以收信的真实邮箱，并与微信公众平台《用户隐私保护指引》里的联系方式一致。',
          ],
        },
      ],
    },
  }
})(typeof window !== 'undefined' ? window : global)
