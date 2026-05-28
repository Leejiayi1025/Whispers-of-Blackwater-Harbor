// pages/settings/settings.js - 游戏设置界面逻辑
const app = getApp();

Page({
  data: {
    // 设置数据
    settings: {
      // 画面设置
      brightness: 50,
      fullscreen: true,
      antialiasing: true,

      // 声音设置
      musicVolume: 50,
      sfxVolume: 50,
      isMuted: false,

      // 操作设置
      touchSensitivity: 50,
      autoSave: true,
      showHints: true
    },

    // 默认设置
    defaultSettings: {
      brightness: 50,
      fullscreen: true,
      antialiasing: true,
      musicVolume: 50,
      sfxVolume: 50,
      isMuted: false,
      touchSensitivity: 50,
      autoSave: true,
      showHints: true
    }
  },

  onLoad() {
    // 加载设置
    this.loadSettings();
  },

  onShow() {
    // 刷新设置
    this.loadSettings();
  },

  // 加载设置
  loadSettings() {
    try {
      const settings = wx.getStorageSync('gameSettings');

      if (settings) {
        this.setData({
          settings: JSON.parse(settings)
        });
      }
    } catch (e) {
      console.error('加载设置失败:', e);
    }
  },

  // 保存设置
  saveSettings() {
    try {
      wx.setStorageSync('gameSettings', JSON.stringify(this.data.settings));

      // 应用设置
      this.applySettings();

      wx.showToast({
        title: '设置已保存',
        icon: 'none',
        duration: 2000
      });
    } catch (e) {
      console.error('保存设置失败:', e);
      wx.showToast({
        title: '保存设置失败',
        icon: 'none',
        duration: 2000
      });
    }
  },

  // 应用设置
  applySettings() {
    const { settings } = this.data;

    // 应用亮度
    this.applyBrightness(settings.brightness);

    // 应用音量
    this.applyVolume(settings.musicVolume, settings.sfxVolume, settings.isMuted);

    // 应用其他设置
    app.globalData.gameState.settings = settings;
  },

  // 应用亮度
  applyBrightness(brightness) {
    // 这里应该调整游戏亮度
    // 暂时留空
  },

  // 应用音量
  applyVolume(musicVolume, sfxVolume, isMuted) {
    try {
      if (app.globalData.bgm) {
        app.globalData.bgm.volume = isMuted ? 0 : musicVolume / 100;
      }

      if (app.globalData.sfx) {
        Object.values(app.globalData.sfx).forEach(sfx => {
          if (sfx) {
            sfx.volume = isMuted ? 0 : sfxVolume / 100;
          }
        });
      }
    } catch (e) {
      console.error('应用音量设置失败:', e);
    }
  },

  // 亮度改变
  onBrightnessChange(e) {
    this.setData({
      'settings.brightness': e.detail.value
    });
  },

  // 全屏模式切换
  onFullscreenToggle() {
    this.setData({
      'settings.fullscreen': !this.data.settings.fullscreen
    });
  },

  // 抗锯齿切换
  onAntialiasingToggle() {
    this.setData({
      'settings.antialiasing': !this.data.settings.antialiasing
    });
  },

  // 音乐音量改变
  onMusicVolumeChange(e) {
    this.setData({
      'settings.musicVolume': e.detail.value
    });
  },

  // 音效音量改变
  onSfxVolumeChange(e) {
    this.setData({
      'settings.sfxVolume': e.detail.value
    });
  },

  // 静音切换
  onMuteToggle() {
    this.setData({
      'settings.isMuted': !this.data.settings.isMuted
    });
  },

  // 触控灵敏度改变
  onTouchSensitivityChange(e) {
    this.setData({
      'settings.touchSensitivity': e.detail.value
    });
  },

  // 自动存档切换
  onAutoSaveToggle() {
    this.setData({
      'settings.autoSave': !this.data.settings.autoSave
    });
  },

  // 提示开关切换
  onShowHintsToggle() {
    this.setData({
      'settings.showHints': !this.data.settings.showHints
    });
  },

  // 清除本地存档
  onClearLocalData() {
    wx.showModal({
      title: '清除本地存档',
      content: '确定要清除所有本地存档吗？此操作不可撤销。',
      success: (res) => {
        if (res.confirm) {
          try {
            // 清除存档数据
            wx.removeStorageSync('gameData');

            // 重置全局状态
            app.globalData.gameState.saveSlots = [];

            wx.showToast({
              title: '本地存档已清除',
              icon: 'none',
              duration: 2000
            });
          } catch (e) {
            console.error('清除本地存档失败:', e);
          }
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

  // 关于游戏
  onAbout() {
    wx.showModal({
      title: '关于游戏',
      content: '《黑水港的低语》\n版本: V 1.0.0\n\n一款克苏鲁风格的恐怖解谜游戏。\n\n在黑水港的迷雾中，你将探索古老的秘密，面对来自深渊的恐惧。保持理智，揭开真相，或者成为疯狂的牺牲品...',
      showCancel: false,
      confirmText: '知道了'
    });
  },

  // 恢复默认设置
  onResetDefaults() {
    wx.showModal({
      title: '恢复默认设置',
      content: '确定要恢复所有设置为默认值吗？',
      success: (res) => {
        if (res.confirm) {
          this.setData({
            settings: { ...this.data.defaultSettings }
          });

          this.saveSettings();

          wx.showToast({
            title: '已恢复默认设置',
            icon: 'none',
            duration: 2000
          });
        }
      }
    });
  },

  // 应用设置
  onApplySettings() {
    this.saveSettings();
  },

  // 返回
  onBack() {
    this.saveSettings();
    wx.navigateBack({
      fail: (err) => {
        console.error('返回失败:', err);
      }
    });
  },

  // 关闭
  onClose() {
    this.saveSettings();
    wx.navigateBack({
      fail: (err) => {
        console.error('返回失败:', err);
      }
    });
  },

  // 获取设置
  getSettings() {
    return this.data.settings;
  },

  // 获取特定设置
  getSetting(key) {
    return this.data.settings[key];
  },

  // 设置特定设置
  setSetting(key, value) {
    this.setData({
      [`settings.${key}`]: value
    });
  },

  // 检查设置是否为默认值
  isDefaultSetting(key) {
    return this.data.settings[key] === this.data.defaultSettings[key];
  },

  // 检查所有设置是否为默认值
  isAllDefaultSettings() {
    const { settings, defaultSettings } = this.data;

    return Object.keys(defaultSettings).every(key => {
      return settings[key] === defaultSettings[key];
    });
  },

  // 获取已修改的设置
  getModifiedSettings() {
    const { settings, defaultSettings } = this.data;
    const modified = {};

    Object.keys(defaultSettings).forEach(key => {
      if (settings[key] !== defaultSettings[key]) {
        modified[key] = {
          current: settings[key],
          default: defaultSettings[key]
        };
      }
    });

    return modified;
  },

  // 导出设置
  exportSettings() {
    const exportData = {
      timestamp: Date.now(),
      settings: this.data.settings
    };

    const jsonData = JSON.stringify(exportData, null, 2);

    wx.setClipboardData({
      data: jsonData,
      success: () => {
        wx.showToast({
          title: '设置已复制到剪贴板',
          icon: 'none',
          duration: 2000
        });
      }
    });
  },

  // 导入设置
  importSettings(jsonData) {
    try {
      const importData = JSON.parse(jsonData);

      if (importData.settings) {
        this.setData({
          settings: { ...this.data.settings, ...importData.settings }
        });

        this.saveSettings();

        wx.showToast({
          title: '设置已导入',
          icon: 'none',
          duration: 2000
        });
      }
    } catch (e) {
      console.error('导入设置失败:', e);
      wx.showToast({
        title: '导入失败',
        icon: 'none',
        duration: 2000
      });
    }
  },

  // 重置特定设置
  resetSetting(key) {
    if (this.data.defaultSettings[key] !== undefined) {
      this.setData({
        [`settings.${key}`]: this.data.defaultSettings[key]
      });
    }
  },

  // 获取设置描述
  getSettingDescription(key) {
    const descriptions = {
      brightness: '调整游戏画面的亮度',
      fullscreen: '是否启用全屏模式',
      antialiasing: '是否启用抗锯齿效果',
      musicVolume: '调整背景音乐的音量',
      sfxVolume: '调整游戏音效的音量',
      isMuted: '是否静音所有声音',
      touchSensitivity: '调整触控操作的灵敏度',
      autoSave: '是否在关键时刻自动存档',
      showHints: '是否显示游戏提示'
    };

    return descriptions[key] || '';
  },

  // 获取设置范围
  getSettingRange(key) {
    const ranges = {
      brightness: { min: 0, max: 100, step: 1 },
      musicVolume: { min: 0, max: 100, step: 1 },
      sfxVolume: { min: 0, max: 100, step: 1 },
      touchSensitivity: { min: 0, max: 100, step: 1 }
    };

    return ranges[key] || { min: 0, max: 100, step: 1 };
  },

  // 检查设置是否有效
  isSettingValid(key, value) {
    const range = this.getSettingRange(key);

    if (range.min !== undefined && value < range.min) {
      return false;
    }

    if (range.max !== undefined && value > range.max) {
      return false;
    }

    return true;
  },

  // 验证所有设置
  validateSettings() {
    const { settings } = this.data;
    const errors = [];

    Object.keys(settings).forEach(key => {
      if (!this.isSettingValid(key, settings[key])) {
        errors.push({
          key,
          value: settings[key],
          message: `${key} 的值无效`
        });
      }
    });

    return {
      isValid: errors.length === 0,
      errors
    };
  },

  // 获取设置统计
  getSettingsStats() {
    const { settings, defaultSettings } = this.data;

    const total = Object.keys(defaultSettings).length;
    const modified = Object.keys(defaultSettings).filter(key => {
      return settings[key] !== defaultSettings[key];
    }).length;

    return {
      total,
      modified,
      default: total - modified
    };
  },

  // 分享设置
  onShareSettings() {
    return {
      title: '《黑水港的低语》游戏设置',
      path: '/pages/settings/settings',
      imageUrl: '/images/settings_share.png'
    };
  },

  // 备份设置
  backupSettings() {
    this.exportSettings();
  },

  // 恢复设置
  restoreSettings() {
    wx.showModal({
      title: '恢复设置',
      content: '请将设置数据粘贴到剪贴板，然后点击确定。',
      success: (res) => {
        if (res.confirm) {
          wx.getClipboardData({
            success: (res) => {
              if (res.data) {
                this.importSettings(res.data);
              }
            }
          });
        }
      }
    });
  }
});