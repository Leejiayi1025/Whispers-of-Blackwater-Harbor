// utils/util.js - 工具函数

/**
 * 格式化日期
 * @param {Date} date - 日期对象
 * @param {string} format - 格式化模板
 * @returns {string} 格式化后的日期字符串
 */
const formatDate = (date, format = 'YYYY-MM-DD HH:mm:ss') => {
  const year = date.getFullYear();
  const month = (date.getMonth() + 1).toString().padStart(2, '0');
  const day = date.getDate().toString().padStart(2, '0');
  const hours = date.getHours().toString().padStart(2, '0');
  const minutes = date.getMinutes().toString().padStart(2, '0');
  const seconds = date.getSeconds().toString().padStart(2, '0');

  return format
    .replace('YYYY', year)
    .replace('MM', month)
    .replace('DD', day)
    .replace('HH', hours)
    .replace('mm', minutes)
    .replace('ss', seconds);
};

/**
 * 格式化游戏时长
 * @param {number} seconds - 秒数
 * @returns {string} 格式化后的时长字符串
 */
const formatPlayTime = (seconds) => {
  const hours = Math.floor(seconds / 3600);
  const minutes = Math.floor((seconds % 3600) / 60);
  const secs = seconds % 60;

  return `${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
};

/**
 * 解析游戏时长
 * @param {string} timeString - 时长字符串
 * @returns {number} 秒数
 */
const parsePlayTime = (timeString) => {
  const parts = timeString.split(':');
  const hours = parseInt(parts[0]) || 0;
  const minutes = parseInt(parts[1]) || 0;
  const seconds = parseInt(parts[2]) || 0;

  return hours * 3600 + minutes * 60 + seconds;
};

/**
 * 生成唯一ID
 * @returns {string} 唯一ID
 */
const generateId = () => {
  return Date.now().toString(36) + Math.random().toString(36).substr(2);
};

/**
 * 深拷贝对象
 * @param {any} obj - 要拷贝的对象
 * @returns {any} 拷贝后的对象
 */
const deepClone = (obj) => {
  if (obj === null || typeof obj !== 'object') {
    return obj;
  }

  if (obj instanceof Date) {
    return new Date(obj.getTime());
  }

  if (obj instanceof Array) {
    return obj.map(item => deepClone(item));
  }

  if (obj instanceof Object) {
    const copy = {};
    Object.keys(obj).forEach(key => {
      copy[key] = deepClone(obj[key]);
    });
    return copy;
  }

  return obj;
};

/**
 * 防抖函数
 * @param {Function} func - 要防抖的函数
 * @param {number} wait - 等待时间
 * @returns {Function} 防抖后的函数
 */
const debounce = (func, wait) => {
  let timeout;
  return function executedFunction(...args) {
    const later = () => {
      clearTimeout(timeout);
      func(...args);
    };
    clearTimeout(timeout);
    timeout = setTimeout(later, wait);
  };
};

/**
 * 节流函数
 * @param {Function} func - 要节流的函数
 * @param {number} limit - 限制时间
 * @returns {Function} 节流后的函数
 */
const throttle = (func, limit) => {
  let inThrottle;
  return function executedFunction(...args) {
    if (!inThrottle) {
      func(...args);
      inThrottle = true;
      setTimeout(() => inThrottle = false, limit);
    }
  };
};

/**
 * 检查是否为空值
 * @param {any} value - 要检查的值
 * @returns {boolean} 是否为空
 */
const isEmpty = (value) => {
  if (value === null || value === undefined) {
    return true;
  }

  if (typeof value === 'string') {
    return value.trim().length === 0;
  }

  if (Array.isArray(value)) {
    return value.length === 0;
  }

  if (typeof value === 'object') {
    return Object.keys(value).length === 0;
  }

  return false;
};

/**
 * 安全的JSON解析
 * @param {string} jsonString - JSON字符串
 * @param {any} defaultValue - 默认值
 * @returns {any} 解析后的对象
 */
const safeJsonParse = (jsonString, defaultValue = null) => {
  try {
    return JSON.parse(jsonString);
  } catch (e) {
    console.error('JSON解析失败:', e);
    return defaultValue;
  }
};

/**
 * 安全的本地存储获取
 * @param {string} key - 存储键
 * @param {any} defaultValue - 默认值
 * @returns {any} 存储的值
 */
const getStorage = (key, defaultValue = null) => {
  try {
    const value = wx.getStorageSync(key);
    return value || defaultValue;
  } catch (e) {
    console.error('获取存储失败:', e);
    return defaultValue;
  }
};

/**
 * 安全的本地存储设置
 * @param {string} key - 存储键
 * @param {any} value - 存储值
 * @returns {boolean} 是否成功
 */
const setStorage = (key, value) => {
  try {
    wx.setStorageSync(key, value);
    return true;
  } catch (e) {
    console.error('设置存储失败:', e);
    return false;
  }
};

/**
 * 安全的本地存储删除
 * @param {string} key - 存储键
 * @returns {boolean} 是否成功
 */
const removeStorage = (key) => {
  try {
    wx.removeStorageSync(key);
    return true;
  } catch (e) {
    console.error('删除存储失败:', e);
    return false;
  }
};

/**
 * 显示提示
 * @param {string} title - 提示标题
 * @param {string} icon - 图标类型
 * @param {number} duration - 显示时长
 */
const showToast = (title, icon = 'none', duration = 2000) => {
  wx.showToast({
    title,
    icon,
    duration
  });
};

/**
 * 显示模态对话框
 * @param {string} title - 对话框标题
 * @param {string} content - 对话框内容
 * @param {boolean} showCancel - 是否显示取消按钮
 * @returns {Promise} 对话框结果
 */
const showModal = (title, content, showCancel = true) => {
  return new Promise((resolve) => {
    wx.showModal({
      title,
      content,
      showCancel,
      success: (res) => {
        resolve(res.confirm);
      },
      fail: () => {
        resolve(false);
      }
    });
  });
};

/**
 * 显示加载提示
 * @param {string} title - 提示标题
 * @param {boolean} mask - 是否显示遮罩
 */
const showLoading = (title = '加载中...', mask = true) => {
  wx.showLoading({
    title,
    mask
  });
};

/**
 * 隐藏加载提示
 */
const hideLoading = () => {
  wx.hideLoading();
};

/**
 * 获取系统信息
 * @returns {Object} 系统信息
 */
const getSystemInfo = () => {
  try {
    return wx.getSystemInfoSync();
  } catch (e) {
    console.error('获取系统信息失败:', e);
    return {};
  }
};

/**
 * 获取网络状态
 * @returns {Promise} 网络状态
 */
const getNetworkStatus = () => {
  return new Promise((resolve) => {
    wx.getNetworkType({
      success: (res) => {
        resolve({
          isConnected: res.networkType !== 'none',
          networkType: res.networkType
        });
      },
      fail: () => {
        resolve({
          isConnected: false,
          networkType: 'none'
        });
      }
    });
  });
};

/**
 * 震动反馈
 * @param {string} type - 震动类型
 */
const vibrate = (type = 'short') => {
  try {
    if (type === 'short') {
      wx.vibrateShort({
        type: 'medium'
      });
    } else if (type === 'long') {
      wx.vibrateLong();
    }
  } catch (e) {
    console.error('震动失败:', e);
  }
};

/**
 * 限制数值范围
 * @param {number} value - 数值
 * @param {number} min - 最小值
 * @param {number} max - 最大值
 * @returns {number} 限制后的数值
 */
const clamp = (value, min, max) => {
  return Math.min(Math.max(value, min), max);
};

/**
 * 随机整数
 * @param {number} min - 最小值
 * @param {number} max - 最大值
 * @returns {number} 随机整数
 */
const randomInt = (min, max) => {
  return Math.floor(Math.random() * (max - min + 1)) + min;
};

/**
 * 随机浮点数
 * @param {number} min - 最小值
 * @param {number} max - 最大值
 * @returns {number} 随机浮点数
 */
const randomFloat = (min, max) => {
  return Math.random() * (max - min) + min;
};

/**
 * 数组洗牌
 * @param {Array} array - 数组
 * @returns {Array} 洗牌后的数组
 */
const shuffleArray = (array) => {
  const newArray = [...array];
  for (let i = newArray.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [newArray[i], newArray[j]] = [newArray[j], newArray[i]];
  }
  return newArray;
};

/**
 * 数组分块
 * @param {Array} array - 数组
 * @param {number} size - 块大小
 * @returns {Array} 分块后的数组
 */
const chunkArray = (array, size) => {
  const chunks = [];
  for (let i = 0; i < array.length; i += size) {
    chunks.push(array.slice(i, i + size));
  }
  return chunks;
};

/**
 * 对象转查询字符串
 * @param {Object} obj - 对象
 * @returns {string} 查询字符串
 */
const objectToQueryString = (obj) => {
  return Object.keys(obj)
    .filter(key => obj[key] !== undefined && obj[key] !== null)
    .map(key => `${encodeURIComponent(key)}=${encodeURIComponent(obj[key])}`)
    .join('&');
};

/**
 * 查询字符串转对象
 * @param {string} queryString - 查询字符串
 * @returns {Object} 对象
 */
const queryStringToObject = (queryString) => {
  if (!queryString) return {};

  return queryString
    .replace(/^\?/, '')
    .split('&')
    .reduce((acc, pair) => {
      const [key, value] = pair.split('=');
      acc[decodeURIComponent(key)] = decodeURIComponent(value || '');
      return acc;
    }, {});
};

/**
 * 延迟执行
 * @param {number} ms - 延迟毫秒数
 * @returns {Promise} Promise对象
 */
const delay = (ms) => {
  return new Promise(resolve => setTimeout(resolve, ms));
};

/**
 * 重试执行
 * @param {Function} fn - 要执行的函数
 * @param {number} maxRetries - 最大重试次数
 * @param {number} delayMs - 重试延迟
 * @returns {Promise} Promise对象
 */
const retry = async (fn, maxRetries = 3, delayMs = 1000) => {
  let lastError;

  for (let i = 0; i < maxRetries; i++) {
    try {
      return await fn();
    } catch (e) {
      lastError = e;
      if (i < maxRetries - 1) {
        await delay(delayMs);
      }
    }
  }

  throw lastError;
};

module.exports = {
  formatDate,
  formatPlayTime,
  parsePlayTime,
  generateId,
  deepClone,
  debounce,
  throttle,
  isEmpty,
  safeJsonParse,
  getStorage,
  setStorage,
  removeStorage,
  showToast,
  showModal,
  showLoading,
  hideLoading,
  getSystemInfo,
  getNetworkStatus,
  vibrate,
  clamp,
  randomInt,
  randomFloat,
  shuffleArray,
  chunkArray,
  objectToQueryString,
  queryStringToObject,
  delay,
  retry
};