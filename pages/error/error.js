// pages/error/error.js - 错误提示界面逻辑
const app = getApp();

Page({
  data: {
    // 错误信息
    errorTitle: '发生错误',
    errorMessage: '游戏遇到了一个意外错误，请稍后重试。',
    errorCode: '',
    errorDetails: '',

    // 详细信息状态
    showDetails: false,
    detailsExpanded: false,

    // 错误类型
    errorType: 'unknown', // unknown, network, storage, permission, crash

    // 重试次数
    retryCount: 0,
    maxRetryCount: 3,

    // 回调函数
    onRetryCallback: null,
    onReturnCallback: null
  },

  onLoad(options) {
    // 设置错误信息
    if (options.title) {
      this.setData({ errorTitle: decodeURIComponent(options.title) });
    }

    if (options.message) {
      this.setData({ errorMessage: decodeURIComponent(options.message) });
    }

    if (options.code) {
      this.setData({ errorCode: options.code });
    }

    if (options.details) {
      this.setData({
        errorDetails: decodeURIComponent(options.details),
        showDetails: true
      });
    }

    if (options.type) {
      this.setData({ errorType: options.type });
    }

    // 记录错误
    this.logError();
  },

  // 记录错误
  logError() {
    const error = {
      type: this.data.errorType,
      title: this.data.errorTitle,
      message: this.data.errorMessage,
      code: this.data.errorCode,
      details: this.data.errorDetails,
      timestamp: Date.now()
    };

    try {
      const errorLogs = wx.getStorageSync('errorLogs') || [];
      errorLogs.push(error);

      // 只保留最近50条错误日志
      if (errorLogs.length > 50) {
        errorLogs.shift();
      }

      wx.setStorageSync('errorLogs', errorLogs);
    } catch (e) {
      console.error('记录错误日志失败:', e);
    }
  },

  // 重试操作
  onRetry() {
    const { retryCount, maxRetryCount } = this.data;

    if (retryCount >= maxRetryCount) {
      wx.showToast({
        title: '重试次数已达上限',
        icon: 'none',
        duration: 2000
      });
      return;
    }

    this.setData({
      retryCount: retryCount + 1
    });

    // 执行重试回调
    if (this.data.onRetryCallback) {
      this.data.onRetryCallback();
    } else {
      // 默认重试行为
      this.defaultRetry();
    }
  },

  // 默认重试行为
  defaultRetry() {
    wx.showToast({
      title: '正在重试...',
      icon: 'none',
      duration: 1000
    });

    // 返回上一页
    setTimeout(() => {
      wx.navigateBack({
        fail: (err) => {
          console.error('返回失败:', err);
          // 如果无法返回，跳转到主菜单
          wx.redirectTo({
            url: '/pages/menu/menu'
          });
        }
      });
    }, 1000);
  },

  // 返回操作
  onReturn() {
    // 执行返回回调
    if (this.data.onReturnCallback) {
      this.data.onReturnCallback();
    } else {
      // 默认返回行为
      this.defaultReturn();
    }
  },

  // 默认返回行为
  defaultReturn() {
    wx.navigateBack({
      fail: (err) => {
        console.error('返回失败:', err);
        // 如果无法返回，跳转到主菜单
        wx.redirectTo({
          url: '/pages/menu/menu'
        });
      }
    });
  },

  // 切换详情展开状态
  onToggleDetails() {
    this.setData({
      detailsExpanded: !this.data.detailsExpanded
    });
  },

  // 设置错误信息
  setError(title, message, code, details) {
    const data = {};

    if (title) data.errorTitle = title;
    if (message) data.errorMessage = message;
    if (code) data.errorCode = code;
    if (details) {
      data.errorDetails = details;
      data.showDetails = true;
    }

    this.setData(data);
  },

  // 设置错误类型
  setErrorType(type) {
    this.setData({ errorType: type });
  },

  // 设置重试回调
  setRetryCallback(callback) {
    this.setData({ onRetryCallback: callback });
  },

  // 设置返回回调
  setReturnCallback(callback) {
    this.setData({ onReturnCallback: callback });
  },

  // 获取错误信息
  getErrorInfo() {
    return {
      type: this.data.errorType,
      title: this.data.errorTitle,
      message: this.data.errorMessage,
      code: this.data.errorCode,
      details: this.data.errorDetails,
      retryCount: this.data.retryCount
    };
  },

  // 获取错误日志
  getErrorLogs() {
    try {
      return wx.getStorageSync('errorLogs') || [];
    } catch (e) {
      console.error('获取错误日志失败:', e);
      return [];
    }
  },

  // 清除错误日志
  clearErrorLogs() {
    try {
      wx.removeStorageSync('errorLogs');
    } catch (e) {
      console.error('清除错误日志失败:', e);
    }
  },

  // 检查是否可以重试
  canRetry() {
    return this.data.retryCount < this.data.maxRetryCount;
  },

  // 获取剩余重试次数
  getRemainingRetries() {
    return this.data.maxRetryCount - this.data.retryCount;
  },

  // 重置重试次数
  resetRetryCount() {
    this.setData({ retryCount: 0 });
  },

  // 获取错误统计
  getErrorStats() {
    try {
      const errorLogs = wx.getStorageSync('errorLogs') || [];

      const stats = {
        total: errorLogs.length,
        byType: {},
        recent: errorLogs.slice(-10)
      };

      errorLogs.forEach(log => {
        if (!stats.byType[log.type]) {
          stats.byType[log.type] = 0;
        }
        stats.byType[log.type]++;
      });

      return stats;
    } catch (e) {
      console.error('获取错误统计失败:', e);
      return {
        total: 0,
        byType: {},
        recent: []
      };
    }
  },

  // 导出错误日志
  exportErrorLogs() {
    try {
      const errorLogs = wx.getStorageSync('errorLogs') || [];

      const exportData = {
        timestamp: Date.now(),
        errorLogs: errorLogs
      };

      const jsonData = JSON.stringify(exportData, null, 2);

      wx.setClipboardData({
        data: jsonData,
        success: () => {
          wx.showToast({
            title: '错误日志已复制到剪贴板',
            icon: 'none',
            duration: 2000
          });
        }
      });
    } catch (e) {
      console.error('导出错误日志失败:', e);
    }
  },

  // 报告错误
  reportError() {
    const errorInfo = this.getErrorInfo();

    // 这里应该将错误报告发送到服务器
    // 暂时只是显示提示
    wx.showModal({
      title: '报告错误',
      content: '错误报告已准备发送。是否要复制错误信息到剪贴板？',
      confirmText: '复制',
      cancelText: '取消',
      success: (res) => {
        if (res.confirm) {
          this.exportErrorLogs();
        }
      }
    });
  },

  // 获取错误建议
  getErrorSuggestion() {
    const { errorType } = this.data;

    const suggestions = {
      network: '请检查您的网络连接是否正常，然后重试。',
      storage: '请检查设备存储空间是否充足，或尝试清除缓存。',
      permission: '请检查应用权限设置，确保已授予必要权限。',
      crash: '游戏遇到了严重错误，请尝试重启游戏。',
      unknown: '请稍后重试，如果问题持续存在，请联系客服。'
    };

    return suggestions[errorType] || suggestions.unknown;
  },

  // 显示错误建议
  showErrorSuggestion() {
    const suggestion = this.getErrorSuggestion();

    wx.showModal({
      title: '解决建议',
      content: suggestion,
      showCancel: false,
      confirmText: '知道了'
    });
  },

  // 检查是否是网络错误
  isNetworkError() {
    return this.data.errorType === 'network';
  },

  // 检查是否是存储错误
  isStorageError() {
    return this.data.errorType === 'storage';
  },

  // 检查是否是权限错误
  isPermissionError() {
    return this.data.errorType === 'permission';
  },

  // 检查是否是崩溃错误
  isCrashError() {
    return this.data.errorType === 'crash';
  },

  // 获取错误类型描述
  getErrorTypeDescription() {
    const { errorType } = this.data;

    const descriptions = {
      network: '网络错误',
      storage: '存储错误',
      permission: '权限错误',
      crash: '游戏崩溃',
      unknown: '未知错误'
    };

    return descriptions[errorType] || descriptions.unknown;
  },

  // 获取错误图标
  getErrorIcon() {
    const { errorType } = this.data;

    const icons = {
      network: '🌐',
      storage: '💾',
      permission: '🔐',
      crash: '💥',
      unknown: '⚠️'
    };

    return icons[errorType] || icons.unknown;
  },

  // 获取错误颜色
  getErrorColor() {
    const { errorType } = this.data;

    const colors = {
      network: '#ffb4ab',
      storage: '#ffb4ab',
      permission: '#ffb4ab',
      crash: '#ff5252',
      unknown: '#ffb4ab'
    };

    return colors[errorType] || colors.unknown;
  },

  // 格式化错误时间
  formatErrorTime(timestamp) {
    const date = new Date(timestamp);
    const year = date.getFullYear();
    const month = (date.getMonth() + 1).toString().padStart(2, '0');
    const day = date.getDate().toString().padStart(2, '0');
    const hours = date.getHours().toString().padStart(2, '0');
    const minutes = date.getMinutes().toString().padStart(2, '0');
    const seconds = date.getSeconds().toString().padStart(2, '0');

    return `${year}-${month}-${day} ${hours}:${minutes}:${seconds}`;
  },

  // 获取最近的错误
  getRecentError() {
    try {
      const errorLogs = wx.getStorageSync('errorLogs') || [];

      if (errorLogs.length === 0) {
        return null;
      }

      return errorLogs[errorLogs.length - 1];
    } catch (e) {
      console.error('获取最近错误失败:', e);
      return null;
    }
  },

  // 检查是否有错误
  hasErrors() {
    try {
      const errorLogs = wx.getStorageSync('errorLogs') || [];
      return errorLogs.length > 0;
    } catch (e) {
      console.error('检查错误失败:', e);
      return false;
    }
  },

  // 获取错误数量
  getErrorCount() {
    try {
      const errorLogs = wx.getStorageSync('errorLogs') || [];
      return errorLogs.length;
    } catch (e) {
      console.error('获取错误数量失败:', e);
      return 0;
    }
  },

  // 清除所有错误数据
  clearAllErrorData() {
    try {
      wx.removeStorageSync('errorLogs');

      wx.showToast({
        title: '错误数据已清除',
        icon: 'none',
        duration: 2000
      });
    } catch (e) {
      console.error('清除错误数据失败:', e);
    }
  },

  // 分享错误信息
  onShareError() {
    const errorInfo = this.getErrorInfo();

    return {
      title: `《黑水港的低语》错误: ${errorInfo.title}`,
      path: '/pages/error/error',
      imageUrl: '/images/error_share.png'
    };
  }
});