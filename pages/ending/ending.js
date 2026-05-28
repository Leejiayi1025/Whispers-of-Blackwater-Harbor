// pages/ending/ending.js - 结局结算界面逻辑
const app = getApp();

Page({
  data: {
    // 结局类型
    endingType: 'good', // good, bad, true, secret

    // 结局数据
    endingData: {
      title: '永恒的寂静',
      subtitle: '你选择了沉默...',
      description: '在深渊的边缘，你选择了退缩。那些低语声渐渐远去，但你知道，它们永远不会真正消失。你回到了现实世界，但你的眼神已经不同了——那里有着无法言说的恐惧和理解。',
      backgroundImage: '/images/endings/ending_bg.png',
      cgImage: '/images/endings/ending_cg.png'
    },

    // 游戏统计
    gameStats: {
      playTime: '02:34:56',
      sanity: 85,
      cluesFound: 12,
      totalClues: 20,
      endingsUnlocked: 1,
      totalEndings: 4
    },

    // 所有结局
    allEndings: [
      {
        id: 1,
        title: '永恒的寂静',
        shortDescription: '你选择了沉默，回到了现实世界...',
        unlocked: true,
        type: 'good'
      },
      {
        id: 2,
        title: '深渊的凝视',
        shortDescription: '你直面了恐惧，但代价是什么...',
        unlocked: true,
        type: 'true'
      },
      {
        id: 3,
        title: '疯狂的真相',
        shortDescription: '你揭开了真相，但真相并不美好...',
        unlocked: false,
        type: 'secret'
      },
      {
        id: 4,
        title: '理智崩溃',
        shortDescription: '你无法承受这些恐怖的真相...',
        unlocked: false,
        type: 'bad'
      }
    ],

    // 显示所有结局弹窗
    showAllEndings: false
  },

  onLoad(options) {
    // 获取结局类型
    const endingType = options.type || 'good';

    // 加载结局数据
    this.loadEndingData(endingType);

    // 加载游戏统计
    this.loadGameStats();

    // 加载所有结局状态
    this.loadAllEndings();

    // 解锁当前结局
    this.unlockEnding(endingType);
  },

  onShow() {
    // 刷新结局状态
    this.loadAllEndings();
  },

  // 加载结局数据
  loadEndingData(endingType) {
    const endings = {
      good: {
        title: '永恒的寂静',
        subtitle: '你选择了沉默...',
        description: '在深渊的边缘，你选择了退缩。那些低语声渐渐远去，但你知道，它们永远不会真正消失。你回到了现实世界，但你的眼神已经不同了——那里有着无法言说的恐惧和理解。',
        backgroundImage: '/images/endings/good_bg.png',
        cgImage: '/images/endings/good_cg.png'
      },
      true: {
        title: '深渊的凝视',
        subtitle: '你直面了恐惧...',
        description: '你选择了直面那些来自深渊的存在。你的眼睛看到了不应该看到的东西，你的大脑理解了不应该理解的真相。你获得了知识，但代价是你的理智永远地改变了。',
        backgroundImage: '/images/endings/true_bg.png',
        cgImage: '/images/endings/true_cg.png'
      },
      secret: {
        title: '疯狂的真相',
        subtitle: '你揭开了真相...',
        description: '你揭开了黑水港的秘密，发现了那些低语的来源。但真相并不美好，它揭示了一个更加恐怖的现实——我们所知道的世界只是一个更大、更可怕存在的冰山一角。',
        backgroundImage: '/images/endings/secret_bg.png',
        cgImage: '/images/endings/secret_cg.png'
      },
      bad: {
        title: '理智崩溃',
        subtitle: '你无法承受这些恐怖的真相...',
        description: '那些来自深渊的低语声压垮了你的理智。你无法理解那些不应该被理解的东西，你的大脑在恐惧中崩溃了。你回到了现实世界，但你已经不再是你自己了。',
        backgroundImage: '/images/endings/bad_bg.png',
        cgImage: '/images/endings/bad_cg.png'
      }
    };

    const endingData = endings[endingType] || endings.good;

    this.setData({
      endingType,
      endingData
    });
  },

  // 加载游戏统计
  loadGameStats() {
    const gameState = app.globalData.gameState;
    const gameConfig = app.globalData.gameConfig;

    // 计算游戏时长
    const playTime = this.calculatePlayTime();

    // 计算收集的线索数量
    const cluesFound = gameState.clues ? gameState.clues.length : 0;
    const totalClues = 20; // 假设总共有20个线索

    // 计算解锁的结局数量
    const endingsUnlocked = this.getUnlockedEndingCount();
    const totalEndings = gameConfig.endings ? gameConfig.endings.length : 4;

    this.setData({
      gameStats: {
        playTime,
        sanity: gameState.sanity || 100,
        cluesFound,
        totalClues,
        endingsUnlocked,
        totalEndings
      }
    });
  },

  // 计算游戏时长
  calculatePlayTime() {
    // 这里应该计算实际游戏时长
    // 暂时返回模拟数据
    const hours = Math.floor(Math.random() * 5);
    const minutes = Math.floor(Math.random() * 60);
    const seconds = Math.floor(Math.random() * 60);

    return `${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
  },

  // 获取解锁的结局数量
  getUnlockedEndingCount() {
    try {
      const unlockedEndings = wx.getStorageSync('unlockedEndings') || [];
      return unlockedEndings.length;
    } catch (e) {
      console.error('获取解锁结局数量失败:', e);
      return 0;
    }
  },

  // 加载所有结局状态
  loadAllEndings() {
    try {
      const unlockedEndings = wx.getStorageSync('unlockedEndings') || [];

      const allEndings = this.data.allEndings.map(ending => ({
        ...ending,
        unlocked: unlockedEndings.includes(ending.type)
      }));

      this.setData({ allEndings });
    } catch (e) {
      console.error('加载结局状态失败:', e);
    }
  },

  // 解锁结局
  unlockEnding(endingType) {
    try {
      let unlockedEndings = wx.getStorageSync('unlockedEndings') || [];

      if (!unlockedEndings.includes(endingType)) {
        unlockedEndings.push(endingType);
        wx.setStorageSync('unlockedEndings', unlockedEndings);
      }

      // 更新结局状态
      this.loadAllEndings();
    } catch (e) {
      console.error('解锁结局失败:', e);
    }
  },

  // 分享结局
  onShareEnding() {
    const { endingData } = this.data;

    return {
      title: `我在《黑水港的低语》中达成了结局：${endingData.title}`,
      path: '/pages/menu/menu',
      imageUrl: endingData.cgImage
    };
  },

  // 查看所有结局
  onViewAllEndings() {
    this.setData({ showAllEndings: true });
  },

  // 关闭所有结局弹窗
  onCloseEndingsModal() {
    this.setData({ showAllEndings: false });
  },

  // 结局点击
  onEndingTap(e) {
    const { ending } = e.currentTarget.dataset;

    if (!ending.unlocked) {
      wx.showToast({
        title: '此结局尚未解锁',
        icon: 'none',
        duration: 2000
      });
      return;
    }

    // 显示结局详情
    wx.showModal({
      title: ending.title,
      content: ending.shortDescription,
      showCancel: false,
      confirmText: '知道了'
    });
  },

  // 返回主菜单
  onReturnToMenu() {
    wx.showModal({
      title: '返回主菜单',
      content: '确定要返回主菜单吗？',
      success: (res) => {
        if (res.confirm) {
          // 退出游戏
          app.exitGame();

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

  // 重新开始游戏
  onRestartGame() {
    wx.showModal({
      title: '重新开始',
      content: '确定要重新开始游戏吗？当前进度将被覆盖。',
      success: (res) => {
        if (res.confirm) {
          // 开始新游戏
          app.startNewGame();

          // 跳转到游戏主界面
          wx.redirectTo({
            url: '/pages/game/game',
            fail: (err) => {
              console.error('导航失败:', err);
            }
          });
        }
      }
    });
  },

  // 获取结局完成度
  getEndingCompletion() {
    const unlockedCount = this.data.allEndings.filter(e => e.unlocked).length;
    const totalCount = this.data.allEndings.length;

    return {
      unlocked: unlockedCount,
      total: totalCount,
      percentage: Math.round((unlockedCount / totalCount) * 100)
    };
  },

  // 检查是否解锁了所有结局
  isAllEndingsUnlocked() {
    return this.data.allEndings.every(e => e.unlocked);
  },

  // 获取当前结局类型
  getEndingType() {
    return this.data.endingType;
  },

  // 获取结局数据
  getEndingData() {
    return this.data.endingData;
  },

  // 获取游戏统计
  getGameStats() {
    return this.data.gameStats;
  },

  // 保存结局记录
  saveEndingRecord() {
    const record = {
      endingType: this.data.endingType,
      timestamp: Date.now(),
      gameStats: this.data.gameStats
    };

    try {
      let endingRecords = wx.getStorageSync('endingRecords') || [];
      endingRecords.push(record);

      // 只保留最近50条记录
      if (endingRecords.length > 50) {
        endingRecords.shift();
      }

      wx.setStorageSync('endingRecords', endingRecords);
    } catch (e) {
      console.error('保存结局记录失败:', e);
    }
  },

  // 获取结局记录
  getEndingRecords() {
    try {
      return wx.getStorageSync('endingRecords') || [];
    } catch (e) {
      console.error('获取结局记录失败:', e);
      return [];
    }
  },

  // 清除结局记录
  clearEndingRecords() {
    try {
      wx.removeStorageSync('endingRecords');
    } catch (e) {
      console.error('清除结局记录失败:', e);
    }
  },

  // 重置所有结局
  resetAllEndings() {
    wx.showModal({
      title: '重置所有结局',
      content: '确定要重置所有结局吗？所有解锁的结局将被重新锁定。',
      success: (res) => {
        if (res.confirm) {
          try {
            wx.removeStorageSync('unlockedEndings');
            this.loadAllEndings();

            wx.showToast({
              title: '所有结局已重置',
              icon: 'none',
              duration: 2000
            });
          } catch (e) {
            console.error('重置结局失败:', e);
          }
        }
      }
    });
  },

  // 导出结局数据
  exportEndingData() {
    const exportData = {
      unlockedEndings: this.data.allEndings.filter(e => e.unlocked).map(e => e.type),
      endingRecords: this.getEndingRecords(),
      gameStats: this.data.gameStats,
      timestamp: Date.now()
    };

    const jsonData = JSON.stringify(exportData, null, 2);

    wx.setClipboardData({
      data: jsonData,
      success: () => {
        wx.showToast({
          title: '结局数据已复制到剪贴板',
          icon: 'none',
          duration: 2000
        });
      }
    });
  },

  // 导入结局数据
  importEndingData(jsonData) {
    try {
      const importData = JSON.parse(jsonData);

      if (importData.unlockedEndings) {
        wx.setStorageSync('unlockedEndings', importData.unlockedEndings);
        this.loadAllEndings();

        wx.showToast({
          title: '结局数据已导入',
          icon: 'none',
          duration: 2000
        });
      }
    } catch (e) {
      console.error('导入结局数据失败:', e);
      wx.showToast({
        title: '导入失败',
        icon: 'none',
        duration: 2000
      });
    }
  },

  // 检查是否达成了特定结局
  hasUnlockedEnding(endingType) {
    return this.data.allEndings.some(e => e.type === endingType && e.unlocked);
  },

  // 获取结局列表
  getEndingsList() {
    return this.data.allEndings;
  },

  // 获取解锁的结局列表
  getUnlockedEndings() {
    return this.data.allEndings.filter(e => e.unlocked);
  },

  // 获取未解锁的结局列表
  getLockedEndings() {
    return this.data.allEndings.filter(e => !e.unlocked);
  },

  // 获取结局提示
  getEndingHint(endingType) {
    const hints = {
      good: '尝试在关键时刻选择退缩...',
      true: '勇敢面对那些来自深渊的存在...',
      secret: '寻找隐藏的线索，揭开真相...',
      bad: '让理智值降到最低...'
    };

    return hints[endingType] || '继续探索，也许能发现新的结局...';
  },

  // 分享到朋友圈
  onShareTimeline() {
    const { endingData } = this.data;

    return {
      title: `我在《黑水港的低语》中达成了结局：${endingData.title}`,
      imageUrl: endingData.cgImage
    };
  },

  // 添加到收藏
  onAddToFavorites() {
    const { endingData } = this.data;

    return {
      title: `《黑水港的低语》结局：${endingData.title}`,
      imageUrl: endingData.cgImage
    };
  },

  // 播放结局音效
  playEndingSound() {
    try {
      const bgm = wx.createInnerAudioContext();
      bgm.src = `/audio/ending_${this.data.endingType}.mp3`;
      bgm.loop = false;
      bgm.volume = 0.7;
      bgm.play();
    } catch (e) {
      console.error('播放结局音效失败:', e);
    }
  },

  // 显示结局动画
  showEndingAnimation() {
    // 这里可以添加结局动画效果
    // 暂时留空
  },

  // 记录结局时间
  recordEndingTime() {
    const endingTime = {
      endingType: this.data.endingType,
      timestamp: Date.now(),
      playTime: this.data.gameStats.playTime
    };

    try {
      let endingTimes = wx.getStorageSync('endingTimes') || [];
      endingTimes.push(endingTime);

      // 只保留最近100条记录
      if (endingTimes.length > 100) {
        endingTimes.shift();
      }

      wx.setStorageSync('endingTimes', endingTimes);
    } catch (e) {
      console.error('记录结局时间失败:', e);
    }
  },

  // 获取最快通关时间
  getFastestCompletionTime() {
    try {
      const endingTimes = wx.getStorageSync('endingTimes') || [];

      if (endingTimes.length === 0) {
        return null;
      }

      // 按时间排序
      endingTimes.sort((a, b) => {
        const timeA = this.parsePlayTime(a.playTime);
        const timeB = this.parsePlayTime(b.playTime);
        return timeA - timeB;
      });

      return endingTimes[0];
    } catch (e) {
      console.error('获取最快通关时间失败:', e);
      return null;
    }
  },

  // 解析游戏时长
  parsePlayTime(playTime) {
    const parts = playTime.split(':');
    const hours = parseInt(parts[0]) || 0;
    const minutes = parseInt(parts[1]) || 0;
    const seconds = parseInt(parts[2]) || 0;

    return hours * 3600 + minutes * 60 + seconds;
  },

  // 清除所有数据
  clearAllData() {
    wx.showModal({
      title: '清除所有数据',
      content: '确定要清除所有游戏数据吗？包括结局、存档和设置。',
      success: (res) => {
        if (res.confirm) {
          try {
            wx.clearStorageSync();

            wx.showToast({
              title: '所有数据已清除',
              icon: 'none',
              duration: 2000
            });

            // 返回主菜单
            wx.redirectTo({
              url: '/pages/menu/menu'
            });
          } catch (e) {
            console.error('清除数据失败:', e);
          }
        }
      }
    });
  },

  // 检查是否是第一次达成结局
  isFirstTimeEnding(endingType) {
    try {
      const unlockedEndings = wx.getStorageSync('unlockedEndings') || [];
      return !unlockedEndings.includes(endingType);
    } catch (e) {
      console.error('检查结局状态失败:', e);
      return true;
    }
  },

  // 获取结局成就
  getEndingAchievements() {
    const achievements = [];

    if (this.isAllEndingsUnlocked()) {
      achievements.push({
        id: 'all_endings',
        name: '真相探索者',
        description: '解锁所有结局'
      });
    }

    if (this.hasUnlockedEnding('true')) {
      achievements.push({
        id: 'true_ending',
        name: '深渊凝视者',
        description: '达成真结局'
      });
    }

    if (this.hasUnlockedEnding('secret')) {
      achievements.push({
        id: 'secret_ending',
        name: '秘密发现者',
        description: '达成隐藏结局'
      });
    }

    return achievements;
  }
});