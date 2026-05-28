// utils/game.js - 游戏引擎工具函数

const app = getApp();
const util = require('./util');

/**
 * 游戏状态管理器
 */
const gameStateManager = {
  /**
   * 初始化游戏状态
   */
  initGameState() {
    const defaultState = {
      isPlaying: false,
      isPaused: false,
      currentChapter: 1,
      currentScene: 1,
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
      },
      progress: {
        chaptersCompleted: [],
        puzzlesSolved: [],
        endingsUnlocked: [],
        achievements: []
      },
      statistics: {
        playTime: 0,
        deaths: 0,
        cluesFound: 0,
        itemsCollected: 0,
        puzzlesAttempted: 0
      }
    };

    // 从本地存储加载
    const savedState = util.getStorage('gameState');

    if (savedState) {
      // 合并保存的状态和默认状态
      app.globalData.gameState = {
        ...defaultState,
        ...savedState,
        settings: { ...defaultState.settings, ...savedState.settings },
        progress: { ...defaultState.progress, ...savedState.progress },
        statistics: { ...defaultState.statistics, ...savedState.statistics }
      };
    } else {
      app.globalData.gameState = defaultState;
    }

    return app.globalData.gameState;
  },

  /**
   * 保存游戏状态
   */
  saveGameState() {
    try {
      util.setStorage('gameState', app.globalData.gameState);
      return true;
    } catch (e) {
      console.error('保存游戏状态失败:', e);
      return false;
    }
  },

  /**
   * 获取游戏状态
   */
  getGameState() {
    return app.globalData.gameState;
  },

  /**
   * 更新游戏状态
   */
  updateGameState(updates) {
    app.globalData.gameState = {
      ...app.globalData.gameState,
      ...updates
    };
    this.saveGameState();
  },

  /**
   * 重置游戏状态
   */
  resetGameState() {
    this.initGameState();
    this.saveGameState();
  }
};

/**
 * 理智值管理器
 */
const sanityManager = {
  /**
   * 获取当前理智值
   */
  getSanity() {
    return app.globalData.gameState.sanity || 100;
  },

  /**
   * 设置理智值
   */
  setSanity(value) {
    const sanity = util.clamp(value, 0, 100);
    app.globalData.gameState.sanity = sanity;
    gameStateManager.saveGameState();

    // 触发理智值变化事件
    this.onSanityChange(sanity);

    return sanity;
  },

  /**
   * 增加理智值
   */
  increaseSanity(amount) {
    const currentSanity = this.getSanity();
    return this.setSanity(currentSanity + amount);
  },

  /**
   * 减少理智值
   */
  decreaseSanity(amount) {
    const currentSanity = this.getSanity();
    return this.setSanity(currentSanity - amount);
  },

  /**
   * 理智值变化事件
   */
  onSanityChange(sanity) {
    // 检查理智值状态
    if (sanity <= 0) {
      this.onSanityDepleted();
    } else if (sanity < 30) {
      this.onLowSanity();
    }
  },

  /**
   * 理智值耗尽事件
   */
  onSanityDepleted() {
    console.log('理智值耗尽');
    // 触发坏结局
  },

  /**
   * 低理智值事件
   */
  onLowSanity() {
    console.log('理智值过低');
    // 显示警告
  },

  /**
   * 获取理智值状态
   */
  getSanityStatus() {
    const sanity = this.getSanity();

    if (sanity > 70) {
      return { level: 'normal', description: '正常', color: '#ffb3ad' };
    } else if (sanity > 30) {
      return { level: 'warning', description: '警告', color: '#A68B67' };
    } else {
      return { level: 'danger', description: '危险', color: '#7A1616' };
    }
  }
};

/**
 * 物品管理器
 */
const inventoryManager = {
  /**
   * 获取物品栏
   */
  getInventory() {
    return app.globalData.gameState.inventory || [];
  },

  /**
   * 添加物品
   */
  addItem(item) {
    const inventory = this.getInventory();

    if (inventory.length >= 8) {
      return { success: false, message: '物品栏已满' };
    }

    // 检查是否已存在
    if (inventory.some(i => i.id === item.id)) {
      return { success: false, message: '物品已存在' };
    }

    inventory.push({
      ...item,
      isNew: true,
      acquiredTime: Date.now()
    });

    app.globalData.gameState.inventory = inventory;
    gameStateManager.saveGameState();

    return { success: true, message: '物品已添加' };
  },

  /**
   * 移除物品
   */
  removeItem(itemId) {
    const inventory = this.getInventory();
    const index = inventory.findIndex(item => item.id === itemId);

    if (index === -1) {
      return { success: false, message: '物品不存在' };
    }

    inventory.splice(index, 1);
    app.globalData.gameState.inventory = inventory;
    gameStateManager.saveGameState();

    return { success: true, message: '物品已移除' };
  },

  /**
   * 获取物品
   */
  getItem(itemId) {
    const inventory = this.getInventory();
    return inventory.find(item => item.id === itemId);
  },

  /**
   * 检查是否有物品
   */
  hasItem(itemId) {
    return this.getItem(itemId) !== undefined;
  },

  /**
   * 组合物品
   */
  combineItems(item1Id, item2Id) {
    const item1 = this.getItem(item1Id);
    const item2 = this.getItem(item2Id);

    if (!item1 || !item2) {
      return { success: false, message: '物品不存在' };
    }

    // 这里应该检查组合规则
    // 暂时返回失败
    return { success: false, message: '这两个物品无法组合' };
  },

  /**
   * 标记物品为已读
   */
  markItemAsRead(itemId) {
    const inventory = this.getInventory();
    const item = inventory.find(i => i.id === itemId);

    if (item) {
      item.isNew = false;
      app.globalData.gameState.inventory = inventory;
      gameStateManager.saveGameState();
    }
  }
};

/**
 * 线索管理器
 */
const clueManager = {
  /**
   * 获取线索列表
   */
  getClues() {
    return app.globalData.gameState.clues || [];
  },

  /**
   * 添加线索
   */
  addClue(clue) {
    const clues = this.getClues();

    // 检查是否已存在
    if (clues.some(c => c.id === clue.id)) {
      return { success: false, message: '线索已存在' };
    }

    clues.push({
      ...clue,
      isNew: true,
      discoveredTime: Date.now()
    });

    app.globalData.gameState.clues = clues;
    gameStateManager.saveGameState();

    return { success: true, message: '线索已添加' };
  },

  /**
   * 获取线索
   */
  getClue(clueId) {
    const clues = this.getClues();
    return clues.find(clue => clue.id === clueId);
  },

  /**
   * 检查是否有线索
   */
  hasClue(clueId) {
    return this.getClue(clueId) !== undefined;
  },

  /**
   * 标记线索为已读
   */
  markClueAsRead(clueId) {
    const clues = this.getClues();
    const clue = clues.find(c => c.id === clueId);

    if (clue) {
      clue.isNew = false;
      app.globalData.gameState.clues = clues;
      gameStateManager.saveGameState();
    }
  },

  /**
   * 获取新线索数量
   */
  getNewClueCount() {
    const clues = this.getClues();
    return clues.filter(clue => clue.isNew).length;
  }
};

/**
 * 存档管理器
 */
const saveManager = {
  /**
   * 获取存档列表
   */
  getSaveSlots() {
    return app.globalData.gameState.saveSlots || [];
  },

  /**
   * 保存游戏
   */
  saveGame(slotIndex) {
    const gameState = app.globalData.gameState;
    const saveData = {
      timestamp: Date.now(),
      saveTime: util.formatDate(new Date()),
      chapterId: gameState.currentChapter,
      sceneId: gameState.currentScene,
      sanity: gameState.sanity,
      inventory: [...gameState.inventory],
      clues: [...gameState.clues],
      progress: { ...gameState.progress },
      statistics: { ...gameState.statistics },
      gameState: util.deepClone(gameState)
    };

    if (!gameState.saveSlots) {
      gameState.saveSlots = [];
    }

    gameState.saveSlots[slotIndex] = saveData;
    gameStateManager.saveGameState();

    return { success: true, message: '存档成功' };
  },

  /**
   * 读取存档
   */
  loadGame(slotIndex) {
    const gameState = app.globalData.gameState;
    const saveData = gameState.saveSlots[slotIndex];

    if (!saveData) {
      return { success: false, message: '存档不存在' };
    }

    // 恢复游戏状态
    app.globalData.gameState = {
      ...saveData.gameState,
      saveSlots: gameState.saveSlots
    };

    gameStateManager.saveGameState();

    return { success: true, message: '读档成功' };
  },

  /**
   * 删除存档
   */
  deleteSave(slotIndex) {
    const gameState = app.globalData.gameState;

    if (gameState.saveSlots) {
      gameState.saveSlots[slotIndex] = null;
    }

    gameStateManager.saveGameState();

    return { success: true, message: '存档已删除' };
  },

  /**
   * 检查是否有存档
   */
  hasSaveData() {
    const saveSlots = this.getSaveSlots();
    return saveSlots.some(slot => slot !== null);
  },

  /**
   * 获取最新存档
   */
  getLatestSave() {
    const saveSlots = this.getSaveSlots();
    const filledSlots = saveSlots.filter(slot => slot !== null);

    if (filledSlots.length === 0) {
      return null;
    }

    return filledSlots.sort((a, b) => b.timestamp - a.timestamp)[0];
  }
};

/**
 * 场景管理器
 */
const sceneManager = {
  /**
   * 获取当前场景
   */
  getCurrentScene() {
    const gameState = app.globalData.gameState;
    return {
      chapterId: gameState.currentChapter,
      sceneId: gameState.currentScene
    };
  },

  /**
   * 切换场景
   */
  switchScene(chapterId, sceneId) {
    app.globalData.gameState.currentChapter = chapterId;
    app.globalData.gameState.currentScene = sceneId;
    gameStateManager.saveGameState();
  },

  /**
   * 获取场景数据
   */
  getSceneData(chapterId, sceneId) {
    // 这里应该返回场景数据
    // 暂时返回模拟数据
    return {
      id: sceneId,
      name: '场景 ' + sceneId,
      description: '这是一个场景。',
      background: '/images/scenes/scene_' + sceneId + '.png',
      interactions: []
    };
  }
};

/**
 * 音频管理器
 */
const audioManager = {
  /**
   * 初始化音频
   */
  initAudio() {
    try {
      app.globalData.bgm = wx.createInnerAudioContext();
      app.globalData.bgm.src = '/audio/bgm_main.mp3';
      app.globalData.bgm.loop = true;

      app.globalData.sfx = {
        click: wx.createInnerAudioContext(),
        hover: wx.createInnerAudioContext()
      };

      app.globalData.sfx.click.src = '/audio/sfx_click.mp3';
      app.globalData.sfx.hover.src = '/audio/sfx_hover.mp3';

      // 应用音量设置
      this.applyVolumeSettings();

      return true;
    } catch (e) {
      console.error('初始化音频失败:', e);
      return false;
    }
  },

  /**
   * 应用音量设置
   */
  applyVolumeSettings() {
    const settings = app.globalData.gameState.settings;

    if (app.globalData.bgm) {
      app.globalData.bgm.volume = settings.isMuted ? 0 : settings.musicVolume / 100;
    }

    if (app.globalData.sfx) {
      Object.values(app.globalData.sfx).forEach(sfx => {
        if (sfx) {
          sfx.volume = settings.isMuted ? 0 : settings.sfxVolume / 100;
        }
      });
    }
  },

  /**
   * 播放背景音乐
   */
  playBGM() {
    if (app.globalData.bgm) {
      app.globalData.bgm.play();
    }
  },

  /**
   * 暂停背景音乐
   */
  pauseBGM() {
    if (app.globalData.bgm) {
      app.globalData.bgm.pause();
    }
  },

  /**
   * 停止背景音乐
   */
  stopBGM() {
    if (app.globalData.bgm) {
      app.globalData.bgm.stop();
    }
  },

  /**
   * 播放音效
   */
  playSFX(name) {
    if (app.globalData.sfx && app.globalData.sfx[name]) {
      app.globalData.sfx[name].play();
    }
  },

  /**
   * 停止所有音频
   */
  stopAll() {
    this.stopBGM();

    if (app.globalData.sfx) {
      Object.values(app.globalData.sfx).forEach(sfx => {
        if (sfx) {
          sfx.stop();
        }
      });
    }
  }
};

/**
 * 震动管理器
 */
const hapticManager = {
  /**
   * 短震动
   */
  vibrateShort() {
    try {
      wx.vibrateShort({ type: 'medium' });
    } catch (e) {
      console.error('短震动失败:', e);
    }
  },

  /**
   * 长震动
   */
  vibrateLong() {
    try {
      wx.vibrateLong();
    } catch (e) {
      console.error('长震动失败:', e);
    }
  },

  /**
   * 根据操作类型震动
   */
  vibrateForAction(actionType) {
    switch (actionType) {
      case 'click':
        this.vibrateShort();
        break;
      case 'success':
        this.vibrateShort();
        break;
      case 'error':
        this.vibrateLong();
        break;
      case 'danger':
        this.vibrateLong();
        break;
    }
  }
};

/**
 * 统计管理器
 */
const statisticsManager = {
  /**
   * 获取统计数据
   */
  getStatistics() {
    return app.globalData.gameState.statistics || {};
  },

  /**
   * 更新统计数据
   */
  updateStatistics(updates) {
    const statistics = this.getStatistics();

    Object.keys(updates).forEach(key => {
      if (typeof updates[key] === 'number') {
        statistics[key] = (statistics[key] || 0) + updates[key];
      } else {
        statistics[key] = updates[key];
      }
    });

    app.globalData.gameState.statistics = statistics;
    gameStateManager.saveGameState();
  },

  /**
   * 增加游戏时长
   */
  addPlayTime(seconds) {
    this.updateStatistics({ playTime: seconds });
  },

  /**
   * 增加死亡次数
   */
  addDeath() {
    this.updateStatistics({ deaths: 1 });
  },

  /**
   * 增加线索发现数
   */
  addClueFound() {
    this.updateStatistics({ cluesFound: 1 });
  },

  /**
   * 增加物品收集数
   */
  addItemCollected() {
    this.updateStatistics({ itemsCollected: 1 });
  },

  /**
   * 增加谜题尝试数
   */
  addPuzzleAttempted() {
    this.updateStatistics({ puzzlesAttempted: 1 });
  }
};

module.exports = {
  gameStateManager,
  sanityManager,
  inventoryManager,
  clueManager,
  saveManager,
  sceneManager,
  audioManager,
  hapticManager,
  statisticsManager
};