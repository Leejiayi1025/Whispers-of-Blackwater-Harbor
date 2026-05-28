// pages/menu/menu.js - 主菜单页逻辑
const app = getApp();

Page({
  data: {
    hasSaveData: false,
    isStarting: false
  },

  onLoad() {
    // 检查是否有存档数据
    this.checkSaveData();

    // 应用理智值扭曲效果
    this.applySanityDistortion();
  },

  onShow() {
    // 每次显示页面时检查存档状态
    this.checkSaveData();
  },

  // 检查存档数据
  checkSaveData() {
    try {
      const gameData = wx.getStorageSync('gameData');
      if (gameData) {
        const parsedData = JSON.parse(gameData);
        const hasSave = parsedData.saveSlots && parsedData.saveSlots.some(slot => slot !== null);
        this.setData({ hasSaveData: hasSave });
      }
    } catch (e) {
      console.error('检查存档数据失败:', e);
    }
  },

  // 开始新游戏
  onStartNewGame() {
    if (this.data.isStarting) return;

    this.setData({ isStarting: true });

    // 显示确认对话框
    wx.showModal({
      title: '开始新游戏',
      content: '这将覆盖当前的游戏进度，确定要开始新游戏吗？',
      confirmText: '确定',
      cancelText: '取消',
      success: (res) => {
        if (res.confirm) {
          // 初始化新游戏状态
          app.startNewGame();

          // 跳转到游戏主界面
          wx.navigateTo({
            url: '/pages/game/game',
            fail: (err) => {
              console.error('导航失败:', err);
              wx.showToast({
                title: '启动游戏失败',
                icon: 'none'
              });
            }
          });
        } else {
          this.setData({ isStarting: false });
        }
      },
      fail: () => {
        this.setData({ isStarting: false });
      }
    });
  },

  // 继续游戏
  onContinueGame() {
    if (!this.data.hasSaveData) return;

    // 加载最近的存档
    try {
      const gameData = wx.getStorageSync('gameData');
      if (gameData) {
        const parsedData = JSON.parse(gameData);
        const saveSlots = parsedData.saveSlots || [];

        // 找到最近的存档
        let latestSave = null;
        let latestTime = 0;

        saveSlots.forEach((slot, index) => {
          if (slot && slot.timestamp > latestTime) {
            latestSave = slot;
            latestTime = slot.timestamp;
          }
        });

        if (latestSave) {
          // 恢复游戏状态
          app.globalData.gameState = latestSave.gameState;
          app.globalData.gameState.saveSlots = saveSlots;

          // 跳转到游戏主界面
          wx.navigateTo({
            url: '/pages/game/game',
            fail: (err) => {
              console.error('导航失败:', err);
              wx.showToast({
                title: '加载游戏失败',
                icon: 'none'
              });
            }
          });
        }
      }
    } catch (e) {
      console.error('加载存档失败:', e);
      wx.showToast({
        title: '加载存档失败',
        icon: 'none'
      });
    }
  },

  // 存档管理
  onSaveManage() {
    wx.navigateTo({
      url: '/pages/save/save',
      fail: (err) => {
        console.error('导航失败:', err);
      }
    });
  },

  // 游戏设置
  onGameSettings() {
    wx.navigateTo({
      url: '/pages/settings/settings',
      fail: (err) => {
        console.error('导航失败:', err);
      }
    });
  },

  // 退出游戏
  onExitGame() {
    wx.showModal({
      title: '退出游戏',
      content: '确定要退出游戏吗？',
      confirmText: '确定',
      cancelText: '取消',
      success: (res) => {
        if (res.confirm) {
          // 保存游戏数据
          app.saveGameData();

          // 退出小程序
          wx.exitMiniProgram({
            fail: (err) => {
              console.error('退出失败:', err);
              // 如果无法退出，返回上一页
              wx.navigateBack();
            }
          });
        }
      }
    });
  },

  // 隐私政策
  onPrivacyPolicy() {
    wx.showModal({
      title: '隐私政策',
      content: '《黑水港的低语》隐私政策\n\n本游戏尊重并保护您的隐私。我们仅使用本地存储来保存您的游戏进度和设置，不会收集或上传任何个人数据。\n\n本游戏可能包含恐怖内容，建议18岁以上用户游玩。',
      showCancel: false,
      confirmText: '知道了'
    });
  },

  // 用户协议
  onUserAgreement() {
    wx.showModal({
      title: '用户协议',
      content: '《黑水港的低语》用户协议\n\n1. 本游戏仅供娱乐目的\n2. 游戏内容包含恐怖元素，请谨慎游玩\n3. 请勿在游戏过程中做出危险行为\n4. 如感到不适，请立即停止游戏\n5. 本游戏最终解释权归开发者所有',
      showCancel: false,
      confirmText: '知道了'
    });
  },

  // 应用理智值扭曲效果
  applySanityDistortion() {
    const filter = this.selectComponent('#sanityFilter');
    if (!filter) return;

    // 模拟理智值扭曲效果
    let distortionIntensity = 0;

    setInterval(() => {
      if (Math.random() > 0.95) {
        distortionIntensity = Math.random() * 10;

        // 应用扭曲效果
        wx.createSelectorQuery()
          .select('#sanityFilter')
          .fields({
            node: true,
            size: true
          })
          .exec((res) => {
            if (res[0]) {
              const canvas = res[0].node;
              const ctx = canvas.getContext('2d');

              // 清除画布
              ctx.clearRect(0, 0, canvas.width, canvas.height);

              // 应用随机扭曲
              if (distortionIntensity > 5) {
                ctx.fillStyle = `rgba(122, 22, 22, ${distortionIntensity / 20})`;
                ctx.fillRect(0, 0, canvas.width, canvas.height);
              }
            }
          });

        // 重置扭曲
        setTimeout(() => {
          distortionIntensity = 0;
        }, 100);
      }
    }, 3000);
  },

  // 播放按钮音效
  playButtonSound() {
    if (app.globalData.sfx && app.globalData.sfx.click) {
      app.globalData.sfx.click.play();
    }
  },

  // 触觉反馈
  triggerHapticFeedback() {
    if (app.globalData.hapticFeedback) {
      wx.vibrateShort({
        type: 'light'
      });
    }
  },

  // 分享游戏
  onShareAppMessage() {
    return {
      title: '黑水港的低语 - 克苏鲁恐怖解谜游戏',
      path: '/pages/menu/menu',
      imageUrl: '/images/share-cover.png'
    };
  },

  // 分享到朋友圈
  onShareTimeline() {
    return {
      title: '黑水港的低语 - 克苏鲁恐怖解谜游戏',
      imageUrl: '/images/share-cover.png'
    };
  },

  // 添加到收藏
  onAddToFavorites() {
    return {
      title: '黑水港的低语',
      imageUrl: '/images/favorites-cover.png'
    };
  }
});