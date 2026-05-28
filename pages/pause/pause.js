// pages/pause/pause.js - 暂停界面逻辑
const app = getApp();

Page({
  data: {
    // 来源页面
    fromPage: ''
  },

  onLoad(options) {
    // 记录来源页面
    if (options.from) {
      this.setData({ fromPage: options.from });
    }
  },

  onShow() {
    // 设置游戏为暂停状态
    app.globalData.gameState.isPaused = true;
  },

  onHide() {
    // 取消暂停状态
    app.globalData.gameState.isPaused = false;
  },

  // 继续游戏
  onResume() {
    app.globalData.gameState.isPaused = false;

    wx.navigateBack({
      fail: (err) => {
        console.error('返回失败:', err);
      }
    });
  },

  // 存档管理
  onSaveGame() {
    wx.navigateTo({
      url: '/pages/save/save',
      fail: (err) => {
        console.error('导航失败:', err);
      }
    });
  },

  // 游戏设置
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
      content: '确定要返回主菜单吗？未保存的进度将会丢失。',
      success: (res) => {
        if (res.confirm) {
          // 保存游戏状态
          app.saveGameData();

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

  // 点击遮罩继续游戏
  onOverlayTap() {
    this.onResume();
  },

  // 获取暂停状态
  getPauseState() {
    return {
      isPaused: app.globalData.gameState.isPaused,
      fromPage: this.data.fromPage
    };
  },

  // 暂停游戏
  pauseGame() {
    app.globalData.gameState.isPaused = true;
  },

  // 恢复游戏
  resumeGame() {
    app.globalData.gameState.isPaused = false;
  },

  // 检查是否暂停
  isPaused() {
    return app.globalData.gameState.isPaused;
  },

  // 获取暂停时长
  getPauseDuration() {
    // 这里应该计算暂停时长
    // 暂时返回0
    return 0;
  },

  // 记录暂停事件
  logPauseEvent() {
    const event = {
      type: 'pause',
      timestamp: Date.now(),
      fromPage: this.data.fromPage
    };

    try {
      const logs = wx.getStorageSync('gameLogs') || [];
      logs.push(event);

      // 只保留最近100条日志
      if (logs.length > 100) {
        logs.shift();
      }

      wx.setStorageSync('gameLogs', logs);
    } catch (e) {
      console.error('记录暂停事件失败:', e);
    }
  },

  // 记录恢复事件
  logResumeEvent() {
    const event = {
      type: 'resume',
      timestamp: Date.now()
    };

    try {
      const logs = wx.getStorageSync('gameLogs') || [];
      logs.push(event);

      // 只保留最近100条日志
      if (logs.length > 100) {
        logs.shift();
      }

      wx.setStorageSync('gameLogs', logs);
    } catch (e) {
      console.error('记录恢复事件失败:', e);
    }
  },

  // 自动保存
  autoSave() {
    if (app.globalData.gameState.settings.autoSave) {
      app.saveGameData();
    }
  },

  // 检查是否有未保存的进度
  hasUnsavedProgress() {
    // 这里应该检查是否有未保存的进度
    // 暂时返回false
    return false;
  },

  // 显示退出确认
  showExitConfirm() {
    wx.showModal({
      title: '退出游戏',
      content: '确定要退出游戏吗？未保存的进度将会丢失。',
      success: (res) => {
        if (res.confirm) {
          this.onReturnToMenu();
        }
      }
    });
  },

  // 显示存档提示
  showSaveHint() {
    if (this.hasUnsavedProgress()) {
      wx.showModal({
        title: '存档提示',
        content: '您有未保存的进度，是否先存档？',
        confirmText: '存档',
        cancelText: '不存档',
        success: (res) => {
          if (res.confirm) {
            this.onSaveGame();
          } else {
            this.onReturnToMenu();
          }
        }
      });
    } else {
      this.onReturnToMenu();
    }
  },

  // 获取游戏状态
  getGameState() {
    return {
      isPaused: app.globalData.gameState.isPaused,
      isPlaying: app.globalData.gameState.isPlaying,
      currentChapter: app.globalData.gameState.currentChapter,
      sanity: app.globalData.gameState.sanity
    };
  },

  // 重置暂停状态
  resetPauseState() {
    app.globalData.gameState.isPaused = false;
  },

  // 暂停音乐
  pauseMusic() {
    try {
      if (app.globalData.bgm) {
        app.globalData.bgm.pause();
      }
    } catch (e) {
      console.error('暂停音乐失败:', e);
    }
  },

  // 恢复音乐
  resumeMusic() {
    try {
      if (app.globalData.bgm) {
        app.globalData.bgm.play();
      }
    } catch (e) {
      console.error('恢复音乐失败:', e);
    }
  },

  // 暂停音效
  pauseSfx() {
    try {
      if (app.globalData.sfx) {
        Object.values(app.globalData.sfx).forEach(sfx => {
          if (sfx) {
            sfx.pause();
          }
        });
      }
    } catch (e) {
      console.error('暂停音效失败:', e);
    }
  },

  // 恢复音效
  resumeSfx() {
    try {
      if (app.globalData.sfx) {
        Object.values(app.globalData.sfx).forEach(sfx => {
          if (sfx) {
            sfx.play();
          }
        });
      }
    } catch (e) {
      console.error('恢复音效失败:', e);
    }
  },

  // 暂停所有音频
  pauseAllAudio() {
    this.pauseMusic();
    this.pauseSfx();
  },

  // 恢复所有音频
  resumeAllAudio() {
    this.resumeMusic();
    this.resumeSfx();
  },

  // 显示暂停菜单
  showPauseMenu() {
    // 暂停界面本身就是暂停菜单
    // 这里可以添加额外的显示逻辑
  },

  // 隐藏暂停菜单
  hidePauseMenu() {
    this.onResume();
  },

  // 切换暂停状态
  togglePause() {
    if (this.isPaused()) {
      this.onResume();
    } else {
      this.pauseGame();
    }
  },

  // 获取暂停统计
  getPauseStats() {
    return {
      pauseCount: 0, // 这里应该统计暂停次数
      totalPauseTime: 0 // 这里应该统计总暂停时间
    };
  },

  // 重置暂停统计
  resetPauseStats() {
    // 这里应该重置暂停统计
  },

  // 记录暂停时长
  recordPauseDuration(duration) {
    try {
      const stats = wx.getStorageSync('pauseStats') || { count: 0, totalTime: 0 };
      stats.count++;
      stats.totalTime += duration;

      wx.setStorageSync('pauseStats', stats);
    } catch (e) {
      console.error('记录暂停时长失败:', e);
    }
  },

  // 获取暂停历史
  getPauseHistory() {
    try {
      const logs = wx.getStorageSync('gameLogs') || [];
      return logs.filter(log => log.type === 'pause' || log.type === 'resume');
    } catch (e) {
      console.error('获取暂停历史失败:', e);
      return [];
    }
  },

  // 清除暂停历史
  clearPauseHistory() {
    try {
      const logs = wx.getStorageSync('gameLogs') || [];
      const filteredLogs = logs.filter(log => log.type !== 'pause' && log.type !== 'resume');

      wx.setStorageSync('gameLogs', filteredLogs);
    } catch (e) {
      console.error('清除暂停历史失败:', e);
    }
  }
});