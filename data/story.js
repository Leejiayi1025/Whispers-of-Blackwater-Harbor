// data/story.js - 游戏剧情数据

const storyData = {
  // 游戏配置
  config: {
    title: '黑水港的低语',
    author: '调查员档案',
    version: '1.0.0',
    maxSanity: 100
  },

  // 章节数据
  chapters: [
    {
      id: 1,
      name: '死寂的码头',
      description: '一切从这里开始...',
      startScene: 'pier_arrival',
      scenes: {
        // ========== 第一章：死寂的码头 ==========
        pier_arrival: {
          id: 'pier_arrival',
          background: 'scenes/pier.png',
          music: 'bgm_game',
          text: [
            '1928年，深秋。',
            '你站在黑水港的码头上，海风带着咸腥的气味扑面而来。',
            '远处的灯塔早已熄灭，只剩下黑暗中模糊的轮廓。',
            '你的任务是调查这里发生的连环失踪案。',
            '但此刻，你只感到一种难以名状的不安...'
          ],
          sanityChange: 0,
          choices: [
            {
              text: '环顾四周',
              nextScene: 'pier_look_around',
              requirement: null
            },
            {
              text: '走向灯塔',
              nextScene: 'pier_to_lighthouse',
              requirement: null
            },
            {
              text: '检查码头边的箱子',
              nextScene: 'pier_check_box',
              requirement: null
            }
          ]
        },

        pier_look_around: {
          id: 'pier_look_around',
          background: 'scenes/pier.png',
          text: [
            '你环顾四周，试图在黑暗中辨认方向。',
            '码头上散落着腐烂的渔网和生锈的铁链。',
            '远处有几间破旧的木屋，窗户里透出微弱的灯光。',
            '海面上漂浮着一些不明物体，在月光下若隐若现。',
            '突然，你似乎听到了什么声音...'
          ],
          sanityChange: -5,
          sound: 'whisper',
          choices: [
            {
              text: '仔细倾听',
              nextScene: 'pier_listen',
              requirement: null
            },
            {
              text: '忽略声音，继续前进',
              nextScene: 'pier_ignore',
              requirement: null
            }
          ]
        },

        pier_listen: {
          id: 'pier_listen',
          background: 'scenes/pier.png',
          text: [
            '你屏住呼吸，仔细倾听。',
            '那是...低语声。',
            '不是风声，不是海浪声。',
            '是某种语言，但你无法理解。',
            '声音似乎来自海底深处...',
            '你感到一阵眩晕，理智在流失。'
          ],
          sanityChange: -15,
          sound: 'whisper',
          choices: [
            {
              text: '继续倾听',
              nextScene: 'pier_listen_more',
              requirement: null
            },
            {
              text: '捂住耳朵',
              nextScene: 'pier_cover_ears',
              requirement: null
            }
          ]
        },

        pier_listen_more: {
          id: 'pier_listen_more',
          background: 'scenes/pier.png',
          text: [
            '你无法抗拒那些声音的诱惑。',
            '低语声越来越清晰，越来越响亮。',
            '你开始理解了...不，你不能理解。',
            '那些词汇不属于人类的语言。',
            '它们在你的脑海中扭曲、变形...',
            '你的视野开始模糊，现实变得扭曲。'
          ],
          sanityChange: -30,
          sound: 'whisper',
          choices: [
            {
              text: '强行挣脱',
              nextScene: 'pier_break_free',
              requirement: { sanity: 30 }
            },
            {
              text: '沉沦其中',
              nextScene: 'pier_sink',
              requirement: null
            }
          ]
        },

        pier_break_free: {
          id: 'pier_break_free',
          background: 'scenes/pier.png',
          text: [
            '你用尽全力，强行挣脱了那声音的控制。',
            '你的双手紧紧捂住耳朵，但声音仍在脑海中回荡。',
            '你大口喘着气，冷汗浸透了衣服。',
            '你知道，这里有什么东西...是不应该存在的。',
            '你必须尽快完成调查，离开这个地方。'
          ],
          sanityChange: -10,
          choices: [
            {
              text: '前往灯塔',
              nextScene: 'pier_to_lighthouse',
              requirement: null
            },
            {
              text: '检查箱子',
              nextScene: 'pier_check_box',
              requirement: null
            }
          ]
        },

        pier_sink: {
          id: 'pier_sink',
          background: 'scenes/pier.png',
          text: [
            '你无法抗拒...',
            '那些声音如此美妙，如此诱人。',
            '它们承诺着知识，承诺着真相。',
            '你感到自己的意识在下沉，下沉...',
            '沉入那无尽的深渊...',
            '',
            '你的理智彻底崩溃了。'
          ],
          sanityChange: -100,
          ending: 'bad',
          choices: []
        },

        pier_cover_ears: {
          id: 'pier_cover_ears',
          background: 'scenes/pier.png',
          text: [
            '你紧紧捂住耳朵，试图阻隔那些声音。',
            '低语声渐渐变小，但并没有完全消失。',
            '你知道，它们还在那里，在海底深处...',
            '等待着...',
            '你深吸一口气，决定继续前进。'
          ],
          sanityChange: -5,
          choices: [
            {
              text: '前往灯塔',
              nextScene: 'pier_to_lighthouse',
              requirement: null
            },
            {
              text: '检查箱子',
              nextScene: 'pier_check_box',
              requirement: null
            }
          ]
        },

        pier_ignore: {
          id: 'pier_ignore',
          background: 'scenes/pier.png',
          text: [
            '你决定忽略那些声音。',
            '也许只是风声，也许只是你的错觉。',
            '你有自己的任务要完成。',
            '你深吸一口气，继续前进。'
          ],
          sanityChange: 0,
          choices: [
            {
              text: '前往灯塔',
              nextScene: 'pier_to_lighthouse',
              requirement: null
            },
            {
              text: '检查箱子',
              nextScene: 'pier_check_box',
              requirement: null
            }
          ]
        },

        pier_check_box: {
          id: 'pier_check_box',
          background: 'scenes/pier.png',
          text: [
            '你走向码头边的一个破旧箱子。',
            '箱子上布满了贝壳和海藻，看起来已经在这里很久了。',
            '你伸手打开箱子...',
            '里面有一把生锈的钥匙和一本潮湿的日记。'
          ],
          sanityChange: 0,
          items: ['rusty_key', 'wet_diary'],
          choices: [
            {
              text: '查看日记',
              nextScene: 'pier_read_diary',
              requirement: null
            },
            {
              text: '拿走钥匙',
              nextScene: 'pier_take_key',
              requirement: null
            },
            {
              text: '前往灯塔',
              nextScene: 'pier_to_lighthouse',
              requirement: null
            }
          ]
        },

        pier_read_diary: {
          id: 'pier_read_diary',
          background: 'scenes/pier.png',
          text: [
            '你翻开日记，艰难地辨认着模糊的字迹：',
            '',
            '"十月十五日',
            '海面上出现了奇怪的光芒。不是月光，也不是渔船的灯光。',
            '那种光是绿色的，从海底透上来..."',
            '',
            '"十月二十八日',
            '低语声又开始了。每当夜幕降临，我就能听到。',
            '不是风声，不是海浪声。是某种...语言。"',
            '',
            '日记的后面几页被撕掉了。'
          ],
          sanityChange: -5,
          clue: 'lighthouse_diary',
          choices: [
            {
              text: '继续探索',
              nextScene: 'pier_to_lighthouse',
              requirement: null
            }
          ]
        },

        pier_take_key: {
          id: 'pier_take_key',
          background: 'scenes/pier.png',
          text: [
            '你拿起钥匙，感觉到一股寒意从手心传来。',
            '钥匙上刻着一些奇怪的符号，不像是任何已知的文字。',
            '也许这把钥匙能打开灯塔的门。'
          ],
          sanityChange: 0,
          choices: [
            {
              text: '前往灯塔',
              nextScene: 'pier_to_lighthouse',
              requirement: null
            }
          ]
        },

        pier_to_lighthouse: {
          id: 'pier_to_lighthouse',
          background: 'scenes/lighthouse.png',
          text: [
            '你沿着海岸线向灯塔走去。',
            '脚下的路越来越难走，到处都是湿滑的礁石。',
            '灯塔在黑暗中矗立着，像一个沉默的巨人。',
            '你注意到灯塔的门是锁着的。'
          ],
          sanityChange: 0,
          choices: [
            {
              text: '用钥匙开门',
              nextScene: 'lighthouse_unlock',
              requirement: { item: 'rusty_key' }
            },
            {
              text: '寻找其他入口',
              nextScene: 'lighthouse_find_other',
              requirement: null
            },
            {
              text: '返回码头',
              nextScene: 'pier_arrival',
              requirement: null
            }
          ]
        },

        lighthouse_unlock: {
          id: 'lighthouse_unlock',
          background: 'scenes/lighthouse.png',
          text: [
            '你将钥匙插入锁孔，钥匙完美地契合了。',
            '随着一声沉闷的响声，门缓缓打开。',
            '一股霉味和海腥味扑面而来。',
            '你走进灯塔，发现里面比想象的要大得多。'
          ],
          sanityChange: 0,
          choices: [
            {
              text: '探索一楼',
              nextScene: 'lighthouse_ground_floor',
              requirement: null
            },
            {
              text: '上楼查看',
              nextScene: 'lighthouse_upstairs',
              requirement: null
            }
          ]
        },

        lighthouse_find_other: {
          id: 'lighthouse_find_other',
          background: 'scenes/lighthouse.png',
          text: [
            '你绕着灯塔走了一圈，寻找其他入口。',
            '在后面，你发现了一扇破损的窗户。',
            '虽然有些危险，但你可以爬进去。'
          ],
          sanityChange: 0,
          choices: [
            {
              text: '爬进窗户',
              nextScene: 'lighthouse_window',
              requirement: null
            },
            {
              text: '返回正门',
              nextScene: 'pier_to_lighthouse',
              requirement: null
            }
          ]
        },

        lighthouse_window: {
          id: 'lighthouse_window',
          background: 'scenes/lighthouse.png',
          text: [
            '你小心翼翼地爬进窗户。',
            '玻璃碎片划破了你的手臂，但伤势不重。',
            '你进入了灯塔内部。',
            '黑暗中，你隐约看到一些东西在移动...'
          ],
          sanityChange: -10,
          choices: [
            {
              text: '仔细查看',
              nextScene: 'lighthouse_look_closer',
              requirement: null
            },
            {
              text: '后退',
              nextScene: 'lighthouse_retreat',
              requirement: null
            }
          ]
        },

        lighthouse_look_closer: {
          id: 'lighthouse_look_closer',
          background: 'scenes/lighthouse.png',
          text: [
            '你靠近那些移动的影子...',
            '那只是窗帘在风中飘动。',
            '你松了一口气，但心跳仍然很快。',
            '这里太安静了，安静得让人害怕。'
          ],
          sanityChange: -5,
          choices: [
            {
              text: '继续探索',
              nextScene: 'lighthouse_ground_floor',
              requirement: null
            }
          ]
        },

        lighthouse_retreat: {
          id: 'lighthouse_retreat',
          background: 'scenes/lighthouse.png',
          text: [
            '你本能地后退了一步。',
            '你的理性告诉你，这里很危险。',
            '但你的好奇心和任务驱使你继续前进。'
          ],
          sanityChange: 0,
          choices: [
            {
              text: '鼓起勇气继续',
              nextScene: 'lighthouse_ground_floor',
              requirement: null
            },
            {
              text: '离开灯塔',
              nextScene: 'pier_arrival',
              requirement: null
            }
          ]
        },

        lighthouse_ground_floor: {
          id: 'lighthouse_ground_floor',
          background: 'scenes/lighthouse.png',
          text: [
            '灯塔的一楼是一个圆形的大厅。',
            '墙上挂着一些发黄的照片和航海图。',
            '角落里有一张破旧的桌子，上面放着一些文件。',
            '你注意到地板上有一些奇怪的痕迹...'
          ],
          sanityChange: 0,
          choices: [
            {
              text: '查看文件',
              nextScene: 'lighthouse_documents',
              requirement: null
            },
            {
              text: '检查地板痕迹',
              nextScene: 'lighthouse_floor_marks',
              requirement: null
            },
            {
              text: '上楼查看',
              nextScene: 'lighthouse_upstairs',
              requirement: null
            }
          ]
        },

        lighthouse_documents: {
          id: 'lighthouse_documents',
          background: 'scenes/lighthouse.png',
          text: [
            '你翻看桌上的文件。',
            '大部分是灯塔的日常记录，没有什么特别的。',
            '但你发现了一份被标记为"绝密"的报告：',
            '',
            '"黑水港仪式现场报告',
            '档案编号: BW-DOC-1928-082',
            '日期: 十一月十四日"',
            '',
            '"...当我们抵达潮汐洞穴时，空气中弥漫着一股腐烂的海鱼和陈年铜锈的混合恶臭..."',
            '',
            '"在祭坛中央，我们发现了一个还在跳动的、包裹着黏膜的物体。它不属于任何已知的海洋生物..."'
          ],
          sanityChange: -10,
          clue: 'ritual_report',
          choices: [
            {
              text: '继续阅读',
              nextScene: 'lighthouse_read_more',
              requirement: null
            },
            {
              text: '上楼查看',
              nextScene: 'lighthouse_upstairs',
              requirement: null
            }
          ]
        },

        lighthouse_read_more: {
          id: 'lighthouse_read_more',
          background: 'scenes/lighthouse.png',
          text: [
            '你继续阅读报告：',
            '',
            '"调查员里德在观察这些符号三分钟后开始胡言乱语，',
            '他声称自己听到了来自深渊底部的\'群星呼吸声\'。',
            '他的双眼布满血丝，指甲由于过度抓挠石壁而翻裂脱落..."',
            '',
            '你感到一阵恶心，放下了报告。',
            '这些内容太疯狂了，但你知道这是真实的。'
          ],
          sanityChange: -15,
          choices: [
            {
              text: '上楼查看',
              nextScene: 'lighthouse_upstairs',
              requirement: null
            }
          ]
        },

        lighthouse_floor_marks: {
          id: 'lighthouse_floor_marks',
          background: 'scenes/lighthouse.png',
          text: [
            '你蹲下身，仔细检查地板上的痕迹。',
            '那些不是普通的刮痕，而是某种符号。',
            '它们排列成一个圆形，中间有一个奇怪的图案。',
            '你认出来了...那是某种召唤阵。',
            '你的血液瞬间变冷。'
          ],
          sanityChange: -20,
          choices: [
            {
              text: '查看楼上',
              nextScene: 'lighthouse_upstairs',
              requirement: null
            },
            {
              text: '离开灯塔',
              nextScene: 'pier_arrival',
              requirement: null
            }
          ]
        },

        lighthouse_upstairs: {
          id: 'lighthouse_upstairs',
          background: 'scenes/lighthouse.png',
          text: [
            '你爬上螺旋楼梯，来到灯塔的顶层。',
            '这里曾经是灯塔看守人的住所。',
            '一张床，一张桌子，还有一些个人物品。',
            '在桌子上，你发现了一本日记。'
          ],
          sanityChange: 0,
          choices: [
            {
              text: '查看日记',
              nextScene: 'lighthouse_keeper_diary',
              requirement: null
            },
            {
              text: '检查窗户',
              nextScene: 'lighthouse_window_view',
              requirement: null
            }
          ]
        },

        lighthouse_keeper_diary: {
          id: 'lighthouse_keeper_diary',
          background: 'scenes/lighthouse.png',
          text: [
            '你翻开灯塔看守人的日记：',
            '',
            '"十一月三日',
            '我在镜子里看到了不属于我的眼睛。',
            '它们是黑色的，完全的黑色，没有眼白。',
            '我尖叫了，但当我再次看时，一切正常。',
            '也许我真的疯了。"',
            '',
            '"十一月十日',
            '我不能再写了。它们知道了。',
            '它们知道我在记录。我必须停下。"',
            '',
            '日记到这里就结束了。'
          ],
          sanityChange: -15,
          clue: 'keeper_diary',
          choices: [
            {
              text: '检查窗户',
              nextScene: 'lighthouse_window_view',
              requirement: null
            }
          ]
        },

        lighthouse_window_view: {
          id: 'lighthouse_window_view',
          background: 'scenes/lighthouse.png',
          text: [
            '你走到窗边，向外望去。',
            '从这里可以看到整个黑水港。',
            '月光下的海面波光粼粼，看起来很平静。',
            '但你知道，那平静之下隐藏着什么。',
            '突然，你看到海面上出现了一道绿光...'
          ],
          sanityChange: -5,
          choices: [
            {
              text: '继续观察',
              nextScene: 'lighthouse_watch',
              requirement: null
            },
            {
              text: '离开灯塔',
              nextScene: 'chapter1_end',
              requirement: null
            }
          ]
        },

        lighthouse_watch: {
          id: 'lighthouse_watch',
          background: 'scenes/lighthouse.png',
          text: [
            '你继续观察那道绿光。',
            '它越来越亮，越来越近...',
            '你意识到，那不是光，而是某种东西在发光。',
            '一个巨大的影子在海面下移动。',
            '你无法理解那是什么，你的大脑拒绝接受。',
            '你踉跄着后退，撞到了墙上。'
          ],
          sanityChange: -25,
          choices: [
            {
              text: '逃离灯塔',
              nextScene: 'chapter1_end',
              requirement: null
            },
            {
              text: '继续观察',
              nextScene: 'lighthouse_observe_more',
              requirement: { sanity: 50 }
            }
          ]
        },

        lighthouse_observe_more: {
          id: 'lighthouse_observe_more',
          background: 'scenes/lighthouse.png',
          text: [
            '你强迫自己继续观察。',
            '那个巨大的影子浮出了水面...',
            '你看到了...不，你不能描述。',
            '那不是任何已知的生物。',
            '它有着无数的触手，无数的眼睛...',
            '它看向了你...',
            '',
            '你感到一阵剧痛，然后失去了意识。'
          ],
          sanityChange: -100,
          ending: 'true',
          choices: []
        },

        chapter1_end: {
          id: 'chapter1_end',
          background: 'scenes/pier.png',
          text: [
            '你逃离了灯塔，回到了码头。',
            '你的心脏剧烈地跳动着，呼吸急促。',
            '你知道，你看到了不该看的东西。',
            '但你也知道，这只是开始。',
            '黑水港的秘密远比你想象的要深...',
            '',
            '第一章 结束'
          ],
          sanityChange: 0,
          nextChapter: 2,
          choices: [
            {
              text: '进入第二章',
              nextScene: 'village_arrival',
              requirement: null
            }
          ]
        }
      }
    },

    // ========== 第二章：渔村的低语 ==========
    {
      id: 2,
      name: '渔村的低语',
      description: '村民们似乎知道些什么...',
      startScene: 'village_arrival',
      scenes: {
        village_arrival: {
          id: 'village_arrival',
          background: 'scenes/village.png',
          music: 'bgm_game',
          text: [
            '第二天，你来到了黑水港的渔村。',
            '这里曾经是一个繁华的渔村，但现在只剩下破败的房屋和几个留守的老人。',
            '空气中弥漫着鱼腥味和某种说不出的腐臭。',
            '你决定在这里寻找更多的线索。'
          ],
          sanityChange: 0,
          choices: [
            {
              text: '与村民交谈',
              nextScene: 'village_talk',
              requirement: null
            },
            {
              text: '探索废弃房屋',
              nextScene: 'village_explore',
              requirement: null
            },
            {
              text: '前往教堂',
              nextScene: 'church_arrival',
              requirement: null
            }
          ]
        },

        village_talk: {
          id: 'village_talk',
          background: 'scenes/village.png',
          text: [
            '你找到了一个坐在海边的老人。',
            '他的眼神空洞，嘴里不停地念叨着什么。',
            '"又来了...又来了..."',
            '"它们会来的...从海底..."',
            '"别听...别听那些声音..."'
          ],
          sanityChange: -5,
          choices: [
            {
              text: '询问详情',
              nextScene: 'village_ask_more',
              requirement: null
            },
            {
              text: '离开老人',
              nextScene: 'village_arrival',
              requirement: null
            }
          ]
        },

        village_ask_more: {
          id: 'village_ask_more',
          background: 'scenes/village.png',
          text: [
            '"你听到了吗？"',
            '老人突然抓住你的手腕，力气大得惊人。',
            '"那些低语...它们在海底...在呼唤..."',
            '"不要去教堂...不要去..."',
            '"祭司...他疯了...他们都疯了..."',
            '老人松开手，继续喃喃自语。'
          ],
          sanityChange: -10,
          clue: 'villager_testimony',
          choices: [
            {
              text: '前往教堂',
              nextScene: 'church_arrival',
              requirement: null
            },
            {
              text: '探索废弃房屋',
              nextScene: 'village_explore',
              requirement: null
            }
          ]
        },

        village_explore: {
          id: 'village_explore',
          background: 'scenes/village.png',
          text: [
            '你走进一间废弃的房屋。',
            '里面布满了灰尘和蛛网。',
            '在角落里，你发现了一些被藏起来的东西。',
            '那是一个木箱，上面刻着奇怪的符号。'
          ],
          sanityChange: 0,
          choices: [
            {
              text: '打开木箱',
              nextScene: 'village_open_box',
              requirement: null
            },
            {
              text: '离开房屋',
              nextScene: 'village_arrival',
              requirement: null
            }
          ]
        },

        village_open_box: {
          id: 'village_open_box',
          background: 'scenes/village.png',
          text: [
            '你打开木箱，里面是一些古老的文件和一个小瓶子。',
            '文件上写着一些仪式的说明，但你无法完全理解。',
            '小瓶子里装着一种深紫色的液体，散发着腥臭味。',
            '你感到一阵恶心，但还是把东西收好了。'
          ],
          sanityChange: -5,
          items: ['ritual_documents', 'purple_potion'],
          choices: [
            {
              text: '前往教堂',
              nextScene: 'church_arrival',
              requirement: null
            }
          ]
        },

        church_arrival: {
          id: 'church_arrival',
          background: 'scenes/church.png',
          text: [
            '你来到了村子里的教堂。',
            '教堂看起来已经废弃很久了，彩色玻璃窗已经破碎。',
            '你推开门，走了进去。',
            '里面很暗，只有几缕阳光从破碎的窗户照进来。',
            '你注意到祭坛上有什么东西...'
          ],
          sanityChange: -5,
          choices: [
            {
              text: '走向祭坛',
              nextScene: 'church_altar',
              requirement: null
            },
            {
              text: '探索教堂其他地方',
              nextScene: 'church_explore',
              requirement: null
            }
          ]
        },

        church_altar: {
          id: 'church_altar',
          background: 'scenes/church.png',
          text: [
            '你走向祭坛，发现上面放着一本古老的书。',
            '书的封面是用某种皮革制成的，触感冰冷。',
            '你翻开书，里面写满了奇怪的文字和符号。',
            '突然，你听到了脚步声...',
            '有人来了。'
          ],
          sanityChange: -10,
          choices: [
            {
              text: '藏起来',
              nextScene: 'church_hide',
              requirement: null
            },
            {
              text: '面对来人',
              nextScene: 'church_confront',
              requirement: null
            }
          ]
        },

        church_hide: {
          id: 'church_hide',
          background: 'scenes/church.png',
          text: [
            '你迅速躲到一排长椅后面。',
            '一个穿着黑袍的人走了进来，他径直走向祭坛。',
            '他开始念诵一些你听不懂的咒语。',
            '你感到空气变得沉重，温度下降。',
            '你紧紧捂住嘴巴，不敢发出任何声音。'
          ],
          sanityChange: -15,
          choices: [
            {
              text: '继续观察',
              nextScene: 'church_watch',
              requirement: null
            },
            {
              text: '趁机离开',
              nextScene: 'church_escape',
              requirement: null
            }
          ]
        },

        church_watch: {
          id: 'church_watch',
          background: 'scenes/church.png',
          text: [
            '你继续观察那个黑袍人。',
            '他的念诵越来越快，越来越大声。',
            '突然，他停了下来，转过身...',
            '他看向了你藏身的方向。',
            '"我知道你在那里，外来者。"',
            '"不要害怕，我们只是在...迎接它们的到来。"'
          ],
          sanityChange: -20,
          choices: [
            {
              text: '现身对话',
              nextScene: 'church_talk_priest',
              requirement: null
            },
            {
              text: '逃跑',
              nextScene: 'church_run',
              requirement: null
            }
          ]
        },

        church_talk_priest: {
          id: 'church_talk_priest',
          background: 'scenes/church.png',
          text: [
            '你从藏身处走出来。',
            '"你是谁？你在做什么？"',
            '黑袍人微笑着，那笑容让你感到不安。',
            '"我是这个村子的祭司。"',
            '"我们在...等待。等待它们从海底归来。"',
            '"那本书...你看了吗？"',
            '"那是通往真相的钥匙。"'
          ],
          sanityChange: -10,
          choices: [
            {
              text: '询问更多',
              nextScene: 'church_ask_more',
              requirement: null
            },
            {
              text: '离开教堂',
              nextScene: 'chapter2_end',
              requirement: null
            }
          ]
        },

        church_ask_more: {
          id: 'church_ask_more',
          background: 'scenes/church.png',
          text: [
            '"它们是什么？"',
            '祭司的眼睛闪着异样的光芒。',
            '"它们是古老的神明，沉睡在海底。"',
            '"它们会带来知识，带来力量。"',
            '"但只有被选中的人才能承受那份真相。"',
            '"你...你听到了吗？那些低语声？"',
            '"那是它们在呼唤你。"'
          ],
          sanityChange: -25,
          choices: [
            {
              text: '接受真相',
              nextScene: 'church_accept',
              requirement: null
            },
            {
              text: '拒绝并离开',
              nextScene: 'chapter2_end',
              requirement: null
            }
          ]
        },

        church_accept: {
          id: 'church_accept',
          background: 'scenes/church.png',
          text: [
            '你感到一阵眩晕...',
            '那些声音又来了，比之前更清晰。',
            '你开始理解了...不，你不能理解。',
            '你的视野开始模糊，现实变得扭曲。',
            '祭司的声音在你耳边回响：',
            '"欢迎来到真相的世界..."'
          ],
          sanityChange: -100,
          ending: 'secret',
          choices: []
        },

        church_run: {
          id: 'church_run',
          background: 'scenes/church.png',
          text: [
            '你转身就跑。',
            '你听到祭司在身后大笑：',
            '"跑吧！但你躲不开的！"',
            '"它们已经看到你了！"',
            '你冲出教堂，拼命地跑。'
          ],
          sanityChange: -15,
          choices: [
            {
              text: '继续逃跑',
              nextScene: 'chapter2_end',
              requirement: null
            }
          ]
        },

        church_confront: {
          id: 'church_confront',
          background: 'scenes/church.png',
          text: [
            '你决定面对来人。',
            '一个穿着黑袍的人走了进来，看到你时停下了脚步。',
            '"外来者...你来这里做什么？"',
            '"我在调查失踪案。"',
            '黑袍人沉默了一会儿，然后笑了。',
            '"失踪？不，他们没有失踪。"',
            "他们只是...去了该去的地方。"
          ],
          sanityChange: -10,
          choices: [
            {
              text: '追问详情',
              nextScene: 'church_confront_more',
              requirement: null
            },
            {
              text: '离开教堂',
              nextScene: 'chapter2_end',
              requirement: null
            }
          ]
        },

        church_confront_more: {
          id: 'church_confront_more',
          background: 'scenes/church.png',
          text: [
            '"你是什么意思？"',
            '黑袍人走向祭坛，拿起那本书。',
            '"这本书里记载着通往深渊的路。"',
            '"那些人...他们只是找到了通往真相的门。"',
            '"你...你也想找到吗？"',
            '他向你伸出手。'
          ],
          sanityChange: -15,
          choices: [
            {
              text: '接受',
              nextScene: 'church_accept',
              requirement: null
            },
            {
              text: '拒绝',
              nextScene: 'chapter2_end',
              requirement: null
            }
          ]
        },

        church_escape: {
          id: 'church_escape',
          background: 'scenes/church.png',
          text: [
            '你趁黑袍人不注意，悄悄溜出了教堂。',
            '你的心跳得很快，但你安全了。',
            '你知道，这个村子隐藏着可怕的秘密。'
          ],
          sanityChange: 0,
          choices: [
            {
              text: '结束调查',
              nextScene: 'chapter2_end',
              requirement: null
            }
          ]
        },

        chapter2_end: {
          id: 'chapter2_end',
          background: 'scenes/village.png',
          text: [
            '你离开了渔村，但那些声音仍在你耳边回响。',
            '你知道，黑水港的秘密比你想象的要深得多。',
            '那些低语声，那些符号，那些仪式...',
            '一切都指向同一个方向：海底。',
            '但你还没有准备好面对那个真相。',
            '',
            '第二章 结束'
          ],
          sanityChange: 0,
          nextChapter: 3,
          choices: [
            {
              text: '进入第三章',
              nextScene: 'chapter3_start',
              requirement: null
            }
          ]
        }
      }
    }
  ],

  // 物品数据
  items: {
    rusty_key: {
      id: 'rusty_key',
      name: '生锈的钥匙',
      description: '一把锈迹斑斑的钥匙，上面刻着奇怪的符号。也许能打开灯塔的门。',
      icon: 'items/key.png'
    },
    wet_diary: {
      id: 'wet_diary',
      name: '破损的日记',
      description: '一本被海水浸湿的日记，字迹已经模糊不清。记录着一些奇怪的现象。',
      icon: 'items/diary.png'
    },
    ritual_documents: {
      id: 'ritual_documents',
      name: '仪式文件',
      description: '一些关于古老仪式的文件，上面画着奇怪的符号和图案。',
      icon: 'items/old_key.png'
    },
    purple_potion: {
      id: 'purple_potion',
      name: '紫色液体',
      description: '一瓶深紫色的液体，散发着腥臭味。不知道有什么用途。',
      icon: 'items/rune.png'
    }
  },

  // 线索数据
  clues: {
    lighthouse_diary: {
      id: 'lighthouse_diary',
      name: '灯塔看守人日记',
      description: '灯塔看守人的日记，记录了一些奇怪的现象。最后几页被撕掉了。',
      icon: 'clues/lighthouse_diary.png',
      type: 'text'
    },
    ritual_report: {
      id: 'ritual_report',
      name: '仪式现场报告',
      description: '一份标记为"绝密"的报告，描述了在潮汐洞穴发现的恐怖仪式现场。',
      icon: 'clues/ritual_scene.png',
      type: 'document'
    },
    villager_testimony: {
      id: 'villager_testimony',
      name: '村民证词',
      description: '一个疯疯癫癫的老人的证词，提到了海底的声音和即将到来的东西。',
      icon: 'clues/testimony.png',
      type: 'text'
    },
    keeper_diary: {
      id: 'keeper_diary',
      name: '看守人日记',
      description: '灯塔看守人的最后日记，记录了他在镜子里看到的不属于自己的眼睛。',
      icon: 'clues/lighthouse_diary.png',
      type: 'text'
    }
  },

  // 结局数据
  endings: {
    bad: {
      id: 'bad',
      name: '理智崩溃',
      title: '理智崩溃',
      subtitle: '你无法承受这些恐怖的真相...',
      description: '那些来自深渊的低语声压垮了你的理智。你无法理解那些不应该被理解的东西，你的大脑在恐惧中崩溃了。你回到了现实世界，但你已经不再是你自己了。',
      background: 'endings/bad_bg.png',
      cg: 'endings/bad_cg.png'
    },
    true: {
      id: 'true',
      name: '深渊的凝视',
      title: '深渊的凝视',
      subtitle: '你直面了恐惧...',
      description: '你选择了直面那些来自深渊的存在。你的眼睛看到了不应该看到的东西，你的大脑理解了不应该理解的真相。你获得了知识，但代价是你的理智永远地改变了。',
      background: 'endings/true_bg.png',
      cg: 'endings/true_cg.png'
    },
    secret: {
      id: 'secret',
      name: '疯狂的真相',
      title: '疯狂的真相',
      subtitle: '你揭开了真相...',
      description: '你揭开了黑水港的秘密，发现了那些低语的来源。但真相并不美好，它揭示了一个更加恐怖的现实——我们所知道的世界只是一个更大、更可怕存在的冰山一角。',
      background: 'endings/secret_bg.png',
      cg: 'endings/secret_cg.png'
    },
    good: {
      id: 'good',
      name: '永恒的寂静',
      title: '永恒的寂静',
      subtitle: '你选择了沉默...',
      description: '在深渊的边缘，你选择了退缩。那些低语声渐渐远去，但你知道，它们永远不会真正消失。你回到了现实世界，但你的眼神已经不同了——那里有着无法言说的恐惧和理解。',
      background: 'endings/good_bg.png',
      cg: 'endings/good_cg.png'
    }
  },

  // 音效触发
  sounds: {
    whisper: {
      name: '低语声',
      file: 'whisper.mp3',
      volume: 0.5,
      loop: false
    },
    heartbeat: {
      name: '心跳',
      file: 'heartbeat.mp3',
      volume: 0.7,
      loop: true
    },
    door_creak: {
      name: '门吱呀声',
      file: 'door_creak.mp3',
      volume: 0.6,
      loop: false
    }
  }
};

module.exports = storyData;