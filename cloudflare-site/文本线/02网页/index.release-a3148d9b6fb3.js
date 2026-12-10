// story-content.js
// 《AI依赖症下的感知消退》文本线网页数据
// 来源：5.1.1 单文本线批注修订版及《生图资产与网页文本状态总表_基于5.1.1》
// 本文件只保存内容、状态和路由，不负责页面渲染与动画。

const STORY_CONTENT = {
  version: '5.1.1-web-content-1.0',
  resultStages: ['narrative1', 'narrative2', 'achievement', 'reflection'],
  nodeThreeEditorThreads: {
    '1A-2A': {
      sent: '我按筛选后的大纲接上了人物段落，材料也分类整理过了。你帮我看看这一版。',
      subtitle: '编辑追问现场观察与句子来源，催你核对后交回修改稿。',
      messages: [
        '这段概括能说通，但换成另一家便利店，似乎也成立。',
        '先不看大纲，你当时在现场具体记下了哪个动作？有没有让你停下来多看一眼的地方？',
        '“城市仍未停下的呼吸”这个概括，现有材料撑得住吗？',
        '手机和水瓶的动作，与后面的概括分开核对。结尾可以从你确认过的现场细节里选。',
        '这一处处理好就把修改稿发我，我还需要留时间通读。'
      ]
    },
    '1A-2B': {
      sent: '我重新听了录音，把手机和说话前的停顿补进去了。结尾还没接上，你看看。',
      subtitle: '编辑询问结尾是否仍回到数据，催你从补回的现场细节中确定落点。',
      messages: [
        '手机和说话前的停顿已经补回来了，结尾还要回到数据吗？',
        '不必为了接上原来的大纲，再把这些动作概括一遍。你准备停在哪个现场画面？',
        '选好就把收尾版本发来，我们还得留出最后检查的时间。'
      ]
    },
    '1B-2A': {
      sent: '我从笔记写了初稿，又把材料按人物、时间和地点整理了一遍。这是目前的版本。',
      subtitle: '编辑追问分类后的具体人物，催你确定结尾画面并发回整稿。',
      messages: [
        '分类把几个人的处境理清了，结尾准备回到谁身上？',
        '代驾司机的手机和水瓶都还在稿子里。你最初记下这些动作，是想写这个人的哪一刻？',
        '别让人物只剩下分类里的例子。最后选一个具体画面，和前面接起来。',
        '这轮尽快发我整稿，结尾和正文我一起看。'
      ]
    },
    '1B-2B': {
      sent: '手机那处已经对照笔记改过了，没依据的细节也删了。我还在收最后一段。',
      subtitle: '编辑建议考虑工具提速，提醒别反复重写已核过的细节，催你补齐结尾。',
      messages: [
        '隔壁组借助AI已经提前交稿。时间不多了，你也考虑一下，要不要用工具赶上进度。',
        '手机那处已经改过了，先别来回重写。现在把结尾补齐，发我看完整的一版。',
        '自动门合上后的安静，或是手里没打开的水瓶，你准备最后留哪个画面？',
        '定下来就发来吧，我这边也要接着安排审稿。'
      ]
    }
  },
  timeDisplayRule: '仅在节点开头显示当前时间与距离截稿；用户选择后隐藏具体数值，以背景天色、光线和物品变化表现时间流逝。',

  entryStates: {
    'NODE-1': {
      node: 1,
      title: '全局大纲',
      prerequisite: '全部用户',
      time: '第一天 上午8:10',
      deadline: '约五天',
      backgrounds: ['BG-01'],
      sceneDescription: '上午八点的书房已经被清亮的晨光照亮，空白文档里的光标安静闪烁。软木板上钉着一张拍立得——深夜便利店门口，一个穿荧光背心的代驾司机蹲在台阶上吃关东煮，背景里的自动门刚刚合上。窗外天空呈明净的浅蓝色，阳光越过楼群照进室内，桌沿和键盘上落着清晰的光影，街道上的车流也已逐渐密集。你坐在桌前，手悬在键盘上方，迟迟没有落下第一个字。',
      intro: '第一天上午，你摊开采访材料，文章结构还未确定。',
      explorationSubtitles: {
        notebook: '采访时，你在随身的本子上断断续续记了几页。翻开来看，几行字散在纸上，笔迹还带着当时的匆忙。',
        computer: '新建的文档还空着。你看着光标一明一灭，还没想好怎么开头。',
        polaroid: '照片的白边落了点灰。点击照片，擦去浮尘。',
        polaroidCloseup: '月亮挂在屋顶上方，车停在便利店外。亮着灯的玻璃窗前，有个人独自站着。'
      },
      prompt: '空白文档还在等待第一句话，你想从哪里出发？',
      options: {
        A: '让AI生成结构草案，再由自己筛选修改',
        B: '从现场笔记寻找线索，自己搭建文章结构'
      },
      results: { A: 'R-N1A', B: 'R-N1B' }
    },

    'NODE-2A': {
      node: 2,
      title: '细节处理',
      prerequisite: '节点一选择A',
      time: '第二天 上午9:00',
      deadline: '约四天',
      backgrounds: ['BG-03', 'BG-04'],
      sceneDescription: '第二天上午，经过调整的文章结构仍在屏幕上展开，章节与人物顺序已经清楚。但当你真正开始写“代驾司机”这一节时，那些整齐的分类却显得离人物很远。“等待接单”“夜间收入”“城市流动”都准确，却无法替代司机蹲在台阶上时反复拧动瓶盖的动作。你对着已有框架修改了几轮，段落越来越通顺，人物却仍像隔着一层玻璃。',
      intro: '文章框架已经完整，但人物段落仍需补充可以对应采访来源的动作、声音与环境细节。',
      prompt: '框架已经成形，那些人物该怎样走进文字里？',
      options: {
        A: '让AI整理采访记录，再筛选可用细节',
        B: '重听录音翻阅笔记，亲自补写人物细节'
      },
      results: { A: 'R-1A2A', B: 'R-1A2B' }
    },

    'NODE-2B': {
      node: 2,
      title: '细节处理',
      prerequisite: '节点一选择B',
      time: '第二天 上午9:00',
      deadline: '约四天',
      backgrounds: ['BG-03', 'BG-04'],
      sceneDescription: '第二天上午，你把昨夜带回来的笔记摊在桌面上。“凌晨三点”四个字已经被反复描深，旁边新增了司机捏扁的薄荷糖、店员交班时压低的声音和外卖员推门后先看手机电量的动作等描写细节。经历和细节都在你的脑海里，但它们仍然散落在不同页面上。你知道文章要写什么，却还没有找到把人物、时间与场景连接起来的顺序。',
      intro: '你已经积累了足够多的现场材料，现在需要让这些碎片真正进入文章。',
      prompt: '零散的观察片段还停在纸上，你想怎样让它们连成故事？',
      options: {
        A: '让AI分类观察素材，再由自己完成描写',
        B: '对照采访笔记，自己写出初稿'
      },
      results: { A: 'R-1B2A', B: 'R-1B2B' }
    },

    'NODE-3P1': {
      node: 3,
      title: '外界热议与结尾选择',
      prerequisite: '1A-2A',
      time: '第四天 中午12:00',
      deadline: '不足两天',
      backgrounds: ['BG-05', 'BG-04'],
      sceneDescription: '午休时，一条关于AI写作的讨论登上热搜。有人认为AI只是提高效率的工具，也有人质疑，经过AI加工的文字是否还属于作者本人。评论还在刷新，编辑的消息突然弹了出来。他圈出一段人物描写：“这段写得很好，但它来自哪一次采访？”你重新打开录音和笔记。段落中的一些细节能够找到来源，另一些却像是几份材料重新组合后的结果。文档已经接近结尾，你却无法确认这些文字究竟应该保留多少。',
      intro: '外界的争论让你重新打量稿件，而编辑关于来源的追问，让抽象的争议落到了眼前的每一句文字上。',
      prompt: '面对这些无法确认的文字，你要怎样修改并完成结尾？',
      options: {
        A: '保留可确认的内容，让AI提供收尾方案',
        B: '撤下相关段落，从采访记录中重写结尾'
      },
      results: { A: 'R-N3P1A', B: 'R-N3P1B' }
    },

    'NODE-3P2': {
      node: 3,
      title: '外界热议与结尾选择',
      prerequisite: '1A-2B或1B-2A',
      time: '第四天 中午12:00',
      deadline: '不足两天',
      backgrounds: ['BG-05', 'BG-04'],
      sceneDescription: '午休时，一条关于AI写作的讨论登上热搜。有人认为AI让文章更加完整，也有人觉得，过于流畅的表达会掩盖作者真正看见的东西。你回到文档，稿件的结构已经完整，人物和场景也足够具体，但最后一段仍然空着。编辑看过初稿后发来一句话：“文章已经写到最后了，你最想让读者记住什么——是这座城市的孤独，还是便利店里的某一个人？”你重新看向稿件。一个完整的主题可以迅速收束全文，而现场留下的某个瞬间，似乎更接近你最初想写下的东西。',
      intro: '外界争论让你注意到文章中两种不同的力量：一种希望把所有内容归纳为完整主题，另一种仍想停留在具体的人和现场里。',
      prompt: '文章走到最后，你想从哪里找到它的落点？',
      optionTitles: { A: '从主题出发', B: '从现场出发' },
      options: {
        A: '让AI归纳全文主题，自己写下最后一段',
        B: '自己选定现场画面，让AI调整前后衔接'
      },
      results: { A: 'R-N3P2A', B: 'R-N3P2B' }
    },

    'NODE-3P3': {
      node: 3,
      title: '外界热议与结尾选择',
      prerequisite: '1B-2B',
      time: '第四天 中午12:00',
      deadline: '不足两天',
      backgrounds: ['BG-05', 'BG-04'],
      sceneDescription: '你的初稿已经依靠手写笔记与反复核对完成，稿纸上有墨团和被划掉的句子，文字并不平整，却保留着具体人物的动作。手机响起，编辑在电话里提醒你，隔壁组借助AI已经提前交稿，希望你也考虑使用工具赶上进度。电话挂断后，屏幕上停留刚顶上来的关于AI写作的热搜：有人支持使用工具提高效率，也有人担心作者这样做会逐渐失去自己的判断。编辑的催促和外界争论同时落到这篇尚未收尾的稿件上。',
      intro: '你此前一直依靠自己的观察和判断，但在最后关头，时间压力让AI第一次成为一个现实选项。',
      prompt: '编辑的催稿电话刚刚挂断，这个结尾你想怎样完成？',
      options: {
        A: '让AI提供几个思路，再由自己完成结尾',
        B: '继续参考现场笔记，独立完成文章结尾'
      },
      results: { A: 'R-N3P3A', B: 'R-N3P3B' }
    },

    'NODE-4': {
      node: 4,
      title: '后期检查与修改',
      prerequisite: '节点三全部结果',
      time: '第五天 上午10:00',
      deadline: '最后半天',
      backgrounds: ['BG-06', 'BG-07'],
      sceneDescription: '稿件距离截稿只剩最后半天，上午的阳光斜照在桌面上，光标停在文档第一页。手写笔记、采访录音编号和此前留下的修改痕迹放在你面前；浏览器里同时打开着AI审校助手和几个用于核对资料的页面。稿件已经进入发送前的最后修改阶段，你需要决定如何检查全文，并处理其中需要保留、修改或删除的内容。',
      intro: '初稿已经完成，最后一次检查不仅关系到语言是否通顺，也关系到你是否仍能为文中的事实、判断和表达负责。',
      prompt: '发送之前，你想用哪种方式完成最后一次检查？',
      options: {
        A: '参考AI的审稿建议，自己决定改哪一句',
        B: '自行通读全文，再参考身边人的意见'
      },
      results: { A: 'R-N4A', B: 'R-N4B' }
    }
  },

  resultStates: {
    'R-N1A': {
      node: 1,
      path: '1A',
      choice: 'A',
      backgrounds: ['BG-01'],
      narrative1: 'AI给出人物、数据和空间三个结构方向，供你比较。',
      narrative2: '你保留从便利店夜间营业情况切入的方案，人物线和空间线随之淡出。',
      achievement: 'AI生成四章大纲，你将代驾司机排在人物章节首位，结尾回到具体人物。',
      reflection: '结构草案已经整理完成。你暂时放下稿子，休息后再继续写人物段落。',
      visualState: '沿用BG-01；屏幕依次展开三份结构草案，两份淡出，保留方案被重新排序并出现手动修改痕迹；时间由晨间过渡至上午。',
      nextEntry: 'NODE-2A'
    },
    'R-N1B': {
      node: 1,
      path: '1B',
      choice: 'B',
      backgrounds: ['BG-01', 'BG-02'],
      narrative1: '你翻开现场笔记，重读关东煮的热气、水珠、小票和自动门气声等记录。',
      narrative2: '你尝试连接这些记录，部分内容的先后顺序还未确定。',
      achievement: '你补看司机等单、店员交班和外卖员看电量的记录，标出动作与声音。',
      reflection: '“凌晨三点”被重点标出，连接线尚未闭合，文章结构仍待整理。',
      visualState: '书房由上午过渡到傍晚，笔记本词语被圈画；随后切换至BG-02便利店外景。',
      nextEntry: 'NODE-2B'
    },
    'R-1A2A': {
      node: 2,
      path: '1A-2A',
      choice: 'A',
      backgrounds: ['BG-03'],
      narrative1: 'AI将材料分为等待接单、临时休息、与家人通话和夜间饮食，并列出来源。',
      narrative2: '你保留手机、水瓶和等单的记录，删去来源不明的“深夜喝咖啡”。',
      achievement: '手机亮起又暗下、水瓶未打开的细节已补入文稿，旁边标注录音和笔记来源。',
      reflection: '人物段落与来源批注一并保留，可继续对照手机和水瓶的记录。',
      visualState: '使用BG-03；屏幕左侧显示录音编号和页码，右侧为四组分类卡片；分类、勾选和人物段落使用UI叠加。',
      nextEntry: 'NODE-3P1'
    },
    'R-1A2B': {
      node: 2,
      path: '1A-2B',
      choice: 'B',
      backgrounds: ['BG-04'],
      narrative1: '你重听采访录音，标出自动门、冰柜低鸣和说话停顿等现场片段。',
      narrative2: '你标出三组片段：自动门与冰柜声、水瓶与手机、说话时的停顿。',
      achievement: '你删去“格外孤独”的概括，补入自动门气声、说话停顿和未打开的水瓶。',
      reflection: '修改后的段落保留动作与声音，旁边列出对应的录音时间和笔记页码。',
      visualState: '使用BG-04；屏幕显示录音波形和时间标记，打印稿出现手写批注，原有段落被划去并重排；窗外由午后转为夜晚。',
      nextEntry: 'NODE-3P2'
    },
    'R-1B2A': {
      node: 2,
      path: '1B-2A',
      choice: 'A',
      backgrounds: ['BG-03'],
      narrative1: '你将现场笔记交给AI，按人物、时间和地点分类，不生成新的描写。',
      narrative2: '你核对司机在凌晨三点、店员在接近天亮时的记录，并对应门口台阶与收银台。',
      achievement: '你写入司机等单、握着水瓶，以及说到等单时停顿、低头看手机的动作。',
      reflection: '人物段落已写好，批注标明代驾司机、凌晨三点与门口台阶。',
      visualState: '使用BG-03；笔记本与键盘同时出现，屏幕为人物、时间、地点三列分类，人物描写在另一个窗口逐行输入。',
      nextEntry: 'NODE-3P2'
    },
    'R-1B2B': {
      node: 2,
      path: '1B-2B',
      choice: 'B',
      backgrounds: ['BG-04'],
      narrative1: '你把采访笔记放在文档旁，依据现场记录写出第一版人物段落。',
      narrative2: '你标出手机状态与薄荷糖的归属问题，并检查遗漏的店员交班记录。',
      achievement: '你修正手机状态，删去误写的薄荷糖细节，补回店员交班时的动作。',
      reflection: '手机状态已修正，误写的薄荷糖已删去，店员交班动作已补回。',
      visualState: '使用BG-04；文档先出现连续文字，再与笔记逐句对照；人物信息被划除、原话被补回，窗外由午后过渡至黄昏。',
      nextEntry: 'NODE-3P3'
    },
    'R-N3P1A': {
      node: 3,
      path: '1A-2A-3A',
      choice: 'A',
      backgrounds: ['BG-05'],
      narrative1: '你撤下支撑不足的概括，对照批注查看手机和水瓶的采访来源。',
      narrative2: 'AI列出自动门、城市灯光和水瓶三个方向，你保留水瓶方向。',
      achievement: '你写完司机等单、手机亮暗和水瓶未开的结尾，旁边列出录音与笔记依据。',
      reflection: '结尾已经写完，接下来进行发送前的最后检查。',
      visualState: '使用BG-05；左侧为带来源标记的材料，右侧并列三个收尾方案；无法确认的句子变灰并被撤下。',
      nextEntry: 'NODE-4'
    },
    'R-N3P1B': {
      node: 3,
      path: '1A-2A-3B',
      choice: 'B',
      backgrounds: ['BG-05', 'BG-04'],
      narrative1: '你翻回笔记，重看手机亮暗、水瓶未开及原记录中找不到的概括。',
      narrative2: '你重写司机段落，并对照自动门、手机和水瓶的录音与笔记依据。',
      achievement: '结尾回到代驾司机，核对材料后重排描写顺序，来源批注保留在文旁。',
      reflection: '结尾已经写完，接下来进行发送前的最后检查。',
      visualState: '前半段使用BG-05，随后过渡至BG-04；段落移入侧边草稿区，录音波形和笔记占据桌面，最终文字在夜色中出现。',
      nextEntry: 'NODE-4'
    },
    'R-N3P2A': {
      node: 3,
      paths: ['1A-2B-3A', '1B-2A-3A'],
      choice: 'A',
      backgrounds: ['BG-05'],
      narrative1: '你将人物段落和文章结构交给AI，请它归纳主题方向。',
      narrative2: '你选择主题后，依据现场笔记完成结尾。',
      achievement: '主题由AI归纳，最后一段由你结合现场记录写成。',
      reflection: '结尾已经写完，接下来进行发送前的最后检查。',
      visualState: '使用BG-05；人物段落或分类材料位于左侧，主题词条位于右侧；选中主题后回到笔记中的现场动作，结尾由用户输入。',
      nextEntry: 'NODE-4'
    },
    'R-N3P2B': {
      node: 3,
      paths: ['1A-2B-3B', '1B-2A-3B'],
      choice: 'B',
      backgrounds: ['BG-05', 'BG-04'],
      narrative1: '你依据现场笔记，先独立写完结尾。',
      narrative2: '随后，你让AI整理前文与这段描写的连接，保留选定的结尾。',
      achievement: '局部衔接已经调整，结尾的现场画面保持不变。',
      reflection: '结尾已经写完，接下来进行发送前的最后检查。',
      visualState: '由BG-05过渡至BG-04；笔记中的现场画面被圈出，屏幕仅出现少量衔接建议，不生成新的结尾方案。',
      nextEntry: 'NODE-4'
    },
    'R-N3P3A': {
      node: 3,
      path: '1B-2B-3A',
      choice: 'A',
      backgrounds: ['BG-05'],
      narrative1: 'AI给出门口的灯、自动门、水瓶和夜班结束前的安静四个收尾方向。',
      narrative2: '你参考水瓶与安静两个方向，依据笔记自行写成最后一段。',
      achievement: '结尾已写完，自动门、手机和水瓶旁标明对应的录音与笔记来源。',
      reflection: '结尾已经写完，接下来进行发送前的最后检查。',
      visualState: '使用BG-05；屏幕并列四个简短方向，笔记本摊在键盘旁；用户从方案中画出箭头，再自行输入最后一段。',
      nextEntry: 'NODE-4'
    },
    'R-N3P3B': {
      node: 3,
      path: '1B-2B-3B',
      choice: 'B',
      backgrounds: ['BG-05', 'BG-04'],
      narrative1: '你重看笔记中的手机、水瓶和等单记录，准备以自动门合上后的安静收尾。',
      narrative2: '你继续对照现场记录，确定自动门、手机暗下和冰柜低鸣的结尾画面。',
      achievement: '你独立写完结尾，并在文旁标出自动门、手机和水瓶的采访来源。',
      reflection: '结尾已经写完，接下来进行发送前的最后检查。',
      visualState: '由BG-05过渡至BG-04；热搜关闭，纸面出现三种被划掉的方案，最终段落在夜色中完成。',
      nextEntry: 'NODE-4'
    },
    'R-N4A': {
      node: 4,
      pathSuffix: '4A',
      choice: 'A',
      backgrounds: ['BG-06'],
      narrative1: "你打开AI审校助手。它从用词、衔接和句子节奏提出建议，是否修改由你决定。",
      narrative2: "你处理完建议，再通读最终稿，确认后发送给编辑。",
      achievement: '你对照原句与改写，确认要留下的表达，再将最终稿发给编辑。',
      reflection: '在最后检查阶段，AI提供审校建议，你决定哪些改写写进稿件。',
      visualState: "AI审校工具在文档内以可移动弹窗呈现；接受或保留均记录。",
      nextEntry: 'SEND'
    },
    'R-N4B': {
      node: 4,
      pathSuffix: '4B',
      choice: 'B',
      backgrounds: ['BG-06', 'BG-07'],
      narrative1: "你在电脑里从头通读文稿，调整自己想修改的地方，再把稿子发给朋友。",
      narrative2: "朋友读完后发来几条感受。你回到文档，决定还要不要调整，随后确认并发送。",
      achievement: '你通过逐段通读和他人反馈完成了最后修改，稿件最终在临近截稿时发送。',
      reflection: '在最后检查阶段，你没有借助AI，而是通过反复阅读和外部反馈重新审视全文。最终审核权始终由你掌握，这个过程耗费了更长时间，但每一处调整都由你亲自判断并录入。',
      visualState: "原文档内通读；聊天显示文档卡片与逐条回复，返回文稿后可继续修改。",
      nextEntry: 'SEND'
    }
  },

  routing: {
    start: 'NODE-1',
    entryAfterPath: {
      '1A': 'NODE-2A',
      '1B': 'NODE-2B',
      '1A-2A': 'NODE-3P1',
      '1A-2B': 'NODE-3P2',
      '1B-2A': 'NODE-3P2',
      '1B-2B': 'NODE-3P3',
      '1A-2A-3A': 'NODE-4',
      '1A-2A-3B': 'NODE-4',
      '1A-2B-3A': 'NODE-4',
      '1A-2B-3B': 'NODE-4',
      '1B-2A-3A': 'NODE-4',
      '1B-2A-3B': 'NODE-4',
      '1B-2B-3A': 'NODE-4',
      '1B-2B-3B': 'NODE-4'
    },
    resultAfterPath: {
      '1A': 'R-N1A',
      '1B': 'R-N1B',
      '1A-2A': 'R-1A2A',
      '1A-2B': 'R-1A2B',
      '1B-2A': 'R-1B2A',
      '1B-2B': 'R-1B2B',
      '1A-2A-3A': 'R-N3P1A',
      '1A-2A-3B': 'R-N3P1B',
      '1A-2B-3A': 'R-N3P2A',
      '1A-2B-3B': 'R-N3P2B',
      '1B-2A-3A': 'R-N3P2A',
      '1B-2A-3B': 'R-N3P2B',
      '1B-2B-3A': 'R-N3P3A',
      '1B-2B-3B': 'R-N3P3B'
    },
    node4Result: { A: 'R-N4A', B: 'R-N4B' },
    afterNode4: 'SEND',
    afterSend: 'FINAL'
  },

  finalAnalysis: {
    // 版面重点只概括已发生的选择，不把路径命名为性格或依赖类型。
    layoutFocus: {
      '1A-2A-3A': ['借助建议推进，', '再筛选、核对。'],
      '1A-2A-3B': ['先借助工具，', '再回到现场。'],
      '1B-2B-3A': ['先写下亲历，', '再展开可能。'],
      '1B-2B-3B': ['从现场出发，', '沿着记录落笔。'],
      'MIX-3A': ['在不同环节，', '选择不同方法。'],
      'MIX-3B': ['先确定画面，', '再整理衔接。']
    },
    displayOrder: ['notice', 'trace', 'core', 'review', 'tips'],
    notice: '下面的内容，是对你这一次选择轨迹的解读。它不代表对你的性格或AI依赖程度作出判断，而是回看一次次选择中，工具如何进入写作，以及你如何回应来自现场与自身感知的信息。',
    trace: {
      '1A': { title: '节点一 全局大纲', text: '面对尚未成形的文章大纲，你借助AI获得多个结构方向，并通过筛选与调整确定切入点和整体框架。' },
      '1B': { title: '节点一 全局大纲', text: '面对尚未成形的文章大纲，你重新翻看已经带回书房的走访记录，从人物动作、声音和环境细节中整理写作方向。' },
      '2A': { title: '节点二 细节处理', text: '文章方向确定后，你使用AI分类整理采访或观察材料，并在核对来源后筛选细节、完成人物段落。' },
      '2B': { title: '节点二 细节处理', text: '文章方向确定后，你对照录音与采访笔记组织人物细节，再依据原始记录核对并修正文稿。' },
      '3A': { title: '节点三 外界热议与结尾', text: '在面对外界热议与编辑催促的多重压力下，你参考AI归纳的主题或收尾方向，结合已核实的现场材料完成结尾。' },
      '3B': { title: '节点三 外界热议与结尾', text: '在面对外界热议与编辑催促的多重压力下，你从现场材料中确定文章落点，并围绕选定的核心画面完成结尾。' },
      '4A': { title: '节点四 后期检查与修改', text: '后期修改阶段，你比较AI的改写建议与原句，确定最终保留的文字。' },
      '4B': { title: '节点四 后期检查与修改', text: '后期修改阶段，你在文档中通读并自行修改，听取朋友的阅读感受后，再确认最终稿。' }
    },
    core: {
      '1A-2A-3A': '从搭建大纲、整理材料到收住结尾，你几次借助AI把散乱的工作变得清楚，再由自己完成筛选、核对和修改。这样的选择可能说明，你更在意先找到一个能够继续推进的方向，不让写作长时间停留在空白和混乱之中。',
      '1A-2A-3B': '前两个阶段，你借助AI搭建结构、整理材料；到了结尾，你又把注意力转回具体的声音、动作和采访来源。这样的变化可能说明，你对不同写作阶段有着不同的需要：前期希望先梳理出一条清晰的路线，收尾时则更重视结尾中的人物与细节能否从收集的一手材料中找到依据。',
      '1B-2B-3A': '前两个阶段，你先通过采访笔记和原始记录建立文章的方向与人物细节，直到文章需要收尾时，才让AI提供几种可以比较的思路。这样的选择可能说明，你更愿意在已经掌握内容之后使用AI，让它帮助扩展可能性，而不是过早影响文章的基本方向。',
      '1B-2B-3B': '从文章的切入点，到人物细节和最后的落点，你一直沿着录音、笔记与现场观察向前写。你可能更在意文字和亲历材料之间的连接，也愿意为整理、核对与修改留出更多时间。',
      'MIX-3A': '你没有始终站在AI或人工写作的某一边，而是根据眼前的任务安排不同的处理方式：有些环节借助结构和归纳，有些环节重新回到现场材料。结尾再次借助AI梳理主题，可能说明你更关注工具能否解决当前问题，而不是是否使用工具本身。',
      'MIX-3B': '前面的写作中，你根据任务需要，在AI辅助与自行整理之间调整了处理方式。到了结尾，你先从现场记录中选出希望留下的画面，再让AI检查段落之间的衔接。这样的选择可能说明，当任务涉及文章的核心落点时，你更倾向先确定具体内容，再使用工具完成局部整理。'
    },
    coreRoute: {
      '1A-2A-3A': '1A-2A-3A',
      '1A-2A-3B': '1A-2A-3B',
      '1B-2B-3A': '1B-2B-3A',
      '1B-2B-3B': '1B-2B-3B',
      '1A-2B-3A': 'MIX-3A',
      '1B-2A-3A': 'MIX-3A',
      '1A-2B-3B': 'MIX-3B',
      '1B-2A-3B': 'MIX-3B'
    },
    review: {
      A: '稿件完成后，你参考AI给出的改写建议，对照原句判断哪里值得调整。',
      B: '稿件完成后，你选择从头慢慢读一遍，也参考了身边人的阅读感受。你似乎更习惯让问题在完整阅读、自行修改和朋友的阅读反馈中逐渐显现，即使这意味着需要多花一些时间。'
    },
    tips: {
      idea: {
        '1B-3A': '你这次从现场材料中自行寻找了文章方向。如果以后面对多个切入点难以取舍，也可以请AI给出几种可能的结构，看看每一种会突出哪些内容。不一定要直接采用它写出的大纲，也可以把这些内容摆在一起，作为比较不同方向的参照。',
        '1A-3B': '你这次从一个具体的现场画面中完成了结尾。如果以后也在几个落点之间犹豫，可以请AI把不同的收束方式展开，看看哪一种更靠近人物，哪一种更适合回到文章主题。最后留下哪个画面，仍然可以从你收集的一手材料中慢慢确定。',
        '1B-3B': '这一次，你从现场材料中找到了文章的出发点，也从具体画面中完成了结尾。以后遇到迟迟无法确定的方向时，可以先请AI提供几种可能，再看看每一种会把文章带向哪里。它不一定要替你写完，也可以只是帮你把尚未看清的选择摆到面前。'
      },
      organize: {
        '2B-4A': '你这次重新听取录音、翻阅笔记，从一手材料中整理出人物的声音和动作。以后材料很多、寻找起来有些费力时，也可以请AI先按照人物、时间或场景整理出一份索引。这样可以少花一些时间寻找，把更多注意力留给真正需要写进文章的细节。',
        '2A-4B': '你这次通过完整通读，并结合他人的阅读反馈完成了最后检查。以后遇到篇幅较长或时间较紧的稿件，也可以先请AI圈出可能重复、指代不清或需要核实的地方，再带着这些提醒回到原文。它未必知道正确答案，但可以提醒你哪里值得再多看一眼。',
        '2B-4B': '这一次，从整理材料到最后检查，你都选择亲自回到一手材料中寻找问题。以后面对大量记录或较长的稿件，也可以请AI先建立索引、圈出重复内容，并列出需要核对的位置。这样，你仍然能够依据一手材料逐项完成确认，同时减少反复翻找和整理线索所花费的时间。'
      }
    },
    rules: {
      maxTips: 3,
      maxTipsPerCategory: 1,
      hideTipsForAllA: false,
      adviceMatching: 'text-life-advice-v1',
      noAiUsageCount: true,
      noDependencyScore: true,
      noWriterType: true,
      psychologicalLanguage: '只使用“可能、似乎”等可能性表达，不把单次选择等同于性格或AI依赖程度。'
    }
  }
};

// 与已确认的执行清单同步；时间状态不依赖旧 backgrounds/visualState 文案。
STORY_CONTENT.sceneTiming = {
  // 与五时段验收页一致：每个相邻光线状态使用同一过渡时长。
  segmentDurationMs: 2600,
  crossDayDurationMs: 1500,
  nightHoldMs: 1200,
  entries: {
    1: { day: 1, time: 'morning' },
    2: { day: 2, time: 'morning' },
    3: { day: 4, time: 'noon' },
    4: { day: 5, time: 'morning' }
  },
  results: {
    '1A': { endTime: 'noon', holdNight: false },
    '1B': { endTime: 'evening', holdNight: false },
    '2A': { endTime: 'afternoon', holdNight: false },
    '2B': { endTime: 'night', holdNight: true },
    '3A': { endTime: 'evening', holdNight: false },
    '3B': { endTime: 'night', holdNight: true },
    '4A': { endTime: 'afternoon', holdNight: false, priorBThreshold: 2, delayedEndTime: 'evening' },
    '4B': { endTime: 'night', holdNight: false }
  }
};
for (const result of Object.values(STORY_CONTENT.resultStates)) {
  const opening = STORY_CONTENT.sceneTiming.entries[result.node];
  result.timeState = {
    day: opening.day,
    startTime: opening.time,
    transitionMode: 'gradual',
    ...STORY_CONTENT.sceneTiming.results[`${result.node}${result.choice}`]
  };
}

globalThis.STORY_CONTENT = STORY_CONTENT;

;
// perception-journey.js
/* Shared runtime. Distributed verbatim to each independent story's web root. */
(() => {
 'use strict';
 const modes=['neutral','lively','entrained','mechanical','recovering'];
 const profile={neutral:[1,1,.45],lively:[1,1,.45],entrained:[.8,.8,.3],mechanical:[.42,.5,.12],recovering:[1,1,.45]};
 const clone=x=>JSON.parse(JSON.stringify(x));
 function records(j){return [0,1].map(i=>{const r=j?.records?.[i];return r&&['self','recommended','continue'].includes(r.method)&&[0,1].includes(r.variant)?r:null;});}
 function mode(j){if(j?.appearance&&modes.includes(j.appearance.mode))return j.appearance.mode;return records(j).reduce((m,r)=>!r||r.method==='continue'?m:r.method==='self'?(['entrained','mechanical'].includes(m)?'recovering':'lively'):['entrained','mechanical'].includes(m)?'mechanical':'entrained','neutral');}
 function normalize(raw){const j={version:1,records:records(raw),revision:Number.isSafeInteger(raw?.revision)?raw.revision:0,motion:null,pending:null};const m=raw?.motion;if(m&&m.revision===j.revision&&modes.includes(m.target)&&Number.isFinite(m.elapsed)&&m.elapsed>=0&&Array.isArray(m.from)&&m.from.length===3&&m.from.every(Number.isFinite))j.motion={...m,elapsed:Math.min(12000,m.elapsed),from:m.from.map(x=>Math.max(0,Math.min(1,x)))};if(raw?.appearance&&modes.includes(raw.appearance.mode)&&Array.isArray(raw.appearance.values)&&raw.appearance.values.length===3&&raw.appearance.values.every(v=>Number.isFinite(v)&&v>=0&&v<=1))j.appearance=clone(raw.appearance);if([0,1].includes(raw?.pending))j.pending=raw.pending;return j;}
 function visual(j){const target=mode(j),values=j?.appearance?.values||profile[target],m=j?.motion;if(!m||m.revision!==j.revision||m.target!==target)return{values,pose:target==='recovering'?'lively':target,done:true};const duration=target==='recovering'?12000:2400,p=Math.min(1,m.elapsed/duration),t=target==='recovering'?Math.max(0,Math.min(1,(p-.25)/.58)):p,e=t*t*(3-2*t);return{values:values.map((v,i)=>m.from[i]+(v-m.from[i])*e),pose:p>=1?(target==='recovering'?'lively':target):target==='recovering'?(p<.3?m.fromMode:'lively'):target,done:p>=1};}
 function setAppearance(j,target,values){if(!modes.includes(target)||!Array.isArray(values)||values.length!==3||!values.every(v=>Number.isFinite(v)&&v>=0&&v<=1))throw new Error('Invalid character appearance');if(j.appearance?.mode===target&&j.appearance.values.every((v,i)=>v===values[i]))return false;const before=visual(j);j.appearance={mode:target,values:[...values]};j.revision=(j.revision||0)+1;j.motion={revision:j.revision,target,from:[...before.values],fromMode:before.pose,elapsed:matchMedia('(prefers-reduced-motion:reduce)').matches?12000:0};return true;}
 function commit(j,index,r){const before=visual(j),old=records(j)[index];j.pending=null;if(old&&old.method===r.method&&old.variant===r.variant)return false;j.records=records(j);j.records[index]=clone(r);j.revision=(j.revision||0)+1;const target=mode(j);j.motion={revision:j.revision,target,from:[...before.values],fromMode:before.pose,elapsed:matchMedia('(prefers-reduced-motion:reduce)').matches?12000:0};return true;}
 const lightPoints=[[366,437,16],[190,455,14],[294,467,16],[227,497,15],[347,513,16],[161,523,13],[279,550,17],[237,592,15],[342,605,16],[159,604,12],[405,635,18],[198,641,15],[271,662,15],[134,679,12],[368,695,18],[199,711,14],[300,715,17]];
 function createRoot(base){const root=document.createElement('aside');root.className='v-mascot';root.setAttribute('role','img');root.setAttribute('aria-label','陪伴这次创作的吉祥物');const layer=(name,c)=>`<img class="vm-part ${c}" src="${base}/mascot-${name}.png" alt="">`;root.innerHTML=`<div class="vm-breath">${layer('body-base','vm-body')}${layer('ear-left','vm-ear vm-ear-left')}${layer('ear-right','vm-ear vm-ear-right')}${layer('ear-joints','vm-joints')}<div class="vm-gaze"></div>${layer('mouth-neutral','vm-mouth')}<div class="vm-lights">${lightPoints.map(([x,y,r],i)=>`<i style="left:${x/543*100}%;top:${y/837*100}%;width:${r*2/543*100}%;--pc-duration:${3.4+i%5}s;--pc-delay:${-i*.4}s"></i>`).join('')}</div></div>`;return root;}
 const tracked=new Map();let last=performance.now(),lastSave=0;
 function decorate(root,j,save,paused=()=>false){if(!root||!j)return;if(!root.classList.contains('perception-character')){
   root.classList.add('perception-character');
   const aliases={'.mascot-breath-layer':'vm-breath','.mascot-body':'vm-body','.mascot-ear-left':'vm-ear vm-ear-left','.mascot-ear-right':'vm-ear vm-ear-right','.mascot-ear-joints':'vm-joints','.mascot-gaze-layer':'vm-gaze','.mascot-mouth':'vm-mouth','.mascot-lights':'vm-lights'};
   for(const [sel,cls]of Object.entries(aliases))root.querySelector(sel)?.classList.add(...cls.split(' '));
   const breath=root.querySelector('.vm-breath');if(!breath)return;const posture=document.createElement('div'),pigment=document.createElement('div');posture.className='pc-posture';pigment.className='pc-pigment';root.append(posture);posture.append(breath);breath.prepend(pigment);for(const n of [...breath.children])if(n.matches('.vm-body,.vm-ear,.vm-joints'))pigment.append(n);
   const gaze=root.querySelector('.vm-gaze');gaze.innerHTML='<svg class="vm-part vm-eyes" viewBox="0 0 543 837" aria-hidden="true"><ellipse cx="197" cy="361" rx="10" ry="13" fill="#6985c4"/><ellipse cx="333" cy="361" rx="10" ry="13" fill="#6985c4"/><g class="pc-eye-highlight" fill="#e9f1ff"><ellipse cx="194" cy="357" rx="2.5" ry="3"/><ellipse cx="330" cy="357" rx="2.5" ry="3"/></g></svg>';
   root.querySelectorAll('.vm-lights i').forEach((n,i)=>{n.style.setProperty('--pc-duration',`${3.4+i%5}s`);n.style.setProperty('--pc-delay',`${-i*.4}s`);});
  }tracked.set(root,{j,save,paused});paint(root,j);}
 function paint(root,j){const v=visual(j);root.dataset.trait=mode(j);root.dataset.pose=v.pose;root.style.setProperty('--pc-saturation',v.values[0]);root.style.setProperty('--pc-lights',v.values[1]);root.style.setProperty('--pc-highlight',v.values[2]);const fresh=(v.values[0]-.42)/.58;root.style.setProperty('--pc-flex',Math.max(.12,Math.min(1,fresh)));}
 function tick(now){const delta=Math.min(100,now-last);last=now;const sessions=new Map();for(const [root,t]of tracked){if(!root.isConnected){tracked.delete(root);continue;}if(!sessions.has(t.j))sessions.set(t.j,{...t,active:false});const entry=sessions.get(t.j);if(!document.hidden&&!root.hidden&&!root.closest('[hidden]')&&!t.paused())entry.active=true;root.dataset.motionPaused=String(!entry.active);}
  for(const [j,t]of sessions)if(t.active&&j.motion&&!visual(j).done){j.motion.elapsed+=delta;if(now-lastSave>1000||visual(j).done)t.save?.();}
  if(now-lastSave>1000)lastSave=now;for(const [root,t]of tracked)paint(root,t.j);requestAnimationFrame(tick);
 }
 requestAnimationFrame(tick);
 function element(tag,cls,text){const n=document.createElement(tag);if(cls)n.className=cls;if(text!=null)n.textContent=text;return n;}
 function image(v){if(!v.image)return null;if(Array.isArray(v.crop)){const ns='http://www.w3.org/2000/svg',svg=document.createElementNS(ns,'svg');svg.setAttribute('viewBox',v.crop.join(' '));svg.setAttribute('role','img');svg.setAttribute('aria-label',v.title);for(const href of [v.image,v.clues].filter(Boolean)){const n=document.createElementNS(ns,'image');n.setAttribute('href',href);n.setAttribute('width',1672);n.setAttribute('height',940);svg.append(n);}return svg;}const n=element('img');n.src=v.image;n.alt=v.title;return n;}
 let review=null,reviewHost=null,closeReview=()=>{};
 function mountReview(target){if(!review||!target)return;if(reviewHost!==target){reviewHost?.classList.remove('pr-host');reviewHost=target;target.classList.add('pr-host');target.append(review);}}
 function isOpen(){return !!review;}
 function open(config){
  if(review||!config.host?.isConnected)return;
  const {journey:j,index,variants,save,onCommit,onDone}=config,prior=records(j)[index],current=prior?.variant??config.current??0;
  let selected=null,recommended=false;j.pending=index;save?.();const opener=document.activeElement;
  review=element('section','perception-review pr-embedded pr-editorial');review.setAttribute('role','region');review.setAttribute('aria-labelledby','pr-title');review.setAttribute('open','');review.dataset.mode='current';review.dataset.layout=config.layout||'text';
  const d=review;mountReview(config.host);if(config.controls)config.controls.inert=true;document.body.classList.add('perception-review-active');
  function button(text,fn,cls='pr-link'){const b=element('button',cls,text);b.type='button';b.onclick=fn;return b;}
  function close(){if(review!==d)return;document.removeEventListener('keydown',escapeReview,true);reviewHost?.classList.remove('pr-host');reviewHost=null;review=null;closeReview=()=>{};d.remove();if(config.controls?.isConnected)config.controls.inert=false;config.onClose?.();document.body.classList.remove('perception-review-active');j.pending=null;save?.();if(opener?.isConnected)opener.focus({preventScroll:true});}
  function escapeReview(event){if(event.key==='Escape'){event.preventDefault();event.stopImmediatePropagation();close();}}
  closeReview=close;
  function submit(method,variant){const r={method,variant,previous:prior?.previous??current,title:variants[variant].title,source:variants[variant].source||'',snapshot:clone(variants[variant]),compared:method==='self',recommendationViewed:recommended};commit(j,index,r);onCommit?.(r);j.pending=null;save?.();close();onDone?.();}
  function paragraph(text){const p=element('p');let n=0;String(text).split(/(手机屏幕|水瓶|店员|外卖员|局部磨痕)/g).forEach(t=>{if(/^(手机屏幕|水瓶|店员|外卖员|局部磨痕)$/.test(t)&&n++<2)p.append(element('mark','',t));else p.append(document.createTextNode(t));});return p;}
  function blocks(v){return v.blocks?.length?v.blocks:[v.text||v.line||''];}
  const head=element('header','pr-head');head.append(element('small','',config.kicker||'版本确认'),button(config.returnLabel||'返回文稿',close));
  const paper=element('article','pr-paper'),paperHead=element('header','pr-paper-head');paperHead.append(element('strong','',config.projectTitle||'本次作品'),element('h2','',config.title));paperHead.querySelector('h2').id='pr-title';paper.append(paperHead);
  const instruction=element('p','pr-instruction');instruction.setAttribute('aria-live','polite');
  const workspace=element('div','pr-workspace');paper.append(instruction,workspace);d.append(head,paper);
  function guide(mode){instruction.textContent=mode==='compare'?'点击一版选中，再点击“确认选中的版本”。':mode==='recommend'?'先看看推荐理由，再决定是否采用；也可以返回比较两版。':config.layout==='shots'?'确认这一镜的取景：可以沿用当前版，也可以比较两版，或查看AI推荐。':config.layout==='quotes'?'确认这一镜搭配的讲述：可以沿用当前版，也可以比较两版，或查看AI推荐。':'确认句段的呈现顺序：可以沿用当前版，也可以比较两版，或查看AI推荐。';}
  function sourceNotes(v,{reason=false,comparison=false}={}){
   const aside=element('aside','pr-notes');aside.setAttribute('aria-label','来源批注与本次比较说明');
   if(comparison){const details=element('details','pr-evidence'),summary=element('summary','',config.note||'查看两版使用的材料');details.append(summary);if(config.layout==='shots')details.append(paragraph(v.line||v.text||''));for(const line of [...new Set(variants.flatMap(x=>[x.source,x.limit]).filter(Boolean))])details.append(element('p','',line));aside.append(details);return aside;}
   if(reason){aside.append(element('h3','','推荐理由'),element('p','',config.reason));}
   if(config.layout==='shots'){aside.append(element('h3','','对应讲述'),element('small','',v.speaker||''),paragraph(v.line||v.text||''));}
   else {aside.append(element('h3','','来源批注'));for(const n of config.notes||[{label:v.speaker||'本轮材料',text:comparison&&config.layout==='quotes'?'两段均为此前取得的讲述':v.source||''}]){const row=element('section','pr-source-note');row.append(element('strong','',n.label),element('p','',n.text));aside.append(row);}}
   if(config.note)aside.append(element('p','pr-scope',config.note));
   const details=element('details','pr-evidence'),summary=element('summary','','查看材料说明');details.append(summary);for(const line of [...new Set((comparison?variants:[v]).flatMap(x=>[x.source,x.limit]).filter(Boolean))])details.append(element('p','',line));aside.append(details);return aside;
  }
  function content(v,{recommendation=false}={}){
   const box=element('section','pr-current');box.append(element('small','pr-version',recommendation?'AI推荐 · '+v.title:v.title));
   const pic=image(v);if(pic)box.append(pic);
   if(config.layout==='shots')box.append(paragraph(v.caption||v.picture||''));else blocks(v).forEach(t=>box.append(paragraph(t)));
   if(v.blocks&&v.text!==v.blocks.join('')){const extra=element('details','pr-evidence');extra.append(element('summary','','查看完整节选'),paragraph(v.text));box.append(extra);}
   return box;
  }
  function currentView(){d.dataset.mode='current';guide('current');actions.querySelector('.pr-submit')?.remove();workspace.replaceChildren(content(variants[current]),sourceNotes(variants[current]));}
  function showCompare(){selected=null;d.dataset.mode='compare';guide('compare');const wrap=element('section','pr-compare'),confirm=button('确认选中的版本',()=>submit('self',selected),'pr-submit');confirm.disabled=true;
   variants.forEach((v,i)=>{const b=button('',()=>{selected=i;wrap.querySelectorAll('[data-pr-variant]').forEach(n=>n.setAttribute('aria-pressed',String(Number(n.dataset.prVariant)===i)));confirm.disabled=false;},'pr-variant');b.dataset.prVariant=i;b.setAttribute('aria-pressed','false');b.append(element('small','pr-version',v.title+(i===current?' · 当前':'')));if(config.layout==='shots'){const pic=image(v);if(pic)b.append(pic);b.append(paragraph(v.caption||v.picture||''));}else blocks(v).forEach(t=>b.append(paragraph(t)));wrap.append(b);});actions.querySelector('.pr-submit')?.remove();actions.append(confirm);
   if(config.layout==='quotes'){const layout=element('div','pr-quote-layout'),figure=element('figure','pr-shared-image'),pic=image(variants[current]);if(pic)figure.append(pic);figure.append(element('figcaption','','同一个空瓶'));layout.append(figure,wrap);workspace.replaceChildren(layout,sourceNotes(variants[current],{comparison:true}));}
   else workspace.replaceChildren(wrap,sourceNotes(variants[current],{comparison:true}));
  }
  function showRecommendation(){recommended=true;d.dataset.mode='recommend';guide('recommend');actions.querySelector('.pr-submit')?.remove();const area=element('section','pr-recommend');area.append(content(variants[config.recommend],{recommendation:true}));actions.append(button('按这份推荐继续',()=>submit('recommended',config.recommend),'pr-submit'));workspace.replaceChildren(area,sourceNotes(variants[config.recommend],{reason:true}));}
  const actions=element('nav','pr-actions');actions.setAttribute('aria-label','本次版本处理');actions.append(button('沿用当前方案继续',()=>{if(prior){j.pending=null;save?.();close();onDone?.();}else submit('continue',current);}),button('比较两版',showCompare),button('查看推荐',showRecommendation));d.append(actions);currentView();document.addEventListener('keydown',escapeReview,true);d.querySelector('button')?.focus({preventScroll:true});
 }
 function describe(j){return records(j).map((r,i)=>r?(i?'发送前确认：':'前期确认：')+(r.method==='continue'?'沿用当前方案继续，未新增判断方式。':(r.method==='self'?'比较后确认：':'按推荐继续：')+r.title+'。'):'').filter(Boolean);}
 window.PerceptionJourney={normalize,mode,visual,setAppearance,commit,records,createRoot,decorate,open,describe,mountReview,isOpen,closeReview:()=>closeReview()};
})();

;
// mascot-system.js
const MASCOT_SYSTEM = (() => {
  const ASSET_ROOT = 'assets/images/mascot/current';
  const CONFIG = {
    gaze: {
      companion: { maxX: 2, maxY: 1.5, responseMs: 220 },
      responsive: { maxX: 2, maxY: 1.5, responseMs: 190 },
      wavering: { maxX: 0.75, maxY: 0.55, responseMs: 420 },
      returnDelayMs: 360,
      targets: {
        front: [0, 0], computer: [-1.7, -0.7], notebook: [-1.3, -0.15],
        polaroid: [-1.8, -1], recording: [-1.45, -0.35], message: [-1.8, -0.55]
      }
    },
    lightPoints: [
      [366, 437, 16, 3.4, 0], [190, 455, 14, 5.1, -1.3], [294, 467, 16, 6.8, -2.6],
      [227, 497, 15, 4.4, -0.2], [347, 513, 16, 6.1, -1.5], [161, 523, 13, 3.7, -2.8],
      [279, 550, 17, 5.4, -0.4], [237, 592, 15, 7.1, -1.7], [342, 605, 16, 4.7, -3],
      [159, 604, 12, 6.4, -0.6], [405, 635, 18, 4, -1.9], [198, 641, 15, 5.7, -3.2],
      [271, 662, 15, 7.4, -0.8], [134, 679, 12, 5, -2.1], [368, 695, 18, 6.7, -3.4],
      [199, 711, 14, 4.3, -1], [300, 715, 17, 6, -2.3]
    ]
  };

  const preset = (mascotState, expression, gazeTarget = 'front', stateIntensity = 'normal') => ({
    mascotState, expression, gazeTarget, stateIntensity, endingModifier: 'none'
  });
  const companion = (target = 'front') => preset('companion', 'neutral', target);
  const responsive = (target = 'front') => preset('responsive', 'focused', target);
  const wavering = (target = 'front', intensity = 'normal') => preset('wavering', 'unsteady', target, intensity);

  const ENTRY_PRESETS = {
    'NODE-1': companion(),
    'NODE-2A': wavering('computer', 'soft'),
    'NODE-2B': responsive('notebook'),
    'NODE-3P1': wavering('message'),
    'NODE-3P2': companion(),
    'NODE-3P3': wavering('message', 'soft'),
    'NODE-4': companion()
  };

  const RESULT_PRESETS = {
    'R-N1A': [responsive('computer'), responsive('computer'), responsive(), companion()],
    'R-N1B': [responsive('notebook'), responsive('notebook'), responsive('notebook'), responsive('notebook')],
    'R-1A2A': [responsive('recording'), responsive('recording'), responsive(), responsive()],
    'R-1A2B': [responsive('recording'), responsive('recording'), responsive(), responsive()],
    'R-1B2A': [responsive('computer'), responsive('notebook'), responsive(), companion()],
    'R-1B2B': [responsive('notebook'), responsive('notebook'), responsive(), responsive()],
    'R-N3P1A': [responsive('recording'), responsive('notebook'), responsive(), companion()],
    'R-N3P1B': [responsive('recording'), responsive('recording'), responsive(), companion()],
    'R-N3P2A': [companion('computer'), responsive('notebook'), responsive(), companion()],
    'R-N3P2B': [responsive('notebook'), responsive('notebook'), responsive(), companion()],
    'R-N3P3A': [wavering('computer', 'soft'), responsive('notebook'), responsive(), companion()],
    'R-N3P3B': [responsive('notebook'), responsive('notebook'), responsive(), companion()],
    'R-N4A': [responsive('computer'), responsive('recording'), responsive(), companion()],
    'R-N4B': [responsive('notebook'), responsive('recording'), responsive(), companion()]
  };

  let controller = null;
  let endingPlayback = null;

  function resolve(context) {
    if (context.mascotOverride) {
      return { ...context.mascotOverride, paused: Boolean(context.paused) };
    }
    // Persistent appearance now follows actual review records, never the A/B path.
    let resolved;
    if (context.storyStep === 'result' && RESULT_PRESETS[context.currentResult]) {
      resolved = RESULT_PRESETS[context.currentResult][context.resultPage] || companion();
    } else if (context.storyStep === 'send' || context.storyStep === 'final') {
      resolved = companion();

    } else {
      resolved = ENTRY_PRESETS[context.currentEntry] || companion();
    }

    if (context.activeObject) {
      const target = context.activeObject === 'polaroid' ? 'polaroid' : context.activeObject;
      resolved = { ...resolved, gazeTarget: target };
    }
    return { ...resolved, paused: Boolean(context.paused) };
  }

  function renderLightPoints(ending = false) {
    return CONFIG.lightPoints.map(([x, y, radius, duration, delay], index) => {
      const xPercent = (x / 543 * 100).toFixed(3);
      const yPercent = (y / 837 * 100).toFixed(3);
      const sizePercent = (radius * 2 / 543 * 100).toFixed(3);
      const point = `<i class="mascot-light-point light-group-${index % 4}" style="--light-x:${xPercent}%;--light-y:${yPercent}%;--light-size:${sizePercent}%;--light-duration:${duration}s;--light-delay:${delay}s"></i>`;
      return ending ? `<span class="mascot-light-envelope ${[6, 8, 12].includes(index) ? 'is-retained' : 'is-fading'}">${point}</span>` : point;
    }).join('');
  }

  function render(context) {
    const status = resolve(context);
    const ending = status.endingModifier === 'endingA';
    const body = `<img class="mascot-part mascot-body" src="${ASSET_ROOT}/mascot-body-base.png" alt="">`;
    const leftEar = `<img class="mascot-part mascot-ear mascot-ear-left" src="${ASSET_ROOT}/mascot-ear-left.png" alt="">`;
    const rightEar = `<img class="mascot-part mascot-ear mascot-ear-right" src="${ASSET_ROOT}/mascot-ear-right.png" alt="">`;
    const joints = `<img class="mascot-part mascot-ear-joints" src="${ASSET_ROOT}/mascot-ear-joints.png" alt="">`;
    const pigment = ending
      ? `<div class="mascot-pigment">${body}<div class="mascot-ear-rest mascot-rest-left">${leftEar}</div><div class="mascot-ear-rest mascot-rest-right">${rightEar}</div>${joints}</div>`
      : body + leftEar + rightEar + joints;
    const eyes = ending
      ? '<svg class="mascot-part mascot-eyes" viewBox="0 0 543 837"><ellipse cx="197" cy="361" rx="10" ry="13" fill="#6378ba"/><ellipse cx="333" cy="361" rx="10" ry="13" fill="#6378ba"/></svg>'
      : `<img class="mascot-part mascot-eyes" src="${ASSET_ROOT}/mascot-eyes-open.png" alt=""><img class="mascot-part mascot-eyes-highlight" src="${ASSET_ROOT}/mascot-eyes-open.png" alt="">`;
    const mouth = ending
      ? '<svg class="mascot-part mascot-mouth" viewBox="0 0 543 837" aria-hidden="true"><path d="M257 379 Q265 382 273 379" fill="none" stroke="#697db8" stroke-width="4" stroke-linecap="round"/></svg>'
      : `<img class="mascot-part mascot-mouth" src="${ASSET_ROOT}/mascot-mouth-neutral.png" alt="">`;
    const classes = [
      'mascot-companion', `mascot--${status.mascotState}`, `expression--${status.expression}`,
      `intensity--${status.stateIntensity}`, status.endingModifier === 'endingA' ? 'mascot--ending-a' : '',
      status.paused ? 'is-motion-paused' : ''
    ].filter(Boolean).join(' ');
    return `<aside class="${classes}" data-mascot-root data-mascot-state="${status.mascotState}" data-expression="${status.expression}" data-gaze-target="${status.gazeTarget}" data-ending-modifier="${status.endingModifier}" data-paused="${status.paused}" role="img" aria-label="安静陪伴在场的感知化身">
      <div class="mascot-breath-layer">
        ${pigment}
        <div class="mascot-gaze-layer" aria-hidden="true">
          ${eyes}
        </div>
        ${mouth}
        <div class="mascot-lights" aria-hidden="true">${renderLightPoints(ending)}</div>
      </div>
    </aside>`;
  }

  function unmount() {
    if (!controller) return;
    controller.destroy();
    controller = null;
  }

  function mount(context) {
    unmount();
    const root = document.querySelector('[data-mascot-root]');
    if (!root) return;
    const stage = root.closest('.scene-window') || root.closest('.final-view') || root.parentElement;
    const gaze = root.querySelector('.mascot-gaze-layer');
    const status = resolve(context);
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const rule = CONFIG.gaze[status.mascotState] || CONFIG.gaze.companion;
    const fixedTarget = CONFIG.gaze.targets[status.gazeTarget] || CONFIG.gaze.targets.front;
    const narrativeLocked = status.gazeTarget !== 'front' || status.endingModifier === 'endingA';
    const motionScale = reducedMotion ? 0.35 : 1;
    let targetX = fixedTarget[0] * motionScale;
    let targetY = fixedTarget[1] * motionScale;
    let currentX = 0;
    let currentY = 0;
    let frameId = 0;
    let returnTimer = 0;
    let lastTime = performance.now();

    function moveTarget(event) {
      if (status.paused || narrativeLocked || event.target.closest('button')) return;
      window.clearTimeout(returnTimer);
      const rect = root.getBoundingClientRect();
      const nx = Math.max(-1, Math.min(1, (event.clientX - (rect.left + rect.width / 2)) / Math.max(rect.width / 2, 1)));
      const ny = Math.max(-1, Math.min(1, (event.clientY - (rect.top + rect.height * 0.44)) / Math.max(rect.height / 2, 1)));
      targetX = nx * rule.maxX * motionScale;
      targetY = ny * rule.maxY * motionScale;
    }

    function returnToFront() {
      if (narrativeLocked) return;
      window.clearTimeout(returnTimer);
      returnTimer = window.setTimeout(() => { targetX = 0; targetY = 0; }, CONFIG.gaze.returnDelayMs);
    }

    function animate(now) {
      const delta = Math.min(48, now - lastTime);
      lastTime = now;
      if (!status.paused) {
        const response = rule.responseMs * (reducedMotion ? 1.8 : 1);
        const ease = 1 - Math.exp(-delta / response);
        currentX += (targetX - currentX) * ease;
        currentY += (targetY - currentY) * ease;
        gaze.style.setProperty('--gaze-x', `${currentX.toFixed(3)}px`);
        gaze.style.setProperty('--gaze-y', `${currentY.toFixed(3)}px`);
      }
      frameId = window.requestAnimationFrame(animate);
    }

    stage.addEventListener('pointermove', moveTarget);
    stage.addEventListener('pointerleave', returnToFront);
    frameId = window.requestAnimationFrame(animate);

    if (status.endingModifier === 'endingA') {
      root.classList.add('is-ending-active');
      if (context.storyStep !== 'send') root.classList.add('is-ending-settled');
      // Restore animation time after the page re-renders (including blind pause).
      // The analysis page holds the completed colour change and continues idle motion.
      const counts = new Map();
      for (const animation of root.getAnimations({ subtree: true })) {
        const name = animation.animationName;
        const index = counts.get(name) || 0;
        counts.set(name, index + 1);
        const time = endingPlayback?.get(`${name}:${index}`);
        if (time != null) animation.currentTime = time;
      }
    } else {
      endingPlayback = null;
    }

    controller = {
      destroy() {
        if (status.endingModifier === 'endingA') {
          const counts = new Map();
          endingPlayback = new Map();
          for (const animation of root.getAnimations({ subtree: true })) {
            const name = animation.animationName;
            const index = counts.get(name) || 0;
            counts.set(name, index + 1);
            endingPlayback.set(`${name}:${index}`, animation.currentTime);
          }
        }
        stage.removeEventListener('pointermove', moveTarget);
        stage.removeEventListener('pointerleave', returnToFront);
        window.clearTimeout(returnTimer);
        window.cancelAnimationFrame(frameId);
      }
    };
  }

  return { CONFIG, resolve, render, mount, unmount };
})();

;
// node-four.js
function nodeFourDraftOrder() { return state.draftDecisions?.structure?.value === 'clerk' ? 0 : 1; }
function nodeFourOrder() { return state.nodeFourDecisions[2] === 'accepted' ? 1 - nodeFourDraftOrder() : nodeFourDraftOrder(); }
function nodeFourOrderLabel(order) { return order === 0 ? '店员交班 → 外卖员查看电量' : '外卖员查看电量 → 店员交班'; }
// 前三次选择确定结尾初稿；节点四保留独立的版本与朋友反馈决定。
// 最终文稿、回执和回顾共同读取实际采用的版本，不覆盖此前的选择记录。
const STORY_ENDINGS = {
  '1A-2A-3A': { theme: '未打开的水瓶', parts: ['自动门合上以后，代驾司机仍在门口等待接单。', '手机屏幕亮起，又很快暗下去。', '水瓶一直握在手里，瓶盖始终没有打开。'], order: [0, 1, 2] },
  '1A-2A-3B': { theme: '回到能够确认的司机与动作', parts: ['代驾司机在便利店门口等待接单。', '手机屏幕亮起，又很快暗下去。', '他手里的水瓶始终没有打开。'], order: [0, 2, 1] },
  '1A-2B-3A': { theme: '城市夜间的临时连接', parts: ['代驾司机在便利店自动门旁短暂停留。', '手机屏幕亮起，又很快暗下去。', '水瓶一直握在手里，瓶盖没有打开。'], order: [0, 1, 2] },
  '1A-2B-3B': { theme: '停在一个具体的人身上', parts: ['自动门合上以后，司机仍蹲在门口台阶上。', '手机屏幕亮起，又很快暗下去。', '他手里的水瓶没有打开。'], order: [0, 1, 2] },
  '1B-2A-3A': { theme: '短暂连接', parts: ['凌晨三点，便利店的自动门一次次打开又合上。', '手机屏幕亮起，又很快暗下去。', '司机握着未打开的水瓶。'], order: [0, 2, 1] },
  '1B-2A-3B': { theme: '门外看手机的司机', parts: ['自动门合上以后，司机仍在门外。', '他看着手机屏幕；屏幕亮起，又很快暗下去。', '手里的水瓶依旧没有打开。'], order: [0, 1, 2] },
  '1B-2B-3A': { theme: '水瓶与夜班结束前的安静', parts: ['便利店的自动门合上了。', '手机屏幕暗了下去。', '司机握着没有打开的水瓶，冰柜仍在低鸣。'], order: [0, 2, 1] },
  '1B-2B-3B': { theme: '自动门合上之后的短暂安静', parts: ['自动门合上以后，司机仍在门口等待接单。', '手机屏幕暗了下去。', '水瓶没有打开，冰柜的低鸣从身后传来。'], order: [0, 1, 2] }
};
function storyEnding() {
  const key = [1, 2, 3].map(i => `${i}${state.selections[i]}`).join('-');
  const ending = STORY_ENDINGS[key] || STORY_ENDINGS['1A-2A-3A'];
  return { ...ending, text: ending.order.map(i => ending.parts[i]).join('') };
}
function nodeFourChangeSummary() {
  const language = [0, 1].filter(i => state.nodeFourDecisions[i] === 'accepted').length;
  const languageSummary = nodeFourIsAi()
    ? `${language} 处重复表达已合并；1 条无来源的心理判断未采用（来源提示，不计为你的选择）`
    : [0, 1, 2].map(i => `片段${i + 1}：${state.nodeFourDecisions[i] ? `选用版本${state.nodeFourDecisions[i] === 'accepted' ? 2 : 1}` : '尚未选择'}`).join('；');
  const firstFeedback = state.nodeFourFeedback[0] === 'accepted' ? '你采用朋友的句式建议，改用简短版本。' : state.nodeFourFeedback[0] === 'ignored' ? '你忽略朋友的句式建议，保留通读时选定的版本。' : !nodeFourIsAi() && state.nodeFourDecisions[0] === 'accepted' ? '当前句式已符合朋友的建议，无需重复修改。' : '';
  const endingFeedback = !nodeFourIsAi() && state.nodeFourFeedback[1] === 'accepted' ? '你采用朋友的结尾建议，将手机细节移至前段，让结尾停在水瓶上。' : !nodeFourIsAi() && state.nodeFourFeedback[1] === 'ignored' ? '你忽略朋友的结尾建议，保留上一节点选定的结尾。' : '结尾沿用上一节点的版本。';
  return `${languageSummary}；前段顺序：${nodeFourOrder() === 0 ? '店员交班 → 外卖员查看电量' : '外卖员查看电量 → 店员交班'}。${firstFeedback}${endingFeedback}`;
}
function nodeFourEnding() {
  const ending = storyEnding();
  if (nodeFourIsAi() || state.nodeFourFeedback[1] !== 'accepted') return ending;
  const retained = ending.order.map(i => ending.parts[i]).filter(part => !part.includes('手机'));
  const ordered = [...retained.filter(part => !part.includes('水瓶')), ...retained.filter(part => part.includes('水瓶'))];
  return { ...ending, theme: `${ending.theme} · 最后停在水瓶`, text: ordered.join('') };
}
// 右侧版本速览只概括已记录的决定，不推测尚未完成的选择。
function nodeFourFinalChoices() {
  const decisions = state.nodeFourDecisions;
  let language;
  if (nodeFourIsAi()) {
    language = [0, 1].map((index) => {
      const label = index === 0 ? '店员句' : '电量句';
      return !decisions[index] ? `${label}未确认` : decisions[index] === 'accepted' ? `${label}合并重复表达` : `${label}保留原文`;
    }).join('；') + '。';
  } else {
    const clerk = !decisions[0] && state.nodeFourFeedback[0] !== 'accepted' ? '店员句未确认' : nodeFourReviewText(0) === NODE_FOUR_MANUAL_VERSIONS[0][1] ? '店员句采用简短表达' : '店员句保留原句式';
    const rider = !decisions[1] ? '外卖员句未确认' : nodeFourReviewText(1) === NODE_FOUR_MANUAL_VERSIONS[1][1] ? '外卖员句先交代人物' : '外卖员句保留原句式';
    language = `${clerk}；${rider}。`;
  }
  const order = !decisions[2] ? '人物顺序尚未确认。' : nodeFourOrder() === 0 ? '店员交班 → 外卖员查看电量' : '外卖员查看电量 → 店员交班';
  const ending = nodeFourIsAi() ? '保留此前选定的结尾。' : state.nodeFourFeedback[1] === 'accepted' ? '采纳朋友建议，手机细节前移，结尾停在水瓶。' : state.nodeFourFeedback[1] === 'ignored' ? '保留原结尾，未采用朋友的调整建议。' : '结尾调整尚未确认。';
  return [language, order, ending];
}
const NODE_FOUR_MANUAL_VERSIONS = [
  ['交班时，夜班店员压低了声音。', '夜班店员压低声音交班。'],
  ['外卖员进门休息，先看了一眼手机电量。', '进门休息的外卖员先看了一眼手机电量。']
];
function nodeFourReviewText(index) {
  if (nodeFourIsAi()) return state.nodeFourDecisions[index] === 'accepted' ? NODE_FOUR_ISSUES[index].proposed : NODE_FOUR_ISSUES[index].original;
  const selected = index === 0 && state.nodeFourFeedback[0] === 'accepted' ? 1 : state.nodeFourDecisions[index] === 'accepted' ? 1 : 0;
  return NODE_FOUR_MANUAL_VERSIONS[index][selected];
}
const NODE_FOUR_ISSUES = [
  { kind: '语言', title: '合并交班句里的重复表达', original: '夜班店员压低声音，低声交班。', proposed: '夜班店员压低声音交班。', detail: '“压低声音”和“低声”意思重复，可以合并；交班动作保持不变。' },
  { kind: '重复', title: '保留一次查看电量的动作', original: '进门休息的外卖员先看了一眼手机电量，查看剩余电量。', proposed: '进门休息的外卖员先看了一眼手机电量。', detail: '两次表述指向同一个查看电量的动作，可以保留一次。' },
  { kind: '结构', title: '调整前段两个人物的顺序', original: '外卖员查看电量 → 店员交班 → 司机结尾', proposed: '店员交班 → 外卖员查看电量 → 司机结尾', detail: '可以先写店员交班，再写进门的外卖员；也可以维持现有顺序。只调整前段，结尾保留此前版本。' },

  { kind: '来源提示', title: 'AI改写中的心理解释缺少依据', original: '他在台阶上等待下一笔订单。', proposed: '他因孤独而留在台阶上。', detail: '录音只确认他在等待接单，没有确认“孤独”是停留的原因。此处保留原文，提示无需操作。', unsupported: true }
];

function nodeFourIsAi() { return state.selections[4] === 'A'; }
function nodeFourStageReady() {
  if (state.resultPage === 0) return [0, 1, 2].every(i => Boolean(state.nodeFourDecisions[i]));
  if (state.resultPage === 1) return nodeFourIsAi() || ((state.nodeFourDecisions[0] === 'accepted' || Boolean(state.nodeFourFeedback[0])) && Boolean(state.nodeFourFeedback[1]));
  if (state.resultPage === 2) return false; // 发送由正文界面中的明确按钮触发。
  return state.nodeFourSent;
}
function nodeFourReadingCopy() {
  return [
    nodeFourIsAi() ? '对照原文，决定是否接受AI的语言与结构建议。缺少采访依据的心理解释不写入稿件。' : '比较店员交班、外卖员看电量的句式与前段顺序，选出要保留的版本。',
    nodeFourIsAi() ? '本轮建议已处理。通读最终版本，确认想留下的表达。' : '朋友发来两条意见，你可以采用，也可以保留当前版本。',
    state.nodeFourReadConfirmed ? '关键段落已确认，可以发送给责任编辑；需要时也可取消确认再读。' : '请通读店员、外卖员与司机的关键段落，确认本轮修改后发送。',
    nodeFourIsAi() ? '稿件已发送给编辑，本次审校中的修改与保留决定已记录。' : '稿件已在截稿前半小时发送，本次版本选择与反馈处理已记录。'
  ][state.resultPage];
}
function nodeFourParagraphs() {
  const person = nodeFourReviewText(0);
  const sound = nodeFourReviewText(1);
  const body = nodeFourOrder() === 0 ? [person, sound] : [sound, person];
  const movedPhone = !nodeFourIsAi() && state.nodeFourFeedback[1] === 'accepted' ? storyEnding().parts.filter(part => part.includes('手机')) : [];
  return [...body, ...movedPhone, nodeFourEnding().text];
}
function nodeFourManuscript() {
  const paragraphs = nodeFourParagraphs();
  return `<article class="n4-manuscript" aria-label="待审校的关键文稿节选"><header><strong>《连接的距离》</strong><small>关键节选 · 最后检查</small></header>${paragraphs.map((p, i) => `<p class="${i === paragraphs.length - 1 ? 'n4-ending' : ''}">${p}</p>`).join('')}</article>`;
}
function nodeFourPreparationMemo() {
  return `<div class="n4-preparation-memo">
    <h3>发送前准备</h3>
    <ol><li>查看文稿节选</li><li>翻看笔记与来源</li><li>最终检查</li></ol>
  </div>`;
}
function nodeFourToolNav() {
  return `<nav class="n4-object-nav" aria-label="审校材料"><button data-action="n4-object-computer" type="button" ${state.activeObject === 'computer' ? 'aria-current="true"' : ''}>文稿</button><button data-action="n4-object-notebook" type="button" ${state.activeObject === 'notebook' ? 'aria-current="true"' : ''}>笔记与审校记录</button></nav>`;
}
function renderNodeFourComputerUi() {
  const result = state.storyStep === 'result';
  const page = result ? state.resultPage : -1;
  let body;
  if (page === -1) {
    body = nodeFourManuscript();
  } else if (page === 0) {
    body = nodeFourIsAi() ? renderNodeFourAiReview() : renderNodeFourManualReview();
  } else if (page === 1) {
    body = nodeFourManuscript();
  } else if (page === 2) {
    body = `<div class="n4-final-layout">${nodeFourManuscript()}<section class="n4-send-panel" aria-label="发送前确认"><header>发送给编辑</header><dl><dt>收件人</dt><dd>责任编辑</dd><dt>稿件</dt><dd>《连接的距离》· 最终稿</dd></dl><p>请通读左侧关键节选，确认本次修改无误后发送。</p><button class="n4-read-confirm" data-action="n4-confirm-read" type="button" aria-pressed="${state.nodeFourReadConfirmed}">${state.nodeFourReadConfirmed ? '✓ 关键节选已确认' : '我已通读并确认关键节选'}</button><button class="n4-send-button" data-action="n4-send" type="button" ${state.nodeFourReadConfirmed ? '' : 'disabled'}>发送稿件 <span aria-hidden="true">↗</span></button><small>确认后点击发送。</small></section></div>`;
  } else {
    body = `<section class="n4-mail-receipt" aria-label="稿件发送回执"><div class="n4-receipt-symbol" aria-hidden="true">✓</div><header><small>发件箱</small><h3>稿件已发送</h3></header><dl><dt>主题</dt><dd>《连接的距离》· 最终稿</dd><dt>收件人</dt><dd>责任编辑</dd><dt>发送时间</dt><dd>${nodeFourIsAi() ? (state.sceneTime === 'evening' ? '第五天 18:30' : '第五天 15:30') : '第五天 21:30 · 距截稿30分钟'}</dd></dl><div class="n4-receipt-summary"><b>本次修改记录</b><p>${nodeFourChangeSummary()}</p><p>以上关键节选已由作者通读并确认。</p></div><button data-action="n4-object-notebook" type="button">查看纸面记录</button></section>`;
  }
  return `<div class="computer-screen-ui is-node-four" data-computer-ui-state="node4-${page}"><section class="n4-surface n4-stage-${page}">${body}</section></div>`;
}
function renderNodeFourAiReview() {
  const index = Math.max(0, Math.min(state.nodeFourActiveIssue, 3));
  const issue = NODE_FOUR_ISSUES[index];
  const decision = state.nodeFourDecisions[index];
  const label = issue.unsupported ? '来源提示 · 不计入待处理项' : decision === 'accepted' ? '已接受' : decision === 'verified' ? '已核对并保留' : decision ? '已保留原文' : '待处理';
  const original = issue.unsupported ? storyEnding().parts[0] : index === 2 ? nodeFourOrderLabel(nodeFourDraftOrder()) + ' → 司机结尾' : issue.original;
  const proposed = index === 2 ? nodeFourOrderLabel(1 - nodeFourDraftOrder()) + ' → 司机结尾' : issue.proposed;
  const detail = issue.unsupported ? '采访记录没有确认司机停留是因为“孤独”。AI将现场动作解释成了心理原因，此处保留此前写下的司机段落。' : issue.detail;
  const actions = issue.unsupported || decision ? '' : `<button data-action="n4-accept-${index}" type="button">接受修改</button><button data-action="n4-ignore-${index}" type="button">忽略建议</button>`;
  const count = [0, 1, 2].filter(i => state.nodeFourDecisions[i]).length;
  return `<div class="n4-review-layout">${nodeFourManuscript()}<section class="n4-review-console is-ai" aria-label="AI审校建议"><header><strong>AI审校建议</strong><small>自动改写关闭 · 由你确认</small></header><nav class="n4-issue-tabs" aria-label="审校建议与来源提示">${NODE_FOUR_ISSUES.map((item, i) => `<button class="kind-${i} ${index === i ? 'is-selected' : ''}" data-action="n4-issue-${i}" type="button" aria-pressed="${index === i}">${item.unsupported ? '来源提示' : `${i + 1} ${item.kind}`}<span>${item.unsupported ? 'ⓘ' : state.nodeFourDecisions[i] ? '✓' : '·'}</span></button>`).join('')}</nav><div class="n4-issue-detail"><h4>${issue.unsupported ? 'AI改写中的心理解释缺少依据' : issue.title}</h4><dl><dt>原文 / 当前顺序</dt><dd>${original}</dd><dt>${issue.unsupported ? 'AI曾提出的改写' : '建议'}</dt><dd>${proposed}</dd></dl><p>${detail}</p></div><footer class="n4-issue-actions"><span role="status">${label}</span>${actions}</footer><p class="n4-progress">已处理 ${count} / 3 · 来源提示无需操作</p></section></div>`;
}
function renderNodeFourManualReview() {
  const order = nodeFourDraftOrder();
  const current = nodeFourReviewText(order) + nodeFourReviewText(1 - order);
  const reversed = nodeFourReviewText(1 - order) + nodeFourReviewText(order);
  const versions = [...NODE_FOUR_MANUAL_VERSIONS, [current, reversed]];
  return `<section class="n4-manual-sheet" aria-label="自行通读与版本比较"><header><small>《连接的距离》 · 通读笔记</small><h3>纸面通读与修订</h3><p>比较下面的写法，选出你想放进稿子里的版本。</p></header><div class="n4-manual-entries">${versions.map((pair, i) => `<article><aside><b>片段 ${i + 1}</b></aside><div><div class="n4-version-pair">${pair.map((text, v) => `<section><h4>版本${v + 1}</h4><p>${text}</p></section>`).join('')}</div><footer>${[0, 1].map(v => `<button data-action="n4-${v === 0 ? 'ignore' : 'accept'}-${i}" type="button" aria-pressed="${state.nodeFourDecisions[i] === (v === 0 ? 'ignored' : 'accepted')}">选用版本${v + 1}</button>`).join('')}<strong role="status">${state.nodeFourDecisions[i] ? `已选版本${state.nodeFourDecisions[i] === 'accepted' ? 2 : 1}` : ''}</strong></footer></div></article>`).join('')}<section class="n4-paper-ending"><b>此前写下的结尾</b><p>${nodeFourEnding().text}</p></section></div><footer class="n4-progress">已选择 ${[0, 1, 2].filter(i => state.nodeFourDecisions[i]).length} / 3 · 可以重新选择</footer></section>`;
}
function renderNodeFourFriendFeedback() {
  const firstMatches = state.nodeFourDecisions[0] === 'accepted';
  const buttons = (i, acceptLabel, ignoreLabel) => `<footer class="n4-feedback-actions"><button data-action="n4-feedback-accept-${i}" type="button" aria-pressed="${state.nodeFourFeedback[i] === 'accepted'}">${acceptLabel}</button><button data-action="n4-feedback-ignore-${i}" type="button" aria-pressed="${state.nodeFourFeedback[i] === 'ignored'}">${ignoreLabel}</button>${state.nodeFourFeedback[i] ? `<span role="status">${state.nodeFourFeedback[i] === 'accepted' ? '已按建议处理' : '已保留当前版本'}</span>` : ''}</footer>`;
  return `<section class="n4-friend-feedback" aria-label="朋友反馈"><header><strong>朋友的回复</strong><span>阅读感受 · 由你决定</span></header><article><b>交班那句我更喜欢“夜班店员压低声音交班”，先看到人，再看到动作，读起来更紧凑。</b><p>通读时选定的句子：${NODE_FOUR_MANUAL_VERSIONS[0][firstMatches ? 1 : 0]}</p>${firstMatches ? '<span>当前版本已符合这条建议，无需重复修改。</span>' : buttons(0, '按建议修改', '忽略建议，保留当前版本')}</article><article><b>手机和水瓶两个细节都留在最后，结尾有些满。我更想停在水瓶上。</b><p>可以把手机细节移到前段，保留水瓶作为最后的画面；也可以维持此前选定的结尾。</p><div class="n4-feedback-preview"><small>当前结尾</small><p>${nodeFourEnding().text}</p></div>${buttons(1, '按建议精简', '忽略建议，保留当前结尾')}</article></section>`;
}

function renderNodeFourNotebookUi() {
  if (state.selections[2] === 'B' && state.notebookPage === 3) return renderPhotoNotebookUi();
  if (state.notebookPage < 2) {
    const inherited = renderNodeThreeNotebookUi(state.storyStep === 'result');
    return inherited.replace(/<nav class="notebook-pagination"[\s\S]*?<\/nav>/, nodeFourNotebookPagination());
  }
  const phraseRecord = !state.nodeFourDecisions[0] ? '句式：待选择' : nodeFourIsAi() ? `句式：${state.nodeFourDecisions[0] === 'accepted' ? '已修改' : '保留原文'}` : `句式：版本${state.nodeFourFeedback[0] === 'accepted' || state.nodeFourDecisions[0] === 'accepted' ? 2 : 1}`;
  const records = [['n3-a', '关键节选最后检查'], ['n3-b', '人物、时间、来源'], ['n3-c', phraseRecord], ['n3-d', `前段顺序：${!state.nodeFourDecisions[2] ? '待选择' : nodeFourOrder() === 0 ? '店员、外卖员' : '外卖员、店员'}`], ['n3-e', '最终检查'], ['n3-f', state.nodeFourReadConfirmed ? '关键节选已确认' : '再读一遍节选'], ['n3-g', state.nodeFourFeedback[1] === 'accepted' ? '结尾：精简至水瓶' : '结尾：保留此前版本'], ['n3-h', state.nodeFourSent ? '稿件已发出 ✓' : '确认之后再发送']];
  return `<div class="notebook-paper-ui node-three-notes node-four-notes" data-notebook-page="2">${records.map(([className, text]) => `<span class="notebook-note ${className}">${text}</span>`).join('')}${nodeFourNotebookPagination()}</div>`;
}
function nodeFourNotebookPagination() {
  if (state.selections[2] === 'B') return photoNotebookPagination();
  const page = state.notebookPage;
  return `<nav class="notebook-pagination" aria-label="笔记本翻页"><button data-action="n4-notebook-${page - 1}" type="button" ${page === 0 ? 'disabled' : ''}>‹ ${page === 2 ? '结尾记录' : '此前记录'}</button><span>${page + 1} / 3</span><button data-action="n4-notebook-${page + 1}" type="button" ${page === 2 ? 'disabled' : ''}>${page === 0 ? '结尾记录' : '审校记录'} ›</button>${state.storyStep === 'result' ? '<button data-action="n4-object-computer" type="button">返回文稿</button>' : ''}</nav>`;
}
function turnNodeFourNotebook(page) {
  if (getEntry()?.node !== 4 || state.activeObject !== 'notebook' || !Number.isInteger(page) || page < 0 || page > 2) return;
  if (page === state.notebookPage) return;
  state.notebookPage = page;
  render();
  window.MessageSound?.playNotebookPageTurn();
}
function advanceNodeFourResult() {
  if (!nodeFourStageReady()) return;
  if (state.resultPage === 3) {
    state.activeObject = ''; state.pendingResultExit = true;
    render();
    if (!state.backgroundTransitioning) completeResult();
    return;
  }
  state.resultPage += state.resultPage === 0 && nodeFourIsAi() ? 2 : 1; state.activeObject = 'computer';
  if (state.resultPage === 1) state.desktopViews[desktopViewKey()] = 'chat';
  render(); focusReading();
}
function handleNodeFourAction(action) {
  if (getEntry()?.node !== 4 || !['explore', 'result'].includes(state.storyStep)) return;
  const isResult = state.storyStep === 'result';
  const match = /^n4-(issue|accept|ignore|notebook)-(\d+)$/.exec(action);
  if (action === 'n4-object-computer' || action === 'n4-object-notebook') {
    if (!isResult) return;
    state.activeObject = action.endsWith('computer') ? 'computer' : 'notebook';
  } else if (match) {
    const [, kind, rawIndex] = match; const index = Number(rawIndex);
    if (kind === 'notebook') { turnNodeFourNotebook(index); return; }
    if (!isResult || state.activeObject !== 'computer') return;
    if (['issue', 'accept', 'ignore'].includes(kind)) {
      if (state.resultPage !== 0 || index >= (nodeFourIsAi() ? 4 : 3)) return;
      const item = NODE_FOUR_ISSUES[index];
      if (kind === 'issue') state.nodeFourActiveIssue = index;
      else if (!item.unsupported && (nodeFourIsAi() ? !state.nodeFourDecisions[index] : true)) {
        if (kind === 'accept' && !item.unsupported && !item.source) state.nodeFourDecisions[index] = 'accepted';
        else if (kind === 'ignore' && !item.source) state.nodeFourDecisions[index] = 'ignored';
        if (state.nodeFourDecisions[index]) {
          TextPerception.recordJudgment(`review:${index}`, 'personal', 'node-four-version', state.nodeFourDecisions[index]);
          if (index === 2) TextPerception.reclaim('structure', 'node-four-order', state.nodeFourDecisions[index]);
        }
      }
    }
  } else if (/^n4-feedback-(accept|ignore)-[01]$/.test(action)) {
    if (!isResult || nodeFourIsAi() || state.resultPage !== 1 || state.activeObject !== 'computer') return;
    const index = Number(action.slice(-1));
    if (index === 0 && state.nodeFourDecisions[0] === 'accepted') return;
    state.nodeFourFeedback[index] = action.includes('-accept-') ? 'accepted' : 'ignored';
    TextPerception.recordJudgment(`feedback:${index}`, 'personal', 'node-four-feedback', state.nodeFourFeedback[index]);
  } else if (action === 'n4-confirm-read') {
    if (!isResult || state.resultPage !== 2 || state.activeObject !== 'computer') return;
    state.nodeFourReadConfirmed = !state.nodeFourReadConfirmed;
  } else if (action === 'n4-send') {
    if (!isResult || state.resultPage !== 2 || !state.nodeFourReadConfirmed || state.activeObject !== 'computer') return;
    state.nodeFourSent = true; state.resultPage = 3;
  } else return;
  render();
  window.requestAnimationFrame(() => {
    const next = document.querySelector(`[data-action="${action}"]`) || document.querySelector('.n4-issue-tabs .is-selected') || document.querySelector('.subtitle-advance-zone:not(:disabled)');
    next?.focus({ preventScroll: true });
  });
}

;
// desktop-ui.js
// 电脑应用统一入口；正文相关的核对工具仍与稿件并排显示。
const DESKTOP_ICONS = {
  document: '<rect x="6" y="3" width="12" height="18" rx="2"/><path d="M9 8h6M9 12h6M9 16h4"/>',
  memo: '<path d="M6 3h12a2 2 0 0 1 2 2v11l-5 5H6a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2Z"/><path d="M20 16h-5v5M8 8h8M8 12h8"/>',
  chat: '<path d="M20 11a8 7 0 0 1-8 7H8l-5 3 1-6a7 7 0 0 1-1-4 8 7 0 0 1 17 0Z"/><path d="M7 11h.01M12 11h.01M17 11h.01"/>',
  ai: '<path d="m12 3 2.5 6.5L21 12l-6.5 2.5L12 21l-2.5-6.5L3 12l6.5-2.5L12 3Z"/>',
  materials: '<path d="M3 7V5h6l2 2h10v13H3V7Z"/>',
  history: '<path d="M3 11a9 9 0 1 1 2 7M3 5v6h6M12 7v5l3 2"/>'
};
const DESKTOP_LABELS = {document:'文档',memo:'备忘录',chat:'朋友聊天',ai:'AI辅助写作',materials:'采访材料',history:'修改记录'};
function desktopViewKey() { return [state.currentEntry,state.storyStep,state.currentResult,state.resultPage,state.computerUiState].join('|'); }
function renderDesktopDock(apps, active) {
  return `<nav class="story-desktop-taskbar unified-taskbar" aria-label="电脑应用">${apps.map(key => `<button type="button" class="desktop-app ${active === key ? 'is-active' : ''}" data-action="workspace-${key}" aria-label="${DESKTOP_LABELS[key]}" title="${DESKTOP_LABELS[key]}" aria-pressed="${active === key}"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${DESKTOP_ICONS[key]}</svg>${key === 'memo' ? '<span class="desktop-app-label">备忘录</span>' : ''}${key === 'chat' && !state.desktopRead[`${state.currentEntry}-chat`] ? '<i class="desktop-unread" aria-hidden="true"></i>' : ''}</button>`).join('')}</nav>`;
}
function desktopDraftPreview() {
  if (getEntry().node === 4) return nodeFourManuscript();
  const text = getEntry().node === 3 ? storyEnding().text : getEntry().node === 1 ? '' : state.selections[1] === 'A' ? '凌晨的便利店门口，代驾司机暂时停下，等待下一笔订单。<br><br>自动门反复开合。他蹲在台阶上，手机屏幕亮起，又很快暗下去。' : '自动门合上以后，代驾司机仍蹲在门口台阶上。水瓶一直握在手里，瓶盖没有打开。';
  return `<article class="desktop-draft-preview"><header>《连接的距离》</header><p>${text || '<span class="text-caret" aria-hidden="true"></span>'}</p></article>`;
}
function desktopAppWindow(app, body, title = DESKTOP_LABELS[app]) {
  const memo = app === 'memo';
  const dragHandle = memo ? ' class="window-drag-handle" data-drag-window="preparation-memo"' : '';
  return `<section class="desktop-app-window${memo ? ' draggable-window' : ''}" data-desktop-app="${app}" role="dialog" aria-modal="false" aria-label="${title}"><header${dragHandle}><strong>${title}</strong><button type="button" data-action="workspace-document" aria-label="关闭${title}">×</button></header><div class="desktop-app-body">${body}</div></section>`;
}
function desktopHistoryContent() {
  if (getEntry().node === 4) return `<p>${nodeFourChangeSummary()}</p><h4>当前结尾</h4><p>${nodeFourEnding().text}</p><button type="button" data-action="n4-object-notebook">查看纸面记录</button>`;
  const result = getResult();
  const draft = resultDraftScope();
  const draftSummary = draft ? draftDecisionSummary(draft) : '';
  if (draftSummary) return `<p>${draftSummary}</p>`;
  const summary = !result ? '文稿尚未开始修改。' : state.resultPage < 3 ? '本阶段尚在处理，完成后可查看本次修改记录。' : getEntry().node === 3 ? nodeThreeResultReadingCopy(result, 'achievement') : result.achievement;
  const savedStatus = getEntry().node === 2 && state.currentResult === 'R-1B2B' && state.resultPage === 3 ? '<p class="desktop-save-status" role="status">本轮修改已保存</p>' : '';
  const timing = getEntry().node === 3 && state.nodeThreeChoiceTiming ? `<p>选择用时：${Math.ceil(state.nodeThreeChoiceTiming.elapsedMs / 1000)} 秒${state.nodeThreeChoiceTiming.timedOut ? ' · 已收到倒计时提醒' : ''}</p>` : '';
  return `${savedStatus}<p>${summary}</p>${getEntry().node === 3 ? `<p>结尾落点：${storyEnding().theme}</p>` : ''}${timing}`;
}
function desktopFriendWindow() {
  return desktopAppWindow('chat', `<div class="editor-chat-body"><div class="editor-chat-row is-self"><span class="editor-chat-avatar is-self" role="img" aria-label="我的头像"></span><div class="editor-chat-message is-self"><small>我</small><p>我把稿子发给你了，你读读看，有什么想法？</p></div></div><div class="editor-chat-row"><span class="editor-chat-avatar" role="img" aria-label="朋友的头像"></span><div class="desktop-friend-bubble">${renderNodeFourFriendFeedback()}</div></div></div>`);
}

function withDocumentLabels(markup) {
  const startOfContent = markup.indexOf('>') + 1;
  const reviewing = getEntry().node === 4 || state.nodeThreeSourcePopupOpen;
  const labels = `<div class="document-menu-labels" aria-hidden="true">
    <strong>文档</strong>
    <span class="${reviewing ? '' : 'is-current'}">开始</span>
    <span>页面</span>
    <span class="${reviewing ? 'is-current' : ''}">审阅</span>
  </div>`;
  return markup.slice(0, startOfContent) + labels + markup.slice(startOfContent);
}

function decorateComputerDesktop(markup) {
  const node = getEntry().node;
  if ((node === 2 && state.storyStep !== 'result' && state.currentEntry === 'NODE-2A') || (node === 3 && state.storyStep === 'explore')) return withDocumentLabels(markup);
  const {tool, apps, active, result, page} = desktopWorkspaceConfig();
  let inner = markup.slice(markup.indexOf('>')+1, markup.lastIndexOf('</div>'));
  const editTrail = inner.match(/<section class="completed-edit-trail"[\s\S]*?<\/section>/)?.[0] || '';
  if (editTrail) inner = inner.replace(editTrail, '');
  let content;
  if (active === 'history') content = `${desktopDraftPreview()}${desktopAppWindow('history',desktopHistoryContent()+editTrail)}`;
  else if (active === 'chat') content = `${desktopDraftPreview()}${desktopFriendWindow()}`;
  else if (active === 'memo') content = inner + desktopAppWindow('memo', nodeFourPreparationMemo());
  else if (tool && active === tool) {
    const title = usesDriverSceneContext() ? DESKTOP_LABELS.ai : DESKTOP_LABELS[tool];
    content = `${desktopDraftPreview()}${desktopAppWindow(tool,inner,title)}`;
  }
  else if (tool) content = desktopDraftPreview();
  else if (node === 4 && result && page === 0 && active === 'document' && nodeFourIsAi()) content = nodeFourManuscript();
  else content = inner;
  const desktop = markup.slice(0,markup.indexOf('>')).replace('computer-screen-ui','computer-screen-ui has-unified-desktop') + `><div class="desktop-page-content">${content}</div>${renderDesktopDock(apps,active)}</div>`;
  return withDocumentLabels(desktop);
}
function switchComputerWorkspace(app) {
  if (state.activeObject !== 'computer') return;
  const {apps, active} = desktopWorkspaceConfig();
  if (!apps.includes(app)) return;
  const next = app === 'memo' && active === 'memo' ? 'document' : app;
  state.desktopViews[desktopViewKey()] = next;
  if (app === 'chat') state.desktopRead[`${state.currentEntry}-chat`] = true;
  render();
  if (next === 'memo') document.querySelector('[data-desktop-app="memo"] header button')?.focus({preventScroll:true});
  else if (active === 'memo') document.querySelector('[data-action="workspace-memo"]')?.focus({preventScroll:true});
}

function desktopWorkspaceConfig() {
  const node = getEntry().node;
  const result = state.storyStep === 'result';
  const page = state.resultPage;
  let tool = '';
  if (node === 1 && ['drafts','selected'].includes(state.computerUiState)) tool = 'ai';
  if (node === 2 && result && page < 2 && state.currentResult !== 'R-1B2B') tool = state.currentResult === 'R-1A2B' || page === 1 ? 'materials' : 'ai';
  if (node === 3 && result && page < 2 && (/R-N3P(?:2[AB]|3A)/.test(state.currentResult) || (state.currentResult === 'R-N3P1A' && page === 1))) tool = 'ai';

  const apps = ['document'];
  if (node === 4 && state.storyStep === 'explore') apps.push('memo');
  if (tool) apps.push(tool);
  if (node === 4 && result && page === 0 && nodeFourIsAi()) apps.push('ai');
  if (node === 4 && result && page >= 1 && !nodeFourIsAi()) apps.push('chat');
  if (result) apps.push('history');
  const active = apps.includes(state.desktopViews[desktopViewKey()]) ? state.desktopViews[desktopViewKey()] : tool || 'document';
  return {tool, apps, active, result, page};
}

;
// ending-advice.js
/* Text-line advice follows actual decisions, never AI-use counts or mascot appearance. */
window.TextEndingAdvice=(()=>{
 const version='text-life-advice-v3-20261205';
 const groups={
  "share": {
    "title": "把重复事务交给工具，保留重要决定",
    "messages": [
      "把经常重复的事情整理成固定步骤，交给 AI 协助；检查、调整后，再保存为常用指令或 skill，减少重复说明。",
      "把思考的主动权留给自己，让AI成为辅助你提升效率的最佳帮手，也能为自己多一些闲暇的时间。"
    ]
  },
  "notice": {
    "title": "先观察、再描述，让 AI 理解具体需求",
    "messages": [
      "提问前，先观察具体情境，把关键细节、自己的感受和预期效果告诉 AI，减少笼统的要求。",
      "需求还不清楚时，可以请 AI 先向你提问，逐步确认目的、背景和限制，再开始生成内容。",
      "同一件事，每个人注意到的细节都不同。把自己的感受融入其中，也能让别人看见你独有的观察与理解。"
    ]
  },
  "reconsider": {
    "title": "比较与核实，避免直接接受一个答案",
    "messages": [
      "拿不准时，可以请 AI 提供两三种方案，比较各自的适用条件、优点和代价，再结合自己的需要选择。",
      "对影响决定的关键信息，可以要求 AI 标明来源，再查阅原始资料，确认建议所依据的事实是否准确。",
      "即使建议看起来无比周全，但在做决定之前，也请多问问自己的感受。"
    ]
  },
  "balance": {
    "title": "带着自己的想法使用 AI，保持主动参与",
    "messages": [
      "先记下自己的想法，再请 AI 补充或提出不同意见；根据自己的目的修改结果，保留合适的部分。",
      "AI可以很快的给你提供多种答案，带你看到更多的可能，但你也可以顺着自己的思路，去思考不一样的可能性。"
    ]
  }
};
 function resolve(state){
  const latest=new Map(),delegated=new Set(),reclaimed=new Set();
  const valid=state.textPerceptionRule==='text-judgment-v2';
  const log=valid&&Array.isArray(state.textJudgments)?state.textJudgments.filter(e=>e&&['structure','details','ending'].includes(e.scope)&&['personal','delegated'].includes(e.method)&&typeof e.source==='string'&&e.source.length>0):[];
  for(const event of log){
   if(event.method==='delegated')delegated.add(event.scope);
   else if(delegated.has(event.scope))reclaimed.add(event.scope);
   latest.set(event.scope,event.method);
  }
  const unresolved=[...latest].filter(([,method])=>method==='delegated').map(([scope])=>scope);
  let id='balance',reason='shared-or-insufficient-records';
  if(unresolved.length){id='notice';reason='explicit-decision-still-delegated';}
  else if(reclaimed.size){id='reconsider';reason='same-decision-reclaimed';}
  else if(valid&&(state.textEndingAdviceEvidenceVersion===1||log.length)&&state.selections?.[1]==='B'&&state.selections?.[2]==='B'){id='share';reason='personally-organized-structure-and-details';}
  return {version,id,reason,unresolved,reclaimed:[...reclaimed],title:groups[id].title,messages:[...groups[id].messages]};
 }
 return {version,resolve};
})();

;
// text-perception.js
/* Text-only judgments: tool choices and narrated outcomes are not delegations. */
window.TextPerception = (() => {
 const P=window.PerceptionJourney, KEY='liuhen.text.perception-session.v1', RULE='text-judgment-v2';
 const isPreview=/\/preview\//.test(location.pathname);
 const scopes=['structure','details','ending','review:0','review:1','review:2','feedback:0','feedback:1'];
 let restoring=false;
 function journey(){
  if(state.textPerceptionRule!==RULE){
   state.legacyTextPerception=state.textPerceptionRule||state.perceptionJourney?{rule:state.textPerceptionRule||null,journey:state.perceptionJourney,events:state.textPerceptionEvents||[]}:null;
   if(state.perceptionJourney?.records?.some(Boolean)||state.perceptionFinalOrder!=null||state.nodeTwoPerceptionParagraph)
    state.legacyTextComparison||={journey:state.perceptionJourney,order:state.perceptionFinalOrder,paragraph:state.nodeTwoPerceptionParagraph};
   state.perceptionJourney=P.normalize(null);state.textPerceptionRule=RULE;state.textJudgments=[];state.textMascotMotion=null;
   state.perceptionFinalOrder=null;state.nodeTwoPerceptionParagraph='';state.nodeTwoPerceptionVariant=null;
  }
  return state.perceptionJourney ||= P.normalize(null);
 }
 function save(){if(restoring||isPreview)return;try{if(state.view==='text')localStorage.setItem(KEY,JSON.stringify({version:1,state}));}catch{if(!document.getElementById('textSaveNotice')){const n=document.createElement('p');n.id='textSaveNotice';n.setAttribute('role','status');n.textContent='浏览器暂时无法保存，本次体验仍可继续。';document.body.append(n);}}}
 function restore(){if(isPreview)return false;try{
  const data=JSON.parse(localStorage.getItem(KEY)||'null');
  if(data?.version!==1||data.state?.view!=='text'||!STORY_CONTENT.entryStates[data.state.currentEntry]||!['story','node-intro','explore','choice','result','send','final'].includes(data.state.storyStep))return false;
  const saved=data.state;if(saved.storyStep==='result'&&!STORY_CONTENT.resultStates[saved.currentResult])return false;
  restoring=true;Object.assign(state,createInitialState(),saved,{textEndingAdviceEvidenceVersion:saved.textEndingAdviceEvidenceVersion===1?1:0,paused:false,planeClosing:false,blindTransitioning:false,backgroundTransitioning:false,fadeProgress:1,fadeMode:'',nightHolding:false,pendingResultExit:false});
  // 已经用掉的思考时间计入当前倒计时。
  const savedRemaining=Number.isFinite(state.nodeThreeChoiceRemaining)?Math.max(0,state.nodeThreeChoiceRemaining):NODE_THREE_CHOICE_DURATION_MS;
  state.nodeThreeChoiceRemaining=Math.min(savedRemaining,Math.max(0,NODE_THREE_CHOICE_DURATION_MS-(state.nodeThreeChoiceElapsed||0)));
  state.perceptionJourney=P.normalize(saved.perceptionJourney);journey();return true;
 }catch{return false;}finally{restoring=false;}}
 function valid(e){return e&&scopes.includes(e.scope)&&['personal','delegated'].includes(e.method)&&typeof e.source==='string'&&e.source.length>0&&(e.method!=='delegated'||['structure','details','ending'].includes(e.scope));}
 function resolve(s){
  const c=s.selections||{},events=[],latest=new Map(),log=Array.isArray(s.textJudgments)?s.textJudgments.filter(valid):[];
  // Current choice texts explicitly retain participation. A scripted check is
  // not a separately observed action and cannot manufacture a recovery.
  if(c[1]==='A')events.push('选择AI结构草案后筛选修改；不据此推断交出判断');
  if(c[1]==='B')events.push('选择从现场笔记搭建结构');
  if(c[2]==='A')events.push('选择工具分类与个人取舍；不据此推断细节被替代');
  if(c[2]==='B')events.push('选择对照采访材料组织细节');
  if(c[3]==='A')events.push('选择参考工具方向并结合现场材料完成结尾');
  if(c[3]==='B')events.push('选择从现场材料确定结尾；不单凭选项恢复');
  for(const e of log)latest.set(e.scope,e);
  const unresolved=[...latest.values()].filter(e=>e.method==='delegated').map(e=>e.scope);
  const reengaged=log.some((e,i)=>e.method==='personal'&&log.slice(0,i).some(p=>p.scope===e.scope&&p.method==='delegated'));
  const mode=unresolved.length>1?'mechanical':unresolved.length===1?'entrained':reengaged?'recovering':[1,2,3].some(n=>['A','B'].includes(c[n]))||log.length?'lively':'neutral';
  const values=mode==='mechanical'?[.65,.35,.35]:mode==='entrained'?[.8,.65,.45]:[1,1,.55];
  if(log.length)events.push('仅依据已记录的具体判断操作；采纳与保留同等处理');
  return {mode,values,events,unresolved};
 }
 function judgmentFor(scope){
  return state.textJudgments?.findLast(event=>valid(event)&&event.scope===scope);
 }
 // Confirm only a scope that is currently delegated. Reviewing another topic
 // or opening the review interface does not clear a pending decision.
 function reclaim(scope,source,action){
  if(judgmentFor(scope)?.method==='delegated')recordJudgment(scope,'personal',source,action);
 }
 function recordJudgment(scope,method,source,action){
  journey();const event={scope,method,source,action};if(!valid(event))throw new Error('Invalid text judgment evidence');
  const log=state.textJudgments||=[],last=log.at(-1);
  if(last&&['scope','method','source','action'].every(k=>last[k]===event[k]))return;
  log.push(event);save();window.TextMascotMotion?.attention(`judgment:${log.length}`);
 }
 function sync(){const j=journey(),next=resolve(state);P.setAppearance(j,next.mode,next.values);state.textPerceptionEvents=next.events;save();document.querySelectorAll('[data-mascot-root]').forEach(root=>window.TextMascotMotion.sync(state,root));}
 window.addEventListener('beforeunload',save);
 return {journey,resolve,judgmentFor,reclaim,recordJudgment,save,restore,sync,getState:()=>typeof state==='undefined'?null:state,reset(){if(!isPreview)try{localStorage.removeItem(KEY);}catch{}}};
})();

;
// text-mascot-motion.js
/* Text-local rendering of the approved colour layers and mouth motion. No video story data. */
(() => {
 'use strict';
 const P=window.PerceptionJourney,api=()=>window.TextPerception;
 const shapes={smile:[0,-1,5,-1,10,-4,13,-4,16,2,9,9,0,9,-9,9,-16,2,-13,-4,-10,-4,-5,-1,0,-1],round:[0,-9,5,-9,7,-5,7,0,7,5,4,9,0,9,-4,9,-7,5,-7,0,-7,-5,-5,-9,0,-9],flat:[0,-1.5,4,-1.5,10,-1.5,12,-1.5,14,-1.5,14,1.5,12,1.5,4,1.5,-4,1.5,-12,1.5,-14,1.5,-14,-1.5,0,-1.5]};
 const looks={smile:[1.35,1,1,1,.55,0,0,.35,.45,1,.012,5,1,0,0],round:[1.08,1,1,.65,.45,0,0,.18,.22,.65,.01,5.8,.97,.15,.5],flat:[.95,1,1,.35,.35,0,0,.06,.08,.2,.007,6.8,.94,.35,1]};
 const items=new Map(),ns='http://www.w3.org/2000/svg';let serial=0,last=performance.now(),time=0,breath=0,saveElapsed=0;
 const level=(key,i)=>key==='smile'?1:key==='round'?(i%3===0?.85:.38):([2,7,12].includes(i)?.22:.015);
 const valid=(a,n)=>Array.isArray(a)&&a.length===n&&a.every(Number.isFinite);
 function path(a){let d='M'+a.slice(0,2).join(' ');for(let i=2;i<a.length;i+=6)d+=' C'+a.slice(i,i+6).join(' ');return d+' Z';}
 function data(s){
  const old=s.textMascotMotion;
  if(old?.version===1&&shapes[old.state]&&valid(old.points,26)&&valid(old.look,15)&&valid(old.levels,17)){
   const m=old.motion;if(m&&(!shapes[m.target]||!valid(m.from,26)||!valid(m.fromLook,15)||!valid(m.fromLevels,17)||!Number.isFinite(m.elapsed)||!Number.isFinite(m.duration)||m.duration<=0))old.motion=null;
   if(!Array.isArray(old.events))old.events=[];if(!old.seen)old.seen={};return old;
  }
  const legacy=P.mode(s.perceptionJourney),state=legacy==='mechanical'?'flat':legacy==='entrained'?'round':'smile';
  return s.textMascotMotion={version:1,state,points:[...shapes[state]],look:[...looks[state]],levels:Array.from({length:17},(_,i)=>level(state,i)),motion:null,cue:null,events:[],seen:{},legacyImported:!!s.perceptionJourney?.records?.some(Boolean)};
 }
 function save(){api()?.save();}
 function target(s){const j=data(s),mode=P.mode(s.perceptionJourney),key=mode==='mechanical'?'flat':mode==='entrained'?'round':'smile';
  if((j.motion?.target||j.state)!==key)j.motion={target:key,from:[...j.points],fromLook:[...j.look],fromLevels:[...j.levels],elapsed:0,duration:key==='smile'?4200:3000};
 }
 function attention(key){const s=api().getState(),j=data(s);if(j.seen[key])return;j.seen[key]=true;j.cue={elapsed:0,duration:1500};save();}
 function mount(root){if(items.has(root))return items.get(root);P.decorate(root,P.normalize(null),()=>{},()=>true);root.classList.add('text-state-motion');const svg=document.createElementNS(ns,'svg'),p=document.createElementNS(ns,'path'),defs=document.createElementNS(ns,'defs'),filter=document.createElementNS(ns,'filter'),matrix=document.createElementNS(ns,'feColorMatrix'),id='text-state-color-'+(++serial);
  svg.setAttribute('viewBox','0 0 543 837');svg.classList.add('text-state-mouth');svg.setAttribute('aria-hidden','true');filter.id=id;filter.setAttribute('color-interpolation-filters','sRGB');matrix.setAttribute('type','matrix');filter.append(matrix);defs.append(filter);p.setAttribute('transform','translate(265 379)');p.setAttribute('fill','#7086b8');svg.append(defs,p);root.querySelector('.vm-breath').append(svg);root.querySelector('.pc-pigment').style.setProperty('filter','url(#'+id+') saturate(var(--state-color,1))','important');const item={root,p,matrix};items.set(root,item);return item;
 }
 function paint(item,j,reduced){const {root,p,matrix}=item,v=j.look,t=reduced?0:time,br=reduced?0:Math.sin(breath),cue=j.cue?Math.sin(Math.PI*Math.min(1,j.cue.elapsed/j.cue.duration)):0;
  root.dataset.expression=j.motion?.target||j.state;root.dataset.motionPhase=j.motion?(j.motion.elapsed<1000?'waiting':'changing'):'held';p.setAttribute('d',path(j.points));
  const amount=v[14],luma=[.2126,.7152,.0722],scales=[1.8,1.12,.45],offset=[-.8,-.12,.55],values=[];for(let row=0;row<3;row++){for(let col=0;col<3;col++)values.push((row===col?1-amount:0)+amount*scales[row]*luma[col]);values.push(0,amount*offset[row]);}values.push(0,0,0,1,0);matrix.setAttribute('values',values.join(' '));root.style.setProperty('--state-color',v[0]);
  root.querySelector('.pc-eye-highlight').style.opacity=v[4];root.querySelector('.vm-ear-left').style.transform='rotate('+(v[7]*Math.sin(t*1.5))+'deg)';root.querySelector('.vm-ear-right').style.transform='rotate('+(v[8]*Math.sin(t*1.12+1.7*(1-v[13])))+'deg)';
  root.querySelector('.pc-posture').style.transform='rotate('+(-1.5*v[9]+.7*v[9]*Math.sin(t*.7)-cue)+'deg)';root.querySelector('.vm-breath').style.transform='scale('+(1-br*v[10]*.5)+','+(1+br*v[10])+')';root.querySelector('.vm-gaze').style.transform='translate('+(v[9]*Math.sin(t*.65))+'%,'+(.2*v[9]*Math.sin(t*.45)-cue*.5)+'%)';
  const cyc=t%7.4,idle=!reduced&&cyc>4.6&&cyc<4.9?1-.92*Math.sin((cyc-4.6)/.3*Math.PI):1,blink=j.motion&&!reduced&&j.motion.elapsed>=1000&&j.motion.elapsed<1300?1-.9*Math.sin((j.motion.elapsed-1000)/300*Math.PI):1;root.querySelector('.vm-eyes').style.transform='scaleY('+(v[12]*Math.min(idle,blink))+')';root.querySelectorAll('.vm-lights i').forEach((light,i)=>{const a=.6+.25*Math.sin(t*(.8+i%5*.12)+i*.9),b=.6+.25*Math.sin(t*.8);light.style.opacity=(a*(1-v[13])+b*v[13])*j.levels[i];light.style.transform='translate(-50%,-50%)';});
 }
 function sync(s,root){target(s);const j=data(s);if(root){paint(mount(root),j,matchMedia('(prefers-reduced-motion:reduce)').matches);window.MascotInteraction?.attach(root);}}
 function tick(now){const dt=Math.min(100,Math.max(0,now-last));last=now;const s=api()?.getState();if(!s){requestAnimationFrame(tick);return;}const j=data(s),reduced=matchMedia('(prefers-reduced-motion:reduce)').matches,paused=s.paused||s.blindTransitioning||!s.openingComplete||document.hidden||document.body.classList.contains('desk-paused')||document.body.classList.contains('blinds-paused')||document.body.classList.contains('materials-open')||!!document.querySelector('dialog[open]');let visible=false;for(const [root]of items){if(!root.isConnected){items.delete(root);continue;}if(!root.hidden&&!root.closest('[hidden]'))visible=true;}
  if(!paused&&visible){if(!reduced){time+=dt/1000;breath+=dt/1000*2*Math.PI/j.look[11];}if(j.cue){j.cue.elapsed+=dt;if(j.cue.elapsed>=j.cue.duration){j.cue=null;save();}}
   if(j.motion){const m=j.motion;m.elapsed=reduced?1000+m.duration:m.elapsed+dt;saveElapsed+=dt;if(m.elapsed>=1000){const p=Math.min(1,(m.elapsed-1000)/m.duration),v=p*p*(3-2*p);j.points=m.from.map((x,i)=>x+(shapes[m.target][i]-x)*v);j.look=m.fromLook.map((x,i)=>{const q=i===14?Math.max(0,Math.min(1,(p-.2)/.8)):p,w=q*q*(3-2*q);return x+(looks[m.target][i]-x)*w;});j.levels=m.fromLevels.map((x,i)=>{const q=Math.max(0,Math.min(1,(p-i%5*.1)/.6)),w=q*q*(3-2*q);return x+(level(m.target,i)-x)*w;});if(p>=1){j.state=m.target;j.points=[...shapes[m.target]];j.look=[...looks[m.target]];j.levels=j.levels.map((x,i)=>level(m.target,i));j.motion=null;save();}}
    if(saveElapsed>=250){saveElapsed=0;save();}
   }
  }for(const item of items.values())paint(item,j,reduced);requestAnimationFrame(tick);
 }
 requestAnimationFrame(tick);window.TextMascotMotion={sync,attention,snapshot:()=>JSON.parse(JSON.stringify(data(api().getState())))};
})();

;