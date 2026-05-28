// pages/puzzle/puzzle.js - 谜题界面逻辑
const app = getApp();
const puzzleData = require('../../data/puzzles');

Page({
  data: {
    // 谜题数据
    puzzleId: '',
    puzzleName: '',
    puzzleType: '',
    description: '',
    background: '',
    riddle: '',

    // 用户输入
    userInput: '',

    // 符号谜题
    symbolSlots: [null, null, null, null],
    availableSymbols: [],
    selectedSymbol: null,

    // 物品组合
    combinationSlots: [],
    availableItems: [],

    // 顺序谜题
    wheels: [],
    currentSequence: [],

    // 线索
    clues: [],
    currentClue: '',
    showClues: false,

    // 尝试次数
    remainingAttempts: 0,
    maxAttempts: 0,

    // 结果
    showResult: false,
    resultIcon: '',
    resultTitle: '',
    resultMessage: '',
    reward: null
  },

  onLoad(options) {
    const puzzleId = options.id;

    if (!puzzleId) {
      wx.showToast({ title: '谜题ID无效', icon: 'none' });
      wx.navigateBack();
      return;
    }

    this.loadPuzzle(puzzleId);
  },

  // 加载谜题
  loadPuzzle(puzzleId) {
    const puzzle = puzzleData.getPuzzle(puzzleId);

    if (!puzzle) {
      wx.showToast({ title: '谜题不存在', icon: 'none' });
      wx.navigateBack();
      return;
    }

    const baseData = {
      puzzleId: puzzleId,
      puzzleName: puzzle.name,
      puzzleType: puzzle.type,
      description: puzzle.description,
      background: `/images/${puzzle.background}`,
      remainingAttempts: puzzle.maxAttempts - puzzle.attempts,
      maxAttempts: puzzle.maxAttempts,
      clues: puzzle.clues || [],
      currentClue: puzzle.clues ? puzzle.clues[0] : ''
    };

    // 根据谜题类型设置特定数据
    switch (puzzle.type) {
      case 'password':
        this.setData({
          ...baseData,
          userInput: ''
        });
        break;

      case 'symbol':
        this.setData({
          ...baseData,
          symbolSlots: [null, null, null, null],
          availableSymbols: puzzle.symbols || [],
          selectedSymbol: null
        });
        break;

      case 'riddle':
        this.setData({
          ...baseData,
          riddle: puzzle.riddle,
          userInput: ''
        });
        break;

      case 'combination':
        const gameState = app.globalData.gameState;
        const inventory = gameState.inventory || [];
        const requiredItems = puzzle.requiredItems || [];

        this.setData({
          ...baseData,
          combinationSlots: requiredItems.map(() => null),
          availableItems: inventory.filter(item => requiredItems.includes(item.id))
        });
        break;

      case 'sequence':
        const wheels = puzzle.wheels || [];
        this.setData({
          ...baseData,
          wheels: wheels,
          currentSequence: wheels.map(() => '?')
        });
        break;
    }
  },

  // 密码输入
  onPasswordInput(e) {
    this.setData({ userInput: e.detail.value });
  },

  // 谜语输入
  onRiddleInput(e) {
    this.setData({ userInput: e.detail.value });
  },

  // 符号槽位点击
  onSymbolSlotTap(e) {
    const { index } = e.currentTarget.dataset;
    const { symbolSlots, selectedSymbol, availableSymbols } = this.data;

    if (selectedSymbol) {
      // 放置符号
      const symbol = availableSymbols.find(s => s.id === selectedSymbol);
      if (symbol) {
        symbolSlots[index] = symbol;
        this.setData({
          symbolSlots: symbolSlots,
          selectedSymbol: null
        });
      }
    } else if (symbolSlots[index]) {
      // 移除符号
      symbolSlots[index] = null;
      this.setData({ symbolSlots: symbolSlots });
    }
  },

  // 符号选择
  onSymbolChoiceTap(e) {
    const { symbol } = e.currentTarget.dataset;
    this.setData({ selectedSymbol: symbol.id });
  },

  // 物品组合点击
  onCombinationItemTap(e) {
    const { item } = e.currentTarget.dataset;
    const { combinationSlots, availableItems } = this.data;

    // 找到空槽位
    const emptyIndex = combinationSlots.findIndex(slot => slot === null);

    if (emptyIndex !== -1) {
      combinationSlots[emptyIndex] = item;
      this.setData({ combinationSlots: combinationSlots });
    }
  },

  // 转盘点击
  onWheelTap(e) {
    const { index } = e.currentTarget.dataset;
    // 默认上移
    this.onWheelUp(e);
  },

  // 转盘上移
  onWheelUp(e) {
    const { index } = e.currentTarget.dataset;
    const { wheels, currentSequence } = this.data;
    const wheel = wheels[index];

    if (!wheel) return;

    const currentIndex = wheel.indexOf(currentSequence[index]);
    const nextIndex = (currentIndex + 1) % wheel.length;

    currentSequence[index] = wheel[nextIndex];
    this.setData({ currentSequence: currentSequence });
  },

  // 转盘下移
  onWheelDown(e) {
    const { index } = e.currentTarget.dataset;
    const { wheels, currentSequence } = this.data;
    const wheel = wheels[index];

    if (!wheel) return;

    const currentIndex = wheel.indexOf(currentSequence[index]);
    const prevIndex = (currentIndex - 1 + wheel.length) % wheel.length;

    currentSequence[index] = wheel[prevIndex];
    this.setData({ currentSequence: currentSequence });
  },

  // 提交答案
  onSubmit() {
    const { puzzleId, puzzleType, userInput, symbolSlots, combinationSlots, currentSequence } = this.data;

    let isCorrect = false;

    switch (puzzleType) {
      case 'password':
        isCorrect = puzzleData.checkPasswordAnswer(puzzleId, userInput);
        break;

      case 'symbol':
        const symbolAnswer = symbolSlots.filter(s => s !== null).map(s => s.id);
        isCorrect = puzzleData.checkSymbolAnswer(puzzleId, symbolAnswer);
        break;

      case 'riddle':
        isCorrect = puzzleData.checkRiddleAnswer(puzzleId, userInput);
        break;

      case 'combination':
        const items = combinationSlots.filter(i => i !== null).map(i => i.id);
        isCorrect = puzzleData.checkCombination(puzzleId, items);
        break;

      case 'sequence':
        const sequenceAnswer = currentSequence.filter(s => s !== '?');
        isCorrect = puzzleData.checkSequenceAnswer(puzzleId, sequenceAnswer);
        break;
    }

    // 更新剩余尝试次数
    const puzzle = puzzleData.getPuzzle(puzzleId);
    this.setData({
      remainingAttempts: puzzle.maxAttempts - puzzle.attempts
    });

    if (isCorrect) {
      this.onPuzzleSuccess();
    } else if (puzzleData.isMaxAttemptsReached(puzzleId)) {
      this.onPuzzleFailed();
    } else {
      this.onWrongAnswer();
    }
  },

  // 谜题成功
  onPuzzleSuccess() {
    const { puzzleId } = this.data;
    const reward = puzzleData.getReward(puzzleId);
    const puzzle = puzzleData.getPuzzle(puzzleId);

    // 应用奖励
    if (reward) {
      const gameState = app.globalData.gameState;

      // 添加物品
      if (reward.items) {
        reward.items.forEach(itemId => {
          // 从物品数据中获取物品信息
          const itemData = {
            id: itemId,
            name: itemId,
            icon: `/images/items/${itemId}.png`,
            description: '一个有用的物品'
          };

          if (!gameState.inventory.some(i => i.id === itemId)) {
            gameState.inventory.push({
              ...itemData,
              isNew: true,
              acquiredTime: Date.now()
            });
          }
        });
      }

      // 理智值变化
      if (reward.sanityChange) {
        gameState.sanity = Math.max(0, Math.min(100, gameState.sanity + reward.sanityChange));
      }

      app.saveGameData();
    }

    this.setData({
      showResult: true,
      resultIcon: '✅',
      resultTitle: '解谜成功！',
      resultMessage: '你成功解开了这个谜题。',
      reward: reward
    });
  },

  // 谜题失败
  onPuzzleFailed() {
    const { puzzleId } = this.data;
    const penalty = puzzleData.getPenalty(puzzleId);

    // 应用惩罚
    if (penalty) {
      const gameState = app.globalData.gameState;

      if (penalty.sanityChange) {
        gameState.sanity = Math.max(0, gameState.sanity + penalty.sanityChange);
      }

      app.saveGameData();
    }

    this.setData({
      showResult: true,
      resultIcon: '❌',
      resultTitle: '解谜失败',
      resultMessage: penalty ? penalty.message : '你未能解开这个谜题。',
      reward: null
    });
  },

  // 答案错误
  onWrongAnswer() {
    wx.showToast({
      title: '答案不正确，请重试',
      icon: 'none',
      duration: 2000
    });
  },

  // 显示提示
  onShowHint() {
    const { puzzleId } = this.data;
    const hint = puzzleData.getHint(puzzleId);

    if (hint) {
      // 消耗理智值获取提示
      const gameState = app.globalData.gameState;
      if (gameState.sanity > 5) {
        gameState.sanity -= 5;
        app.saveGameData();

        wx.showModal({
          title: '提示',
          content: hint,
          showCancel: false,
          confirmText: '知道了'
        });
      } else {
        wx.showToast({
          title: '理智值不足，无法获取提示',
          icon: 'none'
        });
      }
    }
  },

  // 显示线索
  onShowClues() {
    this.setData({ showClues: !this.data.showClues });
  },

  // 关闭结果
  onCloseResult() {
    const { reward } = this.data;

    if (reward && reward.ending) {
      // 跳转到结局
      wx.redirectTo({
        url: `/pages/ending/ending?type=${reward.ending}`
      });
    } else if (reward && reward.unlockScene) {
      // 跳转到新场景
      wx.redirectTo({
        url: `/pages/game/game?scene=${reward.unlockScene}`
      });
    } else {
      // 返回游戏
      wx.navigateBack();
    }
  },

  // 返回
  onBack() {
    wx.showModal({
      title: '放弃谜题',
      content: '确定要放弃这个谜题吗？',
      success: (res) => {
        if (res.confirm) {
          wx.navigateBack();
        }
      }
    });
  }
});