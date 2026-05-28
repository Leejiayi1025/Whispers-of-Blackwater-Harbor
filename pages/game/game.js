// pages/game/game.js - 游戏主界面逻辑（集成剧情引擎）
const app = getApp();
const storyEngine = require('../../utils/storyEngine');

Page({
  data: {
    // 场景数据
    background: '',
    chapterName: '',
    sceneText: [],
    choices: [],

    // UI状态
    isUIVisible: true,
    isPaused: false,
    isInventoryOpen: false,
    isTextComplete: false,
    currentTextIndex: 0,
    displayedText: '',

    // 游戏状态
    sanity: 100,
    sanityStatus: {},
    hasNewItems: false,
    hasNewClues: false,

    // 物品栏
    inventorySlots: [],

    // 打字机效果
    typingTimer: null,
    typingSpeed: 50
  },

  onLoad(options) {
    // 初始化剧情引擎
    const scene = storyEngine.init();

    if (scene) {
      this.loadScene(scene);
    }

    // 更新游戏状态
    this.updateGameState();

    // 开始打字机效果
    this.startTypingEffect();
  },

  onUnload() {
    // 清理定时器
    if (this.data.typingTimer) {
      clearInterval(this.data.typingTimer);
    }
  },

  onShow() {
    // 刷新游戏状态
    this.updateGameState();
  },

  onHide() {
    // 自动保存
    storyEngine.saveGameState();
  },

  // 加载场景
  loadScene(scene) {
    if (!scene) return;

    // 检查是否是结局
    if (scene.type === 'ending') {
      this.triggerEnding(scene.ending);
      return;
    }

    const background = storyEngine.getBackground();
    const chapter = storyEngine.getCurrentChapter();

    this.setData({
      background: background,
      chapterName: chapter ? chapter.name : '',
      sceneText: scene.text || [],
      choices: storyEngine.getSceneChoices(),
      currentTextIndex: 0,
      displayedText: '',
      isTextComplete: false
    });

    // 播放背景音乐
    this.playBackgroundMusic(scene.music);
  },

  // 开始打字机效果
  startTypingEffect() {
    const { sceneText } = this.data;

    if (!sceneText || sceneText.length === 0) {
      this.setData({ isTextComplete: true });
      return;
    }

    let textIndex = 0;
    let charIndex = 0;
    let currentText = '';

    // 清除旧的定时器
    if (this.data.typingTimer) {
      clearInterval(this.data.typingTimer);
    }

    // 打字机效果定时器
    const timer = setInterval(() => {
      if (textIndex >= sceneText.length) {
        clearInterval(timer);
        this.setData({
          isTextComplete: true,
          typingTimer: null
        });
        return;
      }

      const currentLine = sceneText[textIndex];

      if (charIndex < currentLine.length) {
        // 逐字显示
        currentText += currentLine[charIndex];
        charIndex++;

        this.setData({
          displayedText: currentText,
          currentTextIndex: textIndex
        });
      } else {
        // 当前行显示完毕，换行
        textIndex++;
        charIndex = 0;

        if (textIndex < sceneText.length) {
          currentText += '\n';
        }
      }
    }, this.data.typingSpeed);

    this.setData({ typingTimer: timer });
  },

  // 跳过打字机效果
  skipTypingEffect() {
    const { sceneText, typingTimer } = this.data;

    // 清除定时器
    if (typingTimer) {
      clearInterval(typingTimer);
    }

    // 直接显示所有文本
    const fullText = sceneText.join('\n');

    this.setData({
      displayedText: fullText,
      currentTextIndex: sceneText.length - 1,
      isTextComplete: true,
      typingTimer: null
    });
  },

  // 点击文本区域
  onTextTap() {
    if (!this.data.isTextComplete) {
      this.skipTypingEffect();
    }
  },

  // 选择选项
  onChoiceTap(e) {
    const { index } = e.currentTarget.dataset;

    if (!this.data.isTextComplete) {
      // 如果文本还没显示完，先跳过
      this.skipTypingEffect();
      return;
    }

    // 执行选择
    const result = storyEngine.selectChoice(index);

    if (!result) {
      console.error('选择失败');
      return;
    }

    // 检查是否是结局
    if (result.type === 'ending') {
      this.triggerEnding(result.ending);
      return;
    }

    // 加载新场景
    this.loadScene(result);

    // 更新游戏状态
    this.updateGameState();

    // 开始打字机效果
    this.startTypingEffect();
  },

  // 触发结局
  triggerEnding(ending) {
    wx.redirectTo({
      url: `/pages/ending/ending?type=${ending.id}`,
      fail: (err) => {
        console.error('跳转结局界面失败:', err);
      }
    });
  },

  // 更新游戏状态
  updateGameState() {
    const gameState = app.globalData.gameState;
    const sanityStatus = storyEngine.getSanityStatus();

    this.setData({
      sanity: gameState.sanity || 100,
      sanityStatus: sanityStatus,
      hasNewItems: storyEngine.hasNewItems(),
      hasNewClues: storyEngine.hasNewClues(),
      inventorySlots: this.getInventorySlots()
    });
  },

  // 获取物品栏数据
  getInventorySlots() {
    const gameState = app.globalData.gameState;
    const inventory = gameState.inventory || [];
    const slots = [];

    // 填充到8个格子
    for (let i = 0; i < 8; i++) {
      if (i < inventory.length) {
        slots.push(inventory[i]);
      } else {
        slots.push(null);
      }
    }

    return slots;
  },

  // 播放背景音乐
  playBackgroundMusic(musicId) {
    // 暂时禁用背景音乐，避免加载错误
    // TODO: 添加音频文件后启用
    return;

    /*
    if (!musicId) return;

    try {
      if (app.globalData.bgm) {
        app.globalData.bgm.stop();
      }

      app.globalData.bgm = wx.createInnerAudioContext();
      app.globalData.bgm.src = `/audio/${musicId}.mp3`;
      app.globalData.bgm.loop = true;

      // 应用音量设置
      const settings = app.globalData.gameState.settings;
      app.globalData.bgm.volume = settings.isMuted ? 0 : settings.musicVolume / 100;

      app.globalData.bgm.play();
    } catch (e) {
      console.error('播放背景音乐失败:', e);
    }
    */
  },

  // 暂停按钮
  onPause() {
    this.setData({ isPaused: true });
    storyEngine.saveGameState();
  },

  // 继续游戏
  onResume() {
    this.setData({ isPaused: false });
  },

  // 提示按钮
  onHint() {
    const gameState = app.globalData.gameState;

    if (gameState.sanity > 0) {
      // 消耗理智值获取提示
      const newSanity = Math.max(0, gameState.sanity - 1);
      gameState.sanity = newSanity;
      app.saveGameData();

      this.updateGameState();

      // 显示提示
      wx.showToast({
        title: '继续探索，寻找线索',
        icon: 'none',
        duration: 2000
      });
    } else {
      wx.showToast({
        title: '理智值不足',
        icon: 'none',
        duration: 2000
      });
    }
  },

  // 物品栏切换
  onInventoryToggle() {
    this.setData({
      isInventoryOpen: !this.data.isInventoryOpen
    });
  },

  // 关闭物品栏
  onInventoryClose() {
    this.setData({ isInventoryOpen: false });
  },

  // 物品点击
  onItemTap(e) {
    const { item } = e.currentTarget.dataset;

    if (item) {
      // 标记为已读
      storyEngine.markItemAsRead(item.id);
      this.updateGameState();

      // 显示物品详情
      wx.showModal({
        title: item.name,
        content: item.description,
        showCancel: false,
        confirmText: '确定'
      });
    }
  },

  // 存档
  onSaveGame() {
    storyEngine.saveGameState();
    wx.showToast({
      title: '存档成功',
      icon: 'none',
      duration: 2000
    });
  },

  // 设置
  onSettings() {
    wx.navigateTo({
      url: '/pages/settings/settings',
      fail: (err) => {
        console.error('导航失败:', err);
      }
    });
  },

  // 返回主菜单
  onReturnToMenu() {
    wx.showModal({
      title: '返回主菜单',
      content: '确定要返回主菜单吗？当前进度将自动保存。',
      success: (res) => {
        if (res.confirm) {
          // 保存游戏
          storyEngine.saveGameState();

          // 返回主菜单
          wx.redirectTo({
            url: '/pages/menu/menu',
            fail: (err) => {
              console.error('导航失败:', err);
            }
          });
        }
      }
    });
  },

  // 打开线索墙
  onOpenClueWall() {
    wx.navigateTo({
      url: '/pages/cluewall/cluewall',
      fail: (err) => {
        console.error('导航失败:', err);
      }
    });
  },

  // 分享游戏
  onShareAppMessage() {
    return {
      title: '我在玩《黑水港的低语》，一起来挑战吧！',
      path: '/pages/menu/menu',
      imageUrl: '/images/share-cover.png'
    };
  }
});