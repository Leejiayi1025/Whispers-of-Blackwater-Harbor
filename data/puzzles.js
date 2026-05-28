// data/puzzles.js - 谜题数据

const puzzleData = {
  // 谜题类型
  types: {
    PASSWORD: 'password',      // 密码锁
    COMBINATION: 'combination', // 物品组合
    RIDDLE: 'riddle',          // 谜语
    SYMBOL: 'symbol',          // 符号排列
    SEQUENCE: 'sequence'       // 顺序谜题
  },

  // 谜题列表
  puzzles: {
    // ========== 第一章谜题 ==========

    // 码头箱子密码
    pier_box_password: {
      id: 'pier_box_password',
      name: '码头箱子',
      type: 'password',
      description: '箱子上有一个四位数密码锁，旁边刻着一些模糊的数字...',
      hint: '看看码头上有多少根柱子...',
      background: 'scenes/pier.png',
      // 密码：根据场景中的线索
      answer: '1928',
      attempts: 0,
      maxAttempts: 5,
      reward: {
        items: ['rusty_key'],
        clue: 'pier_note',
        sanityChange: 0
      },
      penalty: {
        sanityChange: -10,
        message: '你感到一阵头痛，也许不该强行破解...'
      },
      // 密码提示线索
      clues: [
        '码头边有4根生锈的铁柱',
        '每根柱子上都刻着一个数字：1、9、2、8',
        '这看起来像是一个年份...'
      ]
    },

    // 灯塔机关
    lighthouse_mechanism: {
      id: 'lighthouse_mechanism',
      name: '灯塔机关',
      type: 'symbol',
      description: '灯塔底层有一个奇怪的机关，上面有四个符号槽位。',
      hint: '日记中提到了"海浪、月亮、锚、鱼"四个符号...',
      background: 'scenes/lighthouse.png',
      // 符号顺序
      answer: ['wave', 'moon', 'anchor', 'fish'],
      attempts: 0,
      maxAttempts: 3,
      reward: {
        items: ['lighthouse_key'],
        clue: 'mechanism_note',
        sanityChange: -5
      },
      penalty: {
        sanityChange: -20,
        message: '机关发出刺耳的声音，你感到理智在流失...'
      },
      symbols: [
        { id: 'wave', name: '海浪', icon: '🌊' },
        { id: 'moon', name: '月亮', icon: '🌙' },
        { id: 'anchor', name: '锚', icon: '⚓' },
        { id: 'fish', name: '鱼', icon: '🐟' },
        { id: 'star', name: '星星', icon: '⭐' },
        { id: 'eye', name: '眼睛', icon: '👁️' }
      ],
      clues: [
        '墙上刻着四幅图案：海浪、月亮、锚、鱼',
        '图案下方有一行小字："按顺序排列，门将开启"',
        '顺序似乎是按照潮汐的规律...'
      ]
    },

    // ========== 第二章谜题 ==========

    // 渔民的谜语
    villager_riddle: {
      id: 'villager_riddle',
      name: '渔民的谜语',
      type: 'riddle',
      description: '疯疯癫癫的老人问你一个问题：',
      riddle: '"我有城市，但没有房子；\n我有山脉，但没有树木；\n我有水，但没有鱼；\n我有森林，但没有动物。\n我是什么？"',
      hint: '想想你面前的东西...',
      background: 'scenes/village.png',
      answer: '地图',
      attempts: 0,
      maxAttempts: 3,
      reward: {
        items: ['old_map'],
        clue: 'riddle_answer',
        sanityChange: 5
      },
      penalty: {
        sanityChange: -15,
        message: '老人摇摇头："你不懂...你什么都不懂..."'
      },
      clues: [
        '老人手里拿着一张泛黄的纸',
        '那张纸上画着一些线条和标记',
        '也许答案就在他手中...'
      ]
    },

    // 教堂地下通道
    church_passage: {
      id: 'church_passage',
      name: '教堂地下通道',
      type: 'combination',
      description: '祭坛后面有一扇石门，门上有两个凹槽。',
      hint: '需要两样东西才能打开...',
      background: 'scenes/church.png',
      // 需要的物品
      requiredItems: ['ritual_documents', 'purple_potion'],
      attempts: 0,
      maxAttempts: 1,
      reward: {
        items: ['ancient_key'],
        clue: 'passage_secret',
        sanityChange: -10,
        unlockScene: 'underground_passage'
      },
      penalty: {
        sanityChange: 0,
        message: '石门纹丝不动，也许需要什么东西...'
      },
      clues: [
        '一个凹槽是方形的，像是放文件的地方',
        '另一个凹槽是圆形的，像是放瓶子的地方',
        '你在废弃房屋里找到了一些东西...'
      ]
    },

    // 深渊密码筒
    abyss_cipher: {
      id: 'abyss_cipher',
      name: '深渊密码筒',
      type: 'sequence',
      description: '你发现了一个古老的密码筒，上面有五个转盘，每个转盘上有不同的符号。',
      hint: '按照"深渊之歌"的顺序转动...',
      background: 'scenes/church.png',
      // 转盘符号
      wheels: [
        ['☽', '★', '◎', '△'],
        ['♠', '♦', '♣', '♥'],
        ['α', 'β', 'γ', 'δ'],
        ['⊕', '⊗', '⊘', '⊙'],
        ['∇', '∂', '∞', '≡']
      ],
      answer: ['◎', '♠', 'γ', '⊗', '∞'],
      attempts: 0,
      maxAttempts: 5,
      reward: {
        items: ['elder_scroll'],
        clue: 'cipher_content',
        sanityChange: -20,
        ending: 'secret'
      },
      penalty: {
        sanityChange: -30,
        message: '密码筒发出诡异的光芒，你的理智受到严重侵蚀...'
      },
      clues: [
        '墙上刻着一首诗："圆中之圆，黑中之黑，三中之三，环中之环，永恒之永恒"',
        '每个描述对应一个符号的特征',
        '也许可以从符号的形状推断...'
      ]
    },

    // 祭坛仪式
    altar_ritual: {
      id: 'altar_ritual',
      name: '祭坛仪式',
      type: 'combination',
      description: '祭坛中央有一个凹陷，周围有五个烛台。你需要正确摆放物品并点燃蜡烛。',
      hint: '按照仪式文件的指示进行...',
      background: 'scenes/church.png',
      requiredItems: ['ritual_documents', 'purple_potion', 'ancient_key'],
      attempts: 0,
      maxAttempts: 1,
      reward: {
        items: [],
        clue: 'ritual_success',
        sanityChange: -50,
        ending: 'true'
      },
      penalty: {
        sanityChange: -100,
        message: '仪式失败，黑暗吞噬了你...'
      },
      steps: [
        '将仪式文件放在祭坛中央',
        '将紫色液体倒入凹槽',
        '用古老钥匙划出符号',
        '点燃五根蜡烛',
        '念出咒语...'
      ],
      clues: [
        '仪式文件上画着详细的步骤图',
        '每个步骤都有特定的顺序',
        '一旦开始就不能停止...'
      ]
    }
  },

  // 获取谜题
  getPuzzle(puzzleId) {
    return this.puzzles[puzzleId] || null;
  },

  // 检查密码谜题答案
  checkPasswordAnswer(puzzleId, answer) {
    const puzzle = this.puzzles[puzzleId];
    if (!puzzle) return false;

    puzzle.attempts++;

    if (answer === puzzle.answer) {
      return true;
    }

    return false;
  },

  // 检查符号谜题答案
  checkSymbolAnswer(puzzleId, answer) {
    const puzzle = this.puzzles[puzzleId];
    if (!puzzle) return false;

    puzzle.attempts++;

    if (JSON.stringify(answer) === JSON.stringify(puzzle.answer)) {
      return true;
    }

    return false;
  },

  // 检查谜语答案
  checkRiddleAnswer(puzzleId, answer) {
    const puzzle = this.puzzles[puzzleId];
    if (!puzzle) return false;

    puzzle.attempts++;

    // 模糊匹配
    const normalizedAnswer = answer.trim().toLowerCase();
    const normalizedCorrect = puzzle.answer.toLowerCase();

    return normalizedAnswer === normalizedCorrect ||
           normalizedAnswer.includes(normalizedCorrect) ||
           normalizedCorrect.includes(normalizedAnswer);
  },

  // 检查物品组合
  checkCombination(puzzleId, items) {
    const puzzle = this.puzzles[puzzleId];
    if (!puzzle) return false;

    puzzle.attempts++;

    const required = puzzle.requiredItems;
    const hasAll = required.every(item => items.includes(item));

    return hasAll;
  },

  // 检查顺序谜题
  checkSequenceAnswer(puzzleId, answer) {
    const puzzle = this.puzzles[puzzleId];
    if (!puzzle) return false;

    puzzle.attempts++;

    if (JSON.stringify(answer) === JSON.stringify(puzzle.answer)) {
      return true;
    }

    return false;
  },

  // 获取谜题提示
  getHint(puzzleId) {
    const puzzle = this.puzzles[puzzleId];
    if (!puzzle) return null;

    // 返回主要提示
    return puzzle.hint;
  },

  // 获取谜题线索
  getClues(puzzleId) {
    const puzzle = this.puzzles[puzzleId];
    if (!puzzle) return [];

    return puzzle.clues;
  },

  // 检查是否超过尝试次数
  isMaxAttemptsReached(puzzleId) {
    const puzzle = this.puzzles[puzzleId];
    if (!puzzle) return false;

    return puzzle.attempts >= puzzle.maxAttempts;
  },

  // 重置谜题
  resetPuzzle(puzzleId) {
    const puzzle = this.puzzles[puzzleId];
    if (puzzle) {
      puzzle.attempts = 0;
    }
  },

  // 获取奖励
  getReward(puzzleId) {
    const puzzle = this.puzzles[puzzleId];
    if (!puzzle) return null;

    return puzzle.reward;
  },

  // 获取惩罚
  getPenalty(puzzleId) {
    const puzzle = this.puzzles[puzzleId];
    if (!puzzle) return null;

    return puzzle.penalty;
  }
};

module.exports = puzzleData;