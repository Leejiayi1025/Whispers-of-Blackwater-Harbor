// pages/save/save.js - 存档/读档界面逻辑
const app = getApp();

Page({
  data: {
    // 当前标签
    currentTab: 'save', // save, load

    // 存档槽位
    saveSlots: [],

    // 选中的槽位
    selectedSlot: null,
    selectedSlotIndex: -1,

    // 最大存档数量
    maxSaveSlots: 6
  },

  onLoad(options) {
    // 设置初始标签
    if (options.tab) {
      this.setData({ currentTab: options.tab });
    }

    // 加载存档数据
    this.loadSaveSlots();
  },

  onShow() {
    // 刷新存档数据
    this.loadSaveSlots();
  },

  // 加载存档槽位
  loadSaveSlots() {
    try {
      const gameState = app.globalData.gameState;
      const saveSlots = gameState.saveSlots || [];

      // 填充到最大槽位数
      const slots = [];
      for (let i = 0; i < this.data.maxSaveSlots; i++) {
        if (saveSlots[i]) {
          slots.push({
            ...saveSlots[i],
            isEmpty: false
          });
        } else {
          slots.push({
            isEmpty: true,
            saveTime: '',
            chapterName: '',
            sanity: 0,
            thumbnail: '',
            playTime: '',
            cluesFound: 0,
            totalClues: 0
          });
        }
      }

      this.setData({ saveSlots: slots });
    } catch (e) {
      console.error('加载存档数据失败:', e);
    }
  },

  // 标签切换
  onTabChange(e) {
    const { tab } = e.currentTarget.dataset;
    this.setData({
      currentTab: tab,
      selectedSlot: null,
      selectedSlotIndex: -1
    });
  },

  // 槽位点击
  onSlotTap(e) {
    const { index, slot } = e.currentTarget.dataset;

    // 读档模式下，空槽位不可点击
    if (this.data.currentTab === 'load' && slot.isEmpty) {
      return;
    }

    this.setData({
      selectedSlot: slot,
      selectedSlotIndex: index
    });
  },

  // 关闭详情弹窗
  onCloseDetail() {
    this.setData({
      selectedSlot: null,
      selectedSlotIndex: -1
    });
  },

  // 新建存档
  onNewSave() {
    // 找到第一个空槽位
    const emptyIndex = this.data.saveSlots.findIndex(slot => slot.isEmpty);

    if (emptyIndex === -1) {
      wx.showToast({
        title: '存档槽位已满',
        icon: 'none',
        duration: 2000
      });
      return;
    }

    // 保存游戏
    this.saveToSlot(emptyIndex);
  },

  // 覆盖存档
  onOverwriteSave(e) {
    const { index } = e.currentTarget.dataset;

    wx.showModal({
      title: '覆盖存档',
      content: '确定要覆盖这个存档吗？',
      success: (res) => {
        if (res.confirm) {
          this.saveToSlot(index);
          this.onCloseDetail();
        }
      }
    });
  },

  // 保存到指定槽位
  saveToSlot(slotIndex) {
    try {
      const gameState = app.globalData.gameState;
      const gameConfig = app.globalData.gameConfig;

      // 创建存档数据
      const saveData = {
        timestamp: Date.now(),
        saveTime: this.formatDate(new Date()),
        chapterName: gameConfig.chapters[gameState.currentChapter - 1]?.name || '未知章节',
        chapterId: gameState.currentChapter,
        sanity: gameState.sanity,
        thumbnail: '/images/save_thumbnails/chapter_' + gameState.currentChapter + '.png',
        playTime: this.calculatePlayTime(),
        cluesFound: gameState.clues ? gameState.clues.length : 0,
        totalClues: 20,
        gameState: JSON.parse(JSON.stringify(gameState))
      };

      // 保存到全局状态
      if (!gameState.saveSlots) {
        gameState.saveSlots = [];
      }
      gameState.saveSlots[slotIndex] = saveData;

      // 保存到本地存储
      app.saveGameData();

      // 刷新界面
      this.loadSaveSlots();

      wx.showToast({
        title: '存档成功',
        icon: 'none',
        duration: 2000
      });
    } catch (e) {
      console.error('存档失败:', e);
      wx.showToast({
        title: '存档失败',
        icon: 'none',
        duration: 2000
      });
    }
  },

  // 读取存档
  onLoadSave(e) {
    const { index } = e.currentTarget.dataset;

    wx.showModal({
      title: '读取存档',
      content: '确定要读取这个存档吗？当前进度将被覆盖。',
      success: (res) => {
        if (res.confirm) {
          this.loadFromSlot(index);
        }
      }
    });
  },

  // 从指定槽位加载
  loadFromSlot(slotIndex) {
    try {
      const gameState = app.globalData.gameState;
      const saveData = gameState.saveSlots[slotIndex];

      if (!saveData) {
        wx.showToast({
          title: '存档数据不存在',
          icon: 'none',
          duration: 2000
        });
        return;
      }

      // 恢复游戏状态
      app.globalData.gameState = {
        ...saveData.gameState,
        saveSlots: gameState.saveSlots
      };

      // 保存到本地存储
      app.saveGameData();

      wx.showToast({
        title: '读档成功',
        icon: 'none',
        duration: 2000
      });

      // 返回游戏主界面
      wx.redirectTo({
        url: '/pages/game/game',
        fail: (err) => {
          console.error('导航失败:', err);
        }
      });
    } catch (e) {
      console.error('读档失败:', e);
      wx.showToast({
        title: '读档失败',
        icon: 'none',
        duration: 2000
      });
    }
  },

  // 删除存档
  onDeleteSave(e) {
    const { index } = e.currentTarget.dataset;

    wx.showModal({
      title: '删除存档',
      content: '确定要删除这个存档吗？此操作不可撤销。',
      success: (res) => {
        if (res.confirm) {
          this.deleteSaveSlot(index);
        }
      }
    });
  },

  // 删除存档确认
  onDeleteSaveConfirm(e) {
    const { index } = e.currentTarget.dataset;

    wx.showModal({
      title: '删除存档',
      content: '确定要删除这个存档吗？此操作不可撤销。',
      success: (res) => {
        if (res.confirm) {
          this.deleteSaveSlot(index);
          this.onCloseDetail();
        }
      }
    });
  },

  // 删除指定槽位
  deleteSaveSlot(slotIndex) {
    try {
      const gameState = app.globalData.gameState;

      if (gameState.saveSlots) {
        gameState.saveSlots[slotIndex] = null;
      }

      // 保存到本地存储
      app.saveGameData();

      // 刷新界面
      this.loadSaveSlots();

      wx.showToast({
        title: '存档已删除',
        icon: 'none',
        duration: 2000
      });
    } catch (e) {
      console.error('删除存档失败:', e);
      wx.showToast({
        title: '删除存档失败',
        icon: 'none',
        duration: 2000
      });
    }
  },

  // 删除所有存档
  onDeleteAllSaves() {
    wx.showModal({
      title: '删除所有存档',
      content: '确定要删除所有存档吗？此操作不可撤销。',
      success: (res) => {
        if (res.confirm) {
          try {
            const gameState = app.globalData.gameState;
            gameState.saveSlots = [];

            // 保存到本地存储
            app.saveGameData();

            // 刷新界面
            this.loadSaveSlots();

            wx.showToast({
              title: '所有存档已删除',
              icon: 'none',
              duration: 2000
            });
          } catch (e) {
            console.error('删除所有存档失败:', e);
          }
        }
      }
    });
  },

  // 导出存档
  onExportSaves() {
    try {
      const gameState = app.globalData.gameState;
      const saveSlots = gameState.saveSlots || [];

      const exportData = {
        timestamp: Date.now(),
        saveSlots: saveSlots.filter(slot => slot !== null)
      };

      const jsonData = JSON.stringify(exportData, null, 2);

      wx.setClipboardData({
        data: jsonData,
        success: () => {
          wx.showToast({
            title: '存档数据已复制到剪贴板',
            icon: 'none',
            duration: 2000
          });
        }
      });
    } catch (e) {
      console.error('导出存档失败:', e);
    }
  },

  // 导入存档
  onImportSaves() {
    wx.showModal({
      title: '导入存档',
      content: '请将存档数据粘贴到剪贴板，然后点击确定。',
      success: (res) => {
        if (res.confirm) {
          wx.getClipboardData({
            success: (res) => {
              if (res.data) {
                this.importSaveData(res.data);
              }
            }
          });
        }
      }
    });
  },

  // 导入存档数据
  importSaveData(jsonData) {
    try {
      const importData = JSON.parse(jsonData);

      if (importData.saveSlots && Array.isArray(importData.saveSlots)) {
        const gameState = app.globalData.gameState;

        // 合并存档数据
        importData.saveSlots.forEach((slot, index) => {
          if (index < this.data.maxSaveSlots) {
            gameState.saveSlots[index] = slot;
          }
        });

        // 保存到本地存储
        app.saveGameData();

        // 刷新界面
        this.loadSaveSlots();

        wx.showToast({
          title: `成功导入 ${importData.saveSlots.length} 个存档`,
          icon: 'none',
          duration: 2000
        });
      }
    } catch (e) {
      console.error('导入存档失败:', e);
      wx.showToast({
        title: '导入失败',
        icon: 'none',
        duration: 2000
      });
    }
  },

  // 返回
  onBack() {
    wx.navigateBack({
      fail: (err) => {
        console.error('返回失败:', err);
      }
    });
  },

  // 关闭
  onClose() {
    this.onBack();
  },

  // 格式化日期
  formatDate(date) {
    const year = date.getFullYear();
    const month = (date.getMonth() + 1).toString().padStart(2, '0');
    const day = date.getDate().toString().padStart(2, '0');
    const hours = date.getHours().toString().padStart(2, '0');
    const minutes = date.getMinutes().toString().padStart(2, '0');
    const seconds = date.getSeconds().toString().padStart(2, '0');

    return `${year}-${month}-${day} ${hours}:${minutes}:${seconds}`;
  },

  // 计算游戏时长
  calculatePlayTime() {
    // 这里应该计算实际游戏时长
    // 暂时返回模拟数据
    const hours = Math.floor(Math.random() * 10);
    const minutes = Math.floor(Math.random() * 60);
    const seconds = Math.floor(Math.random() * 60);

    return `${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
  },

  // 获取存档统计
  getSaveStats() {
    const { saveSlots } = this.data;

    const totalSlots = saveSlots.length;
    const usedSlots = saveSlots.filter(slot => !slot.isEmpty).length;
    const emptySlots = totalSlots - usedSlots;

    return {
      totalSlots,
      usedSlots,
      emptySlots
    };
  },

  // 检查是否有存档
  hasSaveData() {
    return this.data.saveSlots.some(slot => !slot.isEmpty);
  },

  // 获取最新存档
  getLatestSave() {
    const { saveSlots } = this.data;
    const filledSlots = saveSlots.filter(slot => !slot.isEmpty);

    if (filledSlots.length === 0) {
      return null;
    }

    // 按时间排序
    filledSlots.sort((a, b) => {
      return new Date(b.saveTime) - new Date(a.saveTime);
    });

    return filledSlots[0];
  },

  // 获取存档数量
  getSaveCount() {
    return this.data.saveSlots.filter(slot => !slot.isEmpty).length;
  },

  // 检查槽位是否为空
  isSlotEmpty(slotIndex) {
    return this.data.saveSlots[slotIndex]?.isEmpty || false;
  },

  // 获取槽位数据
  getSlotData(slotIndex) {
    return this.data.saveSlots[slotIndex] || null;
  },

  // 清空所有存档
  clearAllSaves() {
    this.onDeleteAllSaves();
  },

  // 备份存档
  backupSaves() {
    this.onExportSaves();
  },

  // 恢复存档
  restoreSaves() {
    this.onImportSaves();
  },

  // 自动保存
  autoSave() {
    // 找到第一个空槽位
    const emptyIndex = this.data.saveSlots.findIndex(slot => slot.isEmpty);

    if (emptyIndex !== -1) {
      this.saveToSlot(emptyIndex);
    }
  },

  // 检查存档完整性
  checkSaveIntegrity(slotIndex) {
    try {
      const gameState = app.globalData.gameState;
      const saveData = gameState.saveSlots[slotIndex];

      if (!saveData) {
        return false;
      }

      // 检查必要字段
      const requiredFields = ['timestamp', 'chapterId', 'sanity', 'gameState'];
      const hasAllFields = requiredFields.every(field => saveData[field] !== undefined);

      return hasAllFields;
    } catch (e) {
      console.error('检查存档完整性失败:', e);
      return false;
    }
  },

  // 修复存档
  repairSave(slotIndex) {
    try {
      const gameState = app.globalData.gameState;
      const saveData = gameState.saveSlots[slotIndex];

      if (!saveData) {
        return false;
      }

      // 补充缺失字段
      if (!saveData.timestamp) {
        saveData.timestamp = Date.now();
      }

      if (!saveData.saveTime) {
        saveData.saveTime = this.formatDate(new Date(saveData.timestamp));
      }

      if (!saveData.chapterName) {
        const gameConfig = app.globalData.gameConfig;
        saveData.chapterName = gameConfig.chapters[saveData.chapterId - 1]?.name || '未知章节';
      }

      if (!saveData.sanity) {
        saveData.sanity = 100;
      }

      if (!saveData.thumbnail) {
        saveData.thumbnail = '/images/save_thumbnails/chapter_' + (saveData.chapterId || 1) + '.png';
      }

      if (!saveData.playTime) {
        saveData.playTime = '00:00:00';
      }

      if (!saveData.cluesFound) {
        saveData.cluesFound = 0;
      }

      if (!saveData.totalClues) {
        saveData.totalClues = 20;
      }

      // 保存修复后的数据
      gameState.saveSlots[slotIndex] = saveData;
      app.saveGameData();

      return true;
    } catch (e) {
      console.error('修复存档失败:', e);
      return false;
    }
  },

  // 获取存档版本
  getSaveVersion(slotIndex) {
    try {
      const gameState = app.globalData.gameState;
      const saveData = gameState.saveSlots[slotIndex];

      if (saveData && saveData.gameState) {
        return saveData.gameState.version || '1.0.0';
      }

      return null;
    } catch (e) {
      console.error('获取存档版本失败:', e);
      return null;
    }
  },

  // 检查存档兼容性
  checkSaveCompatibility(slotIndex) {
    try {
      const saveVersion = this.getSaveVersion(slotIndex);
      const currentVersion = app.globalData.gameConfig.version;

      if (!saveVersion) {
        return true; // 假设兼容
      }

      // 简单版本比较
      const saveParts = saveVersion.split('.').map(Number);
      const currentParts = currentVersion.split('.').map(Number);

      // 主版本号必须相同
      return saveParts[0] === currentParts[0];
    } catch (e) {
      console.error('检查存档兼容性失败:', e);
      return true;
    }
  },

  // 获取存档大小
  getSaveSize(slotIndex) {
    try {
      const gameState = app.globalData.gameState;
      const saveData = gameState.saveSlots[slotIndex];

      if (!saveData) {
        return 0;
      }

      const jsonData = JSON.stringify(saveData);
      return jsonData.length;
    } catch (e) {
      console.error('获取存档大小失败:', e);
      return 0;
    }
  },

  // 格式化存档大小
  formatSaveSize(bytes) {
    if (bytes < 1024) {
      return bytes + ' B';
    } else if (bytes < 1024 * 1024) {
      return (bytes / 1024).toFixed(2) + ' KB';
    } else {
      return (bytes / (1024 * 1024)).toFixed(2) + ' MB';
    }
  },

  // 获取所有存档的总大小
  getTotalSaveSize() {
    let totalSize = 0;

    for (let i = 0; i < this.data.maxSaveSlots; i++) {
      totalSize += this.getSaveSize(i);
    }

    return totalSize;
  },

  // 压缩存档
  compressSave(slotIndex) {
    // 这里可以实现存档压缩逻辑
    // 暂时返回原始大小
    return this.getSaveSize(slotIndex);
  }
});