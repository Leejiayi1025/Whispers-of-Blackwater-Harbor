// pages/chase/chase.js - 追逐战紧急界面逻辑
const app = getApp();

Page({
  data: {
    // 心跳条
    heartbeatLevel: 100,

    // 躲藏状态
    canHide: true,
    isHiding: false,
    hidingProgress: 0,
    hidingDuration: 3000, // 躲藏持续时间（毫秒）

    // 被发现状态
    isDiscovered: false,

    // 追逐战结果
    chaseResult: null,

    // 追逐战参数
    chaseSpeed: 1, // 追逐速度
    chaseDistance: 100, // 追逐距离
    monsterDistance: 50, // 怪物距离

    // 计时器
    heartbeatTimer: null,
    chaseTimer: null,
    hidingTimer: null,
    progressTimer: null,

    // 音效
    bgm: null,
    sfx: {
      heartbeat: null,
      chase: null,
      hide: null,
      discovered: null
    },

    // 随机事件
    randomEvents: [
      { type: 'obstacle', message: '前方出现障碍物！', duration: 2000 },
      { type: 'shortcut', message: '发现捷径！', duration: 1500 },
      { type: 'monster', message: '怪物靠近了！', duration: 1000 }
    ],

    // 当前随机事件
    currentEvent: null
  },

  onLoad() {
    // 初始化追逐战
    this.initChase();

    // 开始心跳效果
    this.startHeartbeat();

    // 开始追逐战
    this.startChase();

    // 初始化音效
    this.initAudio();
  },

  onUnload() {
    // 停止所有计时器
    this.stopAllTimers();

    // 停止音效
    this.stopAudio();
  },

  onShow() {
    // 恢复追逐战
    if (!this.data.chaseResult) {
      this.startHeartbeat();
      this.startChase();
    }
  },

  onHide() {
    // 暂停追逐战
    this.stopAllTimers();
  },

  // 初始化追逐战
  initChase() {
    const gameState = app.globalData.gameState;

    // 根据理智值调整追逐难度
    const sanity = gameState.sanity || 100;
    const difficulty = Math.max(0.5, 1 - (sanity / 200));

    this.setData({
      chaseSpeed: 1 + difficulty,
      chaseDistance: 100,
      monsterDistance: 50,
      heartbeatLevel: 100
    });
  },

  // 开始心跳效果
  startHeartbeat() {
    // 清除旧的计时器
    if (this.data.heartbeatTimer) {
      clearInterval(this.data.heartbeatTimer);
    }

    // 心跳计时器
    const heartbeatTimer = setInterval(() => {
      this.updateHeartbeat();
    }, 100);

    this.setData({ heartbeatTimer });
  },

  // 更新心跳
  updateHeartbeat() {
    let { heartbeatLevel, monsterDistance, chaseSpeed } = this.data;

    // 根据怪物距离调整心跳
    const distanceFactor = monsterDistance / 100;
    const speedFactor = chaseSpeed / 2;

    // 心跳随怪物接近而加快
    heartbeatLevel = Math.max(0, heartbeatLevel - (0.5 * speedFactor * (1 - distanceFactor)));

    // 随机心跳波动
    if (Math.random() > 0.9) {
      heartbeatLevel = Math.min(100, heartbeatLevel + Math.random() * 10);
    }

    this.setData({ heartbeatLevel });

    // 检查心跳是否耗尽
    if (heartbeatLevel <= 0) {
      this.onHeartbeatExhausted();
    }
  },

  // 开始追逐战
  startChase() {
    // 清除旧的计时器
    if (this.data.chaseTimer) {
      clearInterval(this.data.chaseTimer);
    }

    // 追逐计时器
    const chaseTimer = setInterval(() => {
      this.updateChase();
    }, 100);

    this.setData({ chaseTimer });
  },

  // 更新追逐状态
  updateChase() {
    let { chaseDistance, monsterDistance, chaseSpeed } = this.data;

    // 怪物追赶
    monsterDistance -= chaseSpeed * 0.1;

    // 玩家移动（取决于操作）
    chaseDistance -= 0.1;

    // 随机事件
    if (Math.random() > 0.99) {
      this.triggerRandomEvent();
    }

    this.setData({
      chaseDistance: Math.max(0, chaseDistance),
      monsterDistance: Math.max(0, monsterDistance)
    });

    // 检查追逐结果
    if (monsterDistance <= 0) {
      this.onCaught();
    } else if (chaseDistance <= 0) {
      this.onEscaped();
    }
  },

  // 触发随机事件
  triggerRandomEvent() {
    const events = this.data.randomEvents;
    const event = events[Math.floor(Math.random() * events.length)];

    this.setData({ currentEvent: event });

    // 显示事件提示
    wx.showToast({
      title: event.message,
      icon: 'none',
      duration: event.duration
    });

    // 应用事件效果
    switch (event.type) {
      case 'obstacle':
        // 障碍物减速
        this.setData({
          chaseDistance: this.data.chaseDistance - 10
        });
        break;

      case 'shortcut':
        // 捷径加速
        this.setData({
          chaseDistance: this.data.chaseDistance + 20
        });
        break;

      case 'monster':
        // 怪物靠近
        this.setData({
          monsterDistance: this.data.monsterDistance - 15
        });
        break;
    }

    // 清除事件
    setTimeout(() => {
      this.setData({ currentEvent: null });
    }, event.duration);
  },

  // 躲藏按钮
  onHide() {
    if (this.data.isHiding || this.data.isDiscovered) return;

    this.setData({
      isHiding: true,
      hidingProgress: 0,
      canHide: false
    });

    // 停止追逐
    this.stopAllTimers();

    // 播放躲藏音效
    this.playSound('hide');

    // 开始躲藏进度
    this.startHidingProgress();
  },

  // 开始躲藏进度
  startHidingProgress() {
    const startTime = Date.now();
    const duration = this.data.hidingDuration;

    const progressTimer = setInterval(() => {
      const elapsed = Date.now() - startTime;
      const progress = Math.min(100, (elapsed / duration) * 100);

      this.setData({ hidingProgress: progress });

      if (progress >= 100) {
        clearInterval(progressTimer);
        this.onHidingComplete();
      }
    }, 50);

    this.setData({ progressTimer });
  },

  // 躲藏完成
  onHidingComplete() {
    this.setData({
      isHiding: false,
      hidingProgress: 0
    });

    // 躲藏成功
    this.onHidingSuccess();
  },

  // 躲藏成功
  onHidingSuccess() {
    // 增加理智值
    const newSanity = Math.min(100, app.globalData.gameState.sanity + 10);
    app.updateSanity(newSanity);

    // 显示结果
    this.setData({
      chaseResult: {
        title: '躲藏成功',
        message: '你成功躲过了怪物的追捕，理智值恢复了一些。'
      }
    });

    // 播放成功音效
    this.playSound('success');
  },

  // 被发现
  onDiscovered() {
    this.setData({
      isDiscovered: true,
      isHiding: false
    });

    // 播放被发现音效
    this.playSound('discovered');

    // 减少理智值
    const newSanity = Math.max(0, app.globalData.gameState.sanity - 20);
    app.updateSanity(newSanity);

    // 2秒后继续追逐
    setTimeout(() => {
      this.setData({
        isDiscovered: false,
        canHide: true
      });

      // 重新开始追逐
      this.startHeartbeat();
      this.startChase();
    }, 2000);
  },

  // 被抓住
  onCaught() {
    this.stopAllTimers();

    // 大幅减少理智值
    const newSanity = Math.max(0, app.globalData.gameState.sanity - 30);
    app.updateSanity(newSanity);

    // 显示结果
    this.setData({
      chaseResult: {
        title: '被抓住了',
        message: '怪物抓住了你，你感到理智在疯狂流失...'
      }
    });

    // 播放被抓音效
    this.playSound('caught');
  },

  // 逃脱成功
  onEscaped() {
    this.stopAllTimers();

    // 增加理智值
    const newSanity = Math.min(100, app.globalData.gameState.sanity + 15);
    app.updateSanity(newSanity);

    // 显示结果
    this.setData({
      chaseResult: {
        title: '逃脱成功',
        message: '你成功逃脱了怪物的追捕，暂时安全了。'
      }
    });

    // 播放逃脱音效
    this.playSound('escaped');
  },

  // 心跳耗尽
  onHeartbeatExhausted() {
    this.stopAllTimers();

    // 减少理智值
    const newSanity = Math.max(0, app.globalData.gameState.sanity - 25);
    app.updateSanity(newSanity);

    // 显示结果
    this.setData({
      chaseResult: {
        title: '理智崩溃',
        message: '恐惧压垮了你的理智，你无法继续前进了...'
      }
    });

    // 播放崩溃音效
    this.playSound('breakdown');
  },

  // 继续按钮
  onContinue() {
    const { chaseResult } = this.data;

    if (!chaseResult) return;

    // 检查理智值
    const sanity = app.globalData.gameState.sanity;

    if (sanity <= 0) {
      // 理智值为0，触发坏结局
      wx.redirectTo({
        url: '/pages/ending/ending?type=bad',
        fail: (err) => {
          console.error('导航失败:', err);
        }
      });
    } else {
      // 返回游戏主界面
      wx.navigateBack({
        fail: (err) => {
          console.error('返回失败:', err);
        }
      });
    }
  },

  // 停止所有计时器
  stopAllTimers() {
    const timers = ['heartbeatTimer', 'chaseTimer', 'hidingTimer', 'progressTimer'];

    timers.forEach(timerName => {
      if (this.data[timerName]) {
        clearInterval(this.data[timerName]);
        this.setData({ [timerName]: null });
      }
    });
  },

  // 初始化音效
  initAudio() {
    // 这里应该初始化音效
    // 由于小程序限制，实际音效加载需要根据项目资源调整
    try {
      // 背景音乐
      this.data.bgm = wx.createInnerAudioContext();
      this.data.bgm.src = '/audio/chase_bgm.mp3';
      this.data.bgm.loop = true;
      this.data.bgm.volume = 0.7;

      // 心跳音效
      this.data.sfx.heartbeat = wx.createInnerAudioContext();
      this.data.sfx.heartbeat.src = '/audio/heartbeat.mp3';
      this.data.sfx.heartbeat.loop = true;

      // 追逐音效
      this.data.sfx.chase = wx.createInnerAudioContext();
      this.data.sfx.chase.src = '/audio/chase.mp3';
      this.data.sfx.chase.loop = true;

      // 躲藏音效
      this.data.sfx.hide = wx.createInnerAudioContext();
      this.data.sfx.hide.src = '/audio/hide.mp3';

      // 被发现音效
      this.data.sfx.discovered = wx.createInnerAudioContext();
      this.data.sfx.discovered.src = '/audio/discovered.mp3';

      // 开始播放
      this.data.bgm.play();
      this.data.sfx.heartbeat.play();
      this.data.sfx.chase.play();
    } catch (e) {
      console.error('初始化音效失败:', e);
    }
  },

  // 播放音效
  playSound(soundName) {
    try {
      if (this.data.sfx[soundName]) {
        this.data.sfx[soundName].play();
      }
    } catch (e) {
      console.error('播放音效失败:', e);
    }
  },

  // 停止音效
  stopAudio() {
    try {
      if (this.data.bgm) {
        this.data.bgm.stop();
        this.data.bgm.destroy();
      }

      Object.values(this.data.sfx).forEach(sfx => {
        if (sfx) {
          sfx.stop();
          sfx.destroy();
        }
      });
    } catch (e) {
      console.error('停止音效失败:', e);
    }
  },

  // 调整追逐难度
  adjustDifficulty(level) {
    const difficultyMap = {
      easy: { chaseSpeed: 0.5, monsterDistance: 70 },
      normal: { chaseSpeed: 1, monsterDistance: 50 },
      hard: { chaseSpeed: 1.5, monsterDistance: 30 }
    };

    const difficulty = difficultyMap[level] || difficultyMap.normal;

    this.setData({
      chaseSpeed: difficulty.chaseSpeed,
      monsterDistance: difficulty.monsterDistance
    });
  },

  // 暂停追逐战
  pauseChase() {
    this.stopAllTimers();
    this.stopAudio();
  },

  // 恢复追逐战
  resumeChase() {
    if (!this.data.chaseResult) {
      this.startHeartbeat();
      this.startChase();
      this.initAudio();
    }
  },

  // 重置追逐战
  resetChase() {
    this.stopAllTimers();

    this.setData({
      heartbeatLevel: 100,
      canHide: true,
      isHiding: false,
      hidingProgress: 0,
      isDiscovered: false,
      chaseResult: null,
      chaseDistance: 100,
      monsterDistance: 50,
      currentEvent: null
    });

    this.initChase();
  },

  // 获取追逐战状态
  getChaseStatus() {
    return {
      heartbeatLevel: this.data.heartbeatLevel,
      chaseDistance: this.data.chaseDistance,
      monsterDistance: this.data.monsterDistance,
      isHiding: this.data.isHiding,
      isDiscovered: this.data.isDiscovered,
      hasResult: !!this.data.chaseResult
    };
  },

  // 设置怪物距离
  setMonsterDistance(distance) {
    this.setData({
      monsterDistance: Math.max(0, Math.min(100, distance))
    });
  },

  // 设置追逐距离
  setChaseDistance(distance) {
    this.setData({
      chaseDistance: Math.max(0, Math.min(100, distance))
    });
  },

  // 增加怪物距离（用于玩家操作）
  increaseMonsterDistance(amount) {
    const newDistance = Math.min(100, this.data.monsterDistance + amount);
    this.setData({ monsterDistance: newDistance });
  },

  // 减少怪物距离（用于怪物追赶）
  decreaseMonsterDistance(amount) {
    const newDistance = Math.max(0, this.data.monsterDistance - amount);
    this.setData({ monsterDistance: newDistance });
  },

  // 检查是否可以躲藏
  canHide() {
    return this.data.canHide && !this.data.isHiding && !this.data.isDiscovered;
  },

  // 检查是否正在躲藏
  isHiding() {
    return this.data.isHiding;
  },

  // 检查是否被发现
  isDiscovered() {
    return this.data.isDiscovered;
  },

  // 检查是否有结果
  hasResult() {
    return !!this.data.chaseResult;
  },

  // 获取心跳等级
  getHeartbeatLevel() {
    return this.data.heartbeatLevel;
  },

  // 获取怪物距离
  getMonsterDistance() {
    return this.data.monsterDistance;
  },

  // 获取追逐距离
  getChaseDistance() {
    return this.data.chaseDistance;
  },

  // 设置躲藏持续时间
  setHidingDuration(duration) {
    this.setData({
      hidingDuration: Math.max(1000, Math.min(5000, duration))
    });
  },

  // 添加随机事件
  addRandomEvent(event) {
    const randomEvents = [...this.data.randomEvents, event];
    this.setData({ randomEvents });
  },

  // 移除随机事件
  removeRandomEvent(eventType) {
    const randomEvents = this.data.randomEvents.filter(event => event.type !== eventType);
    this.setData({ randomEvents });
  },

  // 清除所有随机事件
  clearRandomEvents() {
    this.setData({ randomEvents: [] });
  },

  // 重置随机事件
  resetRandomEvents() {
    this.setData({
      randomEvents: [
        { type: 'obstacle', message: '前方出现障碍物！', duration: 2000 },
        { type: 'shortcut', message: '发现捷径！', duration: 1500 },
        { type: 'monster', message: '怪物靠近了！', duration: 1000 }
      ]
    });
  },

  // 获取追逐战统计
  getChaseStats() {
    return {
      heartbeatLevel: this.data.heartbeatLevel,
      chaseDistance: this.data.chaseDistance,
      monsterDistance: this.data.monsterDistance,
      hidingAttempts: this.data.isHiding ? 1 : 0,
      discovered: this.data.isDiscovered,
      result: this.data.chaseResult ? this.data.chaseResult.title : null
    };
  },

  // 保存追逐战状态
  saveChaseState() {
    const chaseState = {
      heartbeatLevel: this.data.heartbeatLevel,
      chaseDistance: this.data.chaseDistance,
      monsterDistance: this.data.monsterDistance,
      chaseSpeed: this.data.chaseSpeed,
      canHide: this.data.canHide,
      isHiding: this.data.isHiding,
      hidingProgress: this.data.hidingProgress,
      isDiscovered: this.data.isDiscovered,
      hasResult: !!this.data.chaseResult
    };

    try {
      wx.setStorageSync('chaseState', chaseState);
    } catch (e) {
      console.error('保存追逐战状态失败:', e);
    }
  },

  // 加载追逐战状态
  loadChaseState() {
    try {
      const chaseState = wx.getStorageSync('chaseState');

      if (chaseState) {
        this.setData(chaseState);
      }
    } catch (e) {
      console.error('加载追逐战状态失败:', e);
    }
  },

  // 清除追逐战状态
  clearChaseState() {
    try {
      wx.removeStorageSync('chaseState');
    } catch (e) {
      console.error('清除追逐战状态失败:', e);
    }
  },

  // 分享追逐战结果
  onShareResult() {
    const { chaseResult } = this.data;

    if (!chaseResult) return null;

    return {
      title: `我在《黑水港的低语》中${chaseResult.title}！`,
      path: '/pages/menu/menu',
      imageUrl: '/images/chase_share.png'
    };
  },

  // 记录追逐战日志
  logChaseEvent(eventType, details) {
    const log = {
      timestamp: Date.now(),
      type: eventType,
      details: details,
      gameState: {
        heartbeatLevel: this.data.heartbeatLevel,
        chaseDistance: this.data.chaseDistance,
        monsterDistance: this.data.monsterDistance,
        sanity: app.globalData.gameState.sanity
      }
    };

    // 保存到本地存储
    try {
      const logs = wx.getStorageSync('chaseLogs') || [];
      logs.push(log);

      // 只保留最近100条日志
      if (logs.length > 100) {
        logs.shift();
      }

      wx.setStorageSync('chaseLogs', logs);
    } catch (e) {
      console.error('记录追逐战日志失败:', e);
    }
  },

  // 获取追逐战日志
  getChaseLogs() {
    try {
      return wx.getStorageSync('chaseLogs') || [];
    } catch (e) {
      console.error('获取追逐战日志失败:', e);
      return [];
    }
  },

  // 清除追逐战日志
  clearChaseLogs() {
    try {
      wx.removeStorageSync('chaseLogs');
    } catch (e) {
      console.error('清除追逐战日志失败:', e);
    }
  }
});