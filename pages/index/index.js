// pages/index/index.js - 启动加载页逻辑
const app = getApp();

Page({
  data: {
    loadingProgress: 0,
    loadingText: '正在初始化...',
    canSkip: false,
    loadingTimer: null,
    progressTimer: null
  },

  onLoad() {
    // 开始加载流程
    this.startLoading();
  },

  onUnload() {
    // 清理定时器
    if (this.data.loadingTimer) {
      clearTimeout(this.data.loadingTimer);
    }
    if (this.data.progressTimer) {
      clearInterval(this.data.progressTimer);
    }
  },

  // 开始加载流程
  startLoading() {
    // 模拟加载进度
    let progress = 0;
    const loadingSteps = [
      { progress: 20, text: '正在加载核心资源...' },
      { progress: 40, text: '正在初始化游戏引擎...' },
      { progress: 60, text: '正在加载场景数据...' },
      { progress: 80, text: '正在准备音频系统...' },
      { progress: 100, text: '加载完成' }
    ];

    let currentStep = 0;

    // 进度更新定时器
    this.data.progressTimer = setInterval(() => {
      if (currentStep < loadingSteps.length) {
        const step = loadingSteps[currentStep];
        progress = step.progress;

        this.setData({
          loadingProgress: progress,
          loadingText: step.text
        });

        currentStep++;

        // 允许跳过
        if (progress >= 30) {
          this.setData({ canSkip: true });
        }

        // 加载完成
        if (progress >= 100) {
          clearInterval(this.data.progressTimer);

          // 延迟跳转到主菜单
          this.data.loadingTimer = setTimeout(() => {
            this.navigateToMenu();
          }, 1000);
        }
      }
    }, 500);
  },

  // 跳过加载
  onSkip() {
    if (this.data.loadingProgress >= 30) {
      // 清理定时器
      if (this.data.loadingTimer) {
        clearTimeout(this.data.loadingTimer);
      }
      if (this.data.progressTimer) {
        clearInterval(this.data.progressTimer);
      }

      // 立即跳转到主菜单
      this.navigateToMenu();
    }
  },

  // 导航到主菜单
  navigateToMenu() {
    wx.redirectTo({
      url: '/pages/menu/menu',
      fail: (err) => {
        console.error('导航失败:', err);
        // 显示错误提示
        wx.showToast({
          title: '加载失败，请重试',
          icon: 'none',
          duration: 2000
        });
      }
    });
  },

  // 检查是否有存档数据
  checkSaveData() {
    try {
      const gameData = wx.getStorageSync('gameData');
      if (gameData) {
        const parsedData = JSON.parse(gameData);
        return parsedData.saveSlots && parsedData.saveSlots.some(slot => slot !== null);
      }
    } catch (e) {
      console.error('检查存档数据失败:', e);
    }
    return false;
  },

  // 初始化游戏设置
  initGameSettings() {
    try {
      const settings = wx.getStorageSync('gameSettings');
      if (!settings) {
        // 使用默认设置
        wx.setStorageSync('gameSettings', JSON.stringify({
          brightness: 50,
          musicVolume: 50,
          sfxVolume: 50,
          isMuted: false,
          touchSensitivity: 50,
          autoSave: true,
          showHints: true
        }));
      }
    } catch (e) {
      console.error('初始化游戏设置失败:', e);
    }
  },

  // 预加载关键资源
  preloadResources() {
    // 这里可以预加载关键图片、音频等资源
    // 由于小程序限制，实际预加载逻辑需要根据项目资源调整
    return new Promise((resolve) => {
      // 模拟预加载完成
      setTimeout(resolve, 500);
    });
  },

  // 检查网络状态
  checkNetworkStatus() {
    wx.getNetworkType({
      success: (res) => {
        if (res.networkType === 'none') {
          wx.showToast({
            title: '当前无网络连接',
            icon: 'none',
            duration: 2000
          });
        }
      }
    });
  },

  // 获取系统信息
  getSystemInfo() {
    try {
      const systemInfo = wx.getSystemInfoSync();
      app.globalData.systemInfo = systemInfo;

      // 检查微信版本兼容性
      const version = systemInfo.version;
      const majorVersion = parseInt(version.split('.')[0]);

      if (majorVersion < 8) {
        wx.showModal({
          title: '版本提示',
          content: '建议升级微信至8.0以上版本以获得最佳体验',
          showCancel: false,
          confirmText: '知道了'
        });
      }
    } catch (e) {
      console.error('获取系统信息失败:', e);
    }
  },

  // 显示隐私政策弹窗
  showPrivacyPolicy() {
    try {
      const hasAgreed = wx.getStorageSync('privacyAgreed');
      if (!hasAgreed) {
        wx.showModal({
          title: '隐私政策',
          content: '欢迎体验《黑水港的低语》。本游戏需要使用本地存储来保存您的游戏进度和设置。继续游戏即表示您同意我们的隐私政策。',
          confirmText: '同意',
          cancelText: '退出',
          success: (res) => {
            if (res.confirm) {
              wx.setStorageSync('privacyAgreed', true);
            } else {
              wx.exitMiniProgram();
            }
          }
        });
      }
    } catch (e) {
      console.error('显示隐私政策失败:', e);
    }
  },

  // 音频初始化
  initAudio() {
    // 初始化背景音乐
    app.globalData.bgm = wx.createInnerAudioContext();
    app.globalData.bgm.src = '/audio/bgm_main.mp3';
    app.globalData.bgm.loop = true;
    app.globalData.bgm.volume = 0.5;

    // 初始化音效
    app.globalData.sfx = {
      click: wx.createInnerAudioContext(),
      hover: wx.createInnerAudioContext()
    };
    app.globalData.sfx.click.src = '/audio/sfx_click.mp3';
    app.globalData.sfx.hover.src = '/audio/sfx_hover.mp3';
  },

  // 触觉反馈初始化
  initHapticFeedback() {
    // 启用触觉反馈
    if (wx.vibrateShort) {
      app.globalData.hapticFeedback = true;
    }
  },

  // 游戏状态初始化
  initGameState() {
    const gameState = app.globalData.gameState;

    // 检查是否有存档
    if (this.checkSaveData()) {
      gameState.hasSaveData = true;
    }

    // 初始化游戏设置
    this.initGameSettings();

    // 初始化游戏状态
    gameState.isPlaying = false;
    gameState.isPaused = false;
    gameState.currentChapter = 0;
    gameState.sanity = 100;
    gameState.inventory = [];
    gameState.clues = [];
  },

  // 完整的初始化流程
  async fullInitialization() {
    try {
      // 显示隐私政策
      this.showPrivacyPolicy();

      // 获取系统信息
      this.getSystemInfo();

      // 检查网络状态
      this.checkNetworkStatus();

      // 初始化游戏状态
      this.initGameState();

      // 预加载资源
      await this.preloadResources();

      // 初始化音频
      this.initAudio();

      // 初始化触觉反馈
      this.initHapticFeedback();

      console.log('游戏初始化完成');
    } catch (e) {
      console.error('游戏初始化失败:', e);
    }
  }
});