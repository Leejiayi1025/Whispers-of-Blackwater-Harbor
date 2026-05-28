// app.js
App({
  onLaunch() {
    // 初始化游戏数据
    this.initGameData();
  },

  onShow() {
    // 小程序从后台进入前台时触发
    if (this.globalData && this.globalData.gameState && this.globalData.gameState.isPlaying) {
      // 显示暂停界面
      this.showPauseMenu();
    }
  },

  onHide() {
    // 小程序从前台进入后台时触发
    if (this.globalData && this.globalData.gameState && this.globalData.gameState.isPlaying) {
      this.globalData.gameState.isPaused = true;
      this.autoSave();
    }
  },

  globalData: {
    // 游戏状态
    gameState: {
      isPlaying: false,
      isPaused: false,
      currentChapter: 0,
      sanity: 100,
      inventory: [],
      clues: [],
      saveSlots: [],
      settings: {
        brightness: 50,
        musicVolume: 50,
        sfxVolume: 50,
        isMuted: false,
        touchSensitivity: 50,
        autoSave: true,
        showHints: true
      }
    },
    // 游戏配置
    gameConfig: {
      version: '1.0.0',
      maxSanity: 100,
      maxInventorySlots: 8,
      maxSaveSlots: 6,
      chapters: [
        { id: 1, name: '死寂的码头', description: '一切从这里开始...' },
        { id: 2, name: '渔村的低语', description: '村民们似乎知道些什么...' },
        { id: 3, name: '深渊的呼唤', description: '那些声音越来越清晰了...' },
        { id: 4, name: '最后的仪式', description: '一切都将结束...' }
      ],
      endings: [
        { id: 1, name: '永恒的寂静', description: '你选择了沉默...' },
        { id: 2, name: '深渊的凝视', description: '你直面了恐惧...' },
        { id: 3, name: '疯狂的真相', description: '你揭开了真相...' }
      ]
    }
  },

  initGameData() {
    // 从本地存储加载游戏数据
    try {
      const savedData = wx.getStorageSync('gameData');
      if (savedData) {
        const parsed = JSON.parse(savedData);
        // 合并数据，确保所有字段都存在
        this.globalData.gameState = {
          ...this.globalData.gameState,
          ...parsed,
          settings: { ...this.globalData.gameState.settings, ...(parsed.settings || {}) }
        };
      }
    } catch (e) {
      console.error('Failed to load game data:', e);
    }
  },

  saveGameData() {
    // 保存游戏数据到本地存储
    try {
      wx.setStorageSync('gameData', JSON.stringify(this.globalData.gameState));
    } catch (e) {
      console.error('Failed to save game data:', e);
    }
  },

  autoSave() {
    // 自动存档
    if (this.globalData.gameState.settings.autoSave) {
      this.saveGameData();
    }
  },

  showPauseMenu() {
    // 显示暂停菜单
    const pages = getCurrentPages();
    const currentPage = pages[pages.length - 1];
    if (currentPage && currentPage.showPauseMenu) {
      currentPage.showPauseMenu();
    }
  },

  updateSanity(value) {
    // 更新理智值
    this.globalData.gameState.sanity = Math.max(0, Math.min(100, value));
    this.saveGameData();
  },

  addToInventory(item) {
    // 添加物品到物品栏
    if (this.globalData.gameState.inventory.length < this.globalData.gameConfig.maxInventorySlots) {
      this.globalData.gameState.inventory.push(item);
      this.saveGameData();
      return true;
    }
    return false;
  },

  removeFromInventory(itemId) {
    // 从物品栏移除物品
    const index = this.globalData.gameState.inventory.findIndex(item => item.id === itemId);
    if (index > -1) {
      this.globalData.gameState.inventory.splice(index, 1);
      this.saveGameData();
      return true;
    }
    return false;
  },

  addClue(clue) {
    // 添加线索
    this.globalData.gameState.clues.push(clue);
    this.saveGameData();
  },

  saveGame(slotIndex) {
    // 保存游戏到指定槽位
    const saveData = {
      timestamp: Date.now(),
      chapter: this.globalData.gameState.currentChapter,
      sanity: this.globalData.gameState.sanity,
      inventory: [...this.globalData.gameState.inventory],
      clues: [...this.globalData.gameState.clues],
      gameState: JSON.parse(JSON.stringify(this.globalData.gameState))
    };

    this.globalData.gameState.saveSlots[slotIndex] = saveData;
    this.saveGameData();
  },

  loadGame(slotIndex) {
    // 从指定槽位加载游戏
    const saveData = this.globalData.gameState.saveSlots[slotIndex];
    if (saveData) {
      this.globalData.gameState = saveData.gameState;
      this.globalData.gameState.saveSlots[slotIndex] = saveData;
      this.saveGameData();
      return true;
    }
    return false;
  },

  deleteSave(slotIndex) {
    // 删除存档
    this.globalData.gameState.saveSlots[slotIndex] = null;
    this.saveGameData();
  },

  hasSaveData() {
    // 检查是否有存档数据
    return this.globalData.gameState.saveSlots.some(slot => slot !== null);
  },

  startNewGame() {
    // 开始新游戏
    this.globalData.gameState.isPlaying = true;
    this.globalData.gameState.isPaused = false;
    this.globalData.gameState.currentChapter = 1;
    this.globalData.gameState.sanity = 100;
    this.globalData.gameState.inventory = [];
    this.globalData.gameState.clues = [];
    this.saveGameData();
  },

  exitGame() {
    // 退出游戏
    this.globalData.gameState.isPlaying = false;
    this.globalData.gameState.isPaused = false;
    this.saveGameData();
  }
});