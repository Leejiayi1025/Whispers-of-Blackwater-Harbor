// pages/cluewall/cluewall.js - 线索墙推理界面逻辑
const app = getApp();

Page({
  data: {
    // 线索数据
    clues: [
      { id: 1, name: '古老的钥匙', type: 'item', typeName: '物品', thumbnail: '/images/items/old_key.png', description: '一把古老的钥匙，上面刻着奇怪的符号。', isNew: true },
      { id: 2, name: '破损的日记', type: 'text', typeName: '文本', thumbnail: '/images/items/diary.png', description: '一本被海水浸湿的日记，字迹已经模糊不清。', isNew: false },
      { id: 3, name: '仪式现场照片', type: 'scene', typeName: '现场', thumbnail: '/images/clues/ritual_photo.png', description: '一张模糊的照片，显示了海边的仪式现场。', isNew: true },
      { id: 4, name: '渔民的证词', type: 'text', typeName: '文本', thumbnail: '/images/clues/testimony.png', description: '一位老渔民的证词，提到了奇怪的低语声。', isNew: false },
      { id: 5, name: '神秘的符文', type: 'item', typeName: '物品', thumbnail: '/images/items/rune.png', description: '一个散发着诡异光芒的符文。', isNew: false },
      { id: 6, name: '灯塔日记', type: 'text', typeName: '文本', thumbnail: '/images/clues/lighthouse_diary.png', description: '灯塔看守人的日记，记录了一些奇怪的现象。', isNew: true }
    ],

    // 筛选后的线索
    filteredClues: [],

    // 当前筛选条件
    currentFilter: 'all',

    // 选中的线索
    selectedClue: null,

    // 已放置的线索
    placedClues: [],

    // 连接线
    connections: [],

    // 画布状态
    canvasWidth: 0,
    canvasHeight: 0,
    canvasScale: 1,
    canvasOffsetX: 0,
    canvasOffsetY: 0,

    // 拖拽状态
    isDragging: false,
    dragClue: null,
    dragStartX: 0,
    dragStartY: 0,

    // 连接状态
    isConnecting: false,
    connectFrom: null,

    // 推理保存
    savedReasonings: []
  },

  onLoad() {
    // 初始化画布尺寸
    this.initCanvasSize();

    // 加载线索数据
    this.loadClues();

    // 筛选线索
    this.filterClues();

    // 加载已保存的推理
    this.loadSavedReasonings();
  },

  onReady() {
    // 初始化画布
    this.initCanvas();
  },

  onShow() {
    // 刷新线索数据
    this.loadClues();
    this.filterClues();
  },

  // 初始化画布尺寸
  initCanvasSize() {
    const query = wx.createSelectorQuery();
    query.select('.reasoning-canvas').boundingClientRect();
    query.exec((res) => {
      if (res[0]) {
        this.setData({
          canvasWidth: res[0].width,
          canvasHeight: res[0].height
        });
      }
    });
  },

  // 初始化画布
  initCanvas() {
    const ctx = wx.createCanvasContext('reasoningCanvas', this);

    // 设置画布背景
    ctx.setFillStyle('#050505');
    ctx.fillRect(0, 0, this.data.canvasWidth, this.data.canvasHeight);

    // 绘制网格
    this.drawGrid(ctx);

    ctx.draw();
  },

  // 绘制网格
  drawGrid(ctx) {
    const { canvasWidth, canvasHeight } = this.data;
    const gridSize = 20;

    ctx.setStrokeStyle('rgba(84, 67, 65, 0.1)');
    ctx.setLineWidth(1);

    // 绘制垂直线
    for (let x = 0; x < canvasWidth; x += gridSize) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, canvasHeight);
      ctx.stroke();
    }

    // 绘制水平线
    for (let y = 0; y < canvasHeight; y += gridSize) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(canvasWidth, y);
      ctx.stroke();
    }
  },

  // 加载线索数据
  loadClues() {
    const gameState = app.globalData.gameState;
    const clues = gameState.clues || this.data.clues;

    this.setData({ clues });
  },

  // 筛选线索
  filterClues() {
    const { clues, currentFilter } = this.data;

    let filtered = clues;

    if (currentFilter !== 'all') {
      filtered = clues.filter(clue => clue.type === currentFilter);
    }

    this.setData({ filteredClues: filtered });
  },

  // 筛选条件改变
  onFilterChange(e) {
    const { filter } = e.currentTarget.dataset;

    this.setData({
      currentFilter: filter,
      selectedClue: null
    });

    this.filterClues();
  },

  // 线索选中
  onClueSelect(e) {
    const { clue } = e.currentTarget.dataset;

    this.setData({
      selectedClue: clue,
      isDragging: true,
      dragClue: clue,
      dragStartX: 0,
      dragStartY: 0
    });
  },

  // 画布触摸开始
  onCanvasTouchStart(e) {
    const { x, y } = e.touches[0];

    if (this.data.selectedClue) {
      // 开始拖拽线索
      this.setData({
        isDragging: true,
        dragStartX: x,
        dragStartY: y
      });
    } else {
      // 检查是否点击了已放置的线索
      const placedClue = this.getPlacedClueAtPosition(x, y);

      if (placedClue) {
        this.setData({
          isDragging: true,
          dragClue: placedClue,
          dragStartX: x - placedClue.x,
          dragStartY: y - placedClue.y
        });
      }
    }
  },

  // 画布触摸移动
  onCanvasTouchMove(e) {
    const { x, y } = e.touches[0];

    if (this.data.isDragging) {
      if (this.data.selectedClue) {
        // 拖拽新线索
        this.setData({
          dragStartX: x,
          dragStartY: y
        });
      } else if (this.data.dragClue) {
        // 移动已放置的线索
        const { dragStartX, dragStartY } = this.data;
        const newX = x - dragStartX;
        const newY = y - dragStartY;

        this.updatePlacedCluePosition(this.data.dragClue.id, newX, newY);
      }
    } else if (this.data.isConnecting) {
      // 绘制连接线
      this.drawTempConnection(x, y);
    }
  },

  // 画布触摸结束
  onCanvasTouchEnd(e) {
    const { x, y } = e.changedTouches[0];

    if (this.data.isDragging) {
      if (this.data.selectedClue) {
        // 放置线索
        this.placeClue(this.data.selectedClue, x, y);

        this.setData({
          isDragging: false,
          selectedClue: null,
          dragClue: null
        });
      } else {
        // 结束移动
        this.setData({
          isDragging: false,
          dragClue: null
        });
      }
    } else if (this.data.isConnecting) {
      // 完成连接
      this.finishConnection(x, y);
    }
  },

  // 画布点击
  onCanvasTap(e) {
    const { x, y } = e.detail;

    // 检查是否点击了已放置的线索
    const placedClue = this.getPlacedClueAtPosition(x, y);

    if (placedClue) {
      if (this.data.isConnecting) {
        // 完成连接
        this.finishConnection(placedClue.x + 60, placedClue.y + 60);
      } else {
        // 开始连接
        this.startConnection(placedClue);
      }
    } else if (this.data.isConnecting) {
      // 取消连接
      this.cancelConnection();
    }
  },

  // 放置线索
  placeClue(clue, x, y) {
    const placedClues = [...this.data.placedClues];

    // 检查是否已经放置过
    const existingIndex = placedClues.findIndex(item => item.id === clue.id);

    if (existingIndex > -1) {
      // 更新位置
      placedClues[existingIndex].x = x - 60;
      placedClues[existingIndex].y = y - 60;
    } else {
      // 添加新线索
      placedClues.push({
        ...clue,
        x: x - 60,
        y: y - 60
      });
    }

    this.setData({ placedClues });

    // 重绘画布
    this.redrawCanvas();
  },

  // 获取指定位置的已放置线索
  getPlacedClueAtPosition(x, y) {
    const { placedClues } = this.data;

    for (let i = placedClues.length - 1; i >= 0; i--) {
      const clue = placedClues[i];
      const clueX = clue.x;
      const clueY = clue.y;
      const clueSize = 120;

      if (x >= clueX && x <= clueX + clueSize && y >= clueY && y <= clueY + clueSize) {
        return clue;
      }
    }

    return null;
  },

  // 更新已放置线索位置
  updatePlacedCluePosition(clueId, x, y) {
    const placedClues = [...this.data.placedClues];
    const index = placedClues.findIndex(item => item.id === clueId);

    if (index > -1) {
      placedClues[index].x = x;
      placedClues[index].y = y;
      this.setData({ placedClues });

      // 更新连接线
      this.updateConnections();
    }
  },

  // 删除已放置的线索
  onDeletePlacedClue(e) {
    const { id } = e.currentTarget.dataset;

    const placedClues = this.data.placedClues.filter(item => item.id !== id);
    this.setData({ placedClues });

    // 删除相关连接
    const connections = this.data.connections.filter(conn =>
      conn.from !== id && conn.to !== id
    );
    this.setData({ connections });

    // 重绘画布
    this.redrawCanvas();
  },

  // 点击已放置的线索
  onPlacedClueTap(e) {
    const { clue } = e.currentTarget.dataset;

    if (this.data.isConnecting) {
      // 完成连接
      this.finishConnection(clue.x + 60, clue.y + 60);
    } else {
      // 显示线索详情
      this.showClueDetail(clue);
    }
  },

  // 显示线索详情
  showClueDetail(clue) {
    wx.showModal({
      title: clue.name,
      content: clue.description,
      showCancel: false,
      confirmText: '知道了'
    });
  },

  // 开始连接
  startConnection(clue) {
    this.setData({
      isConnecting: true,
      connectFrom: clue
    });

    wx.showToast({
      title: '点击另一个线索进行连接',
      icon: 'none',
      duration: 2000
    });
  },

  // 完成连接
  finishConnection(x, y) {
    const { connectFrom, connections } = this.data;

    if (!connectFrom) {
      this.cancelConnection();
      return;
    }

    // 检查是否连接到自己
    if (x >= connectFrom.x && x <= connectFrom.x + 120 &&
        y >= connectFrom.y && y <= connectFrom.y + 120) {
      this.cancelConnection();
      return;
    }

    // 检查是否已经连接过
    const existingConnection = connections.find(conn =>
      (conn.from === connectFrom.id && conn.toX === x && conn.toY === y) ||
      (conn.to === connectFrom.id && conn.fromX === x && conn.fromY === y)
    );

    if (existingConnection) {
      this.cancelConnection();
      return;
    }

    // 添加连接
    const newConnection = {
      id: Date.now(),
      from: connectFrom.id,
      fromX: connectFrom.x + 60,
      fromY: connectFrom.y + 60,
      toX: x,
      toY: y,
      x1: connectFrom.x + 60,
      y1: connectFrom.y + 60,
      x2: x,
      y2: y
    };

    this.setData({
      connections: [...connections, newConnection],
      isConnecting: false,
      connectFrom: null
    });

    // 重绘画布
    this.redrawCanvas();
  },

  // 取消连接
  cancelConnection() {
    this.setData({
      isConnecting: false,
      connectFrom: null
    });
  },

  // 绘制临时连接线
  drawTempConnection(x, y) {
    const { connectFrom } = this.data;

    if (!connectFrom) return;

    const ctx = wx.createCanvasContext('reasoningCanvas', this);

    // 清除画布
    ctx.clearRect(0, 0, this.data.canvasWidth, this.data.canvasHeight);

    // 重绘网格
    this.drawGrid(ctx);

    // 重绘已有连接
    this.drawConnections(ctx);

    // 绘制临时连接线
    ctx.setStrokeStyle('#7A1616');
    ctx.setLineWidth(3);
    ctx.setLineDash([5, 5]);

    ctx.beginPath();
    ctx.moveTo(connectFrom.x + 60, connectFrom.y + 60);
    ctx.lineTo(x, y);
    ctx.stroke();

    ctx.draw();
  },

  // 重绘画布
  redrawCanvas() {
    const ctx = wx.createCanvasContext('reasoningCanvas', this);

    // 清除画布
    ctx.clearRect(0, 0, this.data.canvasWidth, this.data.canvasHeight);

    // 重绘网格
    this.drawGrid(ctx);

    // 绘制连接线
    this.drawConnections(ctx);

    ctx.draw();
  },

  // 绘制连接线
  drawConnections(ctx) {
    const { connections } = this.data;

    connections.forEach(conn => {
      ctx.setStrokeStyle('#7A1616');
      ctx.setLineWidth(3);
      ctx.setLineDash([]);

      ctx.beginPath();
      ctx.moveTo(conn.x1, conn.y1);
      ctx.lineTo(conn.x2, conn.y2);
      ctx.stroke();

      // 绘制连接点
      ctx.setFillStyle('#7A1616');
      ctx.beginPath();
      ctx.arc(conn.x1, conn.y1, 4, 0, 2 * Math.PI);
      ctx.fill();

      ctx.beginPath();
      ctx.arc(conn.x2, conn.y2, 4, 0, 2 * Math.PI);
      ctx.fill();
    });
  },

  // 更新连接线
  updateConnections() {
    const { placedClues, connections } = this.data;

    const updatedConnections = connections.map(conn => {
      const fromClue = placedClues.find(clue => clue.id === conn.from);
      const toClue = placedClues.find(clue => clue.id === conn.to);

      if (fromClue && toClue) {
        return {
          ...conn,
          x1: fromClue.x + 60,
          y1: fromClue.y + 60,
          x2: toClue.x + 60,
          y2: toClue.y + 60
        };
      }

      return conn;
    });

    this.setData({ connections: updatedConnections });
  },

  // 清空画布
  onClearCanvas() {
    wx.showModal({
      title: '清空画布',
      content: '确定要清空画布上的所有线索和连接吗？',
      success: (res) => {
        if (res.confirm) {
          this.setData({
            placedClues: [],
            connections: [],
            isConnecting: false,
            connectFrom: null
          });

          // 重绘画布
          this.redrawCanvas();

          wx.showToast({
            title: '画布已清空',
            icon: 'none',
            duration: 2000
          });
        }
      }
    });
  },

  // 保存推理
  onSaveReasoning() {
    const { placedClues, connections } = this.data;

    if (placedClues.length === 0) {
      wx.showToast({
        title: '画布上没有线索',
        icon: 'none',
        duration: 2000
      });
      return;
    }

    const reasoning = {
      id: Date.now(),
      timestamp: Date.now(),
      placedClues: [...placedClues],
      connections: [...connections],
      name: `推理 #${this.data.savedReasonings.length + 1}`
    };

    const savedReasonings = [...this.data.savedReasonings, reasoning];
    this.setData({ savedReasonings });

    // 保存到本地存储
    try {
      wx.setStorageSync('savedReasonings', savedReasonings);
    } catch (e) {
      console.error('保存推理失败:', e);
    }

    wx.showToast({
      title: '推理已保存',
      icon: 'none',
      duration: 2000
    });
  },

  // 加载已保存的推理
  loadSavedReasonings() {
    try {
      const savedReasonings = wx.getStorageSync('savedReasonings') || [];
      this.setData({ savedReasonings });
    } catch (e) {
      console.error('加载推理失败:', e);
    }
  },

  // 返回游戏
  onReturnToGame() {
    wx.navigateBack({
      fail: (err) => {
        console.error('返回失败:', err);
      }
    });
  },

  // 返回
  onBack() {
    this.onReturnToGame();
  },

  // 关闭
  onClose() {
    this.onReturnToGame();
  },

  // 画布缩放
  onCanvasScale(e) {
    const { scale } = e.detail;

    this.setData({
      canvasScale: scale
    });
  },

  // 画布平移
  onCanvasTranslate(e) {
    const { x, y } = e.detail;

    this.setData({
      canvasOffsetX: x,
      canvasOffsetY: y
    });
  },

  // 重置画布视图
  resetCanvasView() {
    this.setData({
      canvasScale: 1,
      canvasOffsetX: 0,
      canvasOffsetY: 0
    });
  },

  // 导出推理
  exportReasoning() {
    const { placedClues, connections } = this.data;

    const exportData = {
      timestamp: Date.now(),
      placedClues: placedClues.map(clue => ({
        id: clue.id,
        name: clue.name,
        x: clue.x,
        y: clue.y
      })),
      connections: connections.map(conn => ({
        from: conn.from,
        to: conn.to,
        x1: conn.x1,
        y1: conn.y1,
        x2: conn.x2,
        y2: conn.y2
      }))
    };

    return JSON.stringify(exportData);
  },

  // 导入推理
  importReasoning(jsonData) {
    try {
      const importData = JSON.parse(jsonData);

      if (importData.placedClues && importData.connections) {
        this.setData({
          placedClues: importData.placedClues,
          connections: importData.connections
        });

        // 重绘画布
        this.redrawCanvas();

        wx.showToast({
          title: '推理已导入',
          icon: 'none',
          duration: 2000
        });
      }
    } catch (e) {
      console.error('导入推理失败:', e);
      wx.showToast({
        title: '导入失败',
        icon: 'none',
        duration: 2000
      });
    }
  },

  // 分享推理
  onShareReasoning() {
    const exportData = this.exportReasoning();

    wx.setClipboardData({
      data: exportData,
      success: () => {
        wx.showToast({
          title: '推理数据已复制到剪贴板',
          icon: 'none',
          duration: 2000
        });
      }
    });
  },

  // 获取推理统计
  getReasoningStats() {
    const { placedClues, connections } = this.data;

    return {
      clueCount: placedClues.length,
      connectionCount: connections.length,
      uniqueClues: new Set(placedClues.map(c => c.id)).size
    };
  },

  // 自动保存推理
  autoSaveReasoning() {
    const { placedClues, connections } = this.data;

    if (placedClues.length > 0) {
      const autoSave = {
        id: 'autosave',
        timestamp: Date.now(),
        placedClues: [...placedClues],
        connections: [...connections]
      };

      try {
        wx.setStorageSync('autoSaveReasoning', autoSave);
      } catch (e) {
        console.error('自动保存推理失败:', e);
      }
    }
  },

  // 加载自动保存的推理
  loadAutoSaveReasoning() {
    try {
      const autoSave = wx.getStorageSync('autoSaveReasoning');

      if (autoSave) {
        this.setData({
          placedClues: autoSave.placedClues,
          connections: autoSave.connections
        });

        // 重绘画布
        this.redrawCanvas();
      }
    } catch (e) {
      console.error('加载自动保存推理失败:', e);
    }
  },

  // 清除自动保存
  clearAutoSave() {
    try {
      wx.removeStorageSync('autoSaveReasoning');
    } catch (e) {
      console.error('清除自动保存失败:', e);
    }
  },

  // 撤销操作
  undo() {
    const { placedClues, connections } = this.data;

    if (connections.length > 0) {
      // 移除最后一个连接
      const newConnections = connections.slice(0, -1);
      this.setData({ connections: newConnections });
    } else if (placedClues.length > 0) {
      // 移除最后一个放置的线索
      const newPlacedClues = placedClues.slice(0, -1);
      this.setData({ placedClues: newPlacedClues });
    }

    // 重绘画布
    this.redrawCanvas();
  },

  // 重做操作
  redo() {
    // 这里应该实现重做逻辑
    // 暂时留空
  },

  // 检查是否有推理数据
  hasReasoningData() {
    return this.data.placedClues.length > 0 || this.data.connections.length > 0;
  },

  // 获取线索类型统计
  getClueTypeStats() {
    const { placedClues } = this.data;

    const stats = {
      item: 0,
      text: 0,
      scene: 0
    };

    placedClues.forEach(clue => {
      if (stats[clue.type] !== undefined) {
        stats[clue.type]++;
      }
    });

    return stats;
  },

  // 搜索线索
  searchClues(keyword) {
    if (!keyword) {
      this.filterClues();
      return;
    }

    const { clues } = this.data;
    const filtered = clues.filter(clue =>
      clue.name.includes(keyword) || clue.description.includes(keyword)
    );

    this.setData({ filteredClues: filtered });
  },

  // 线索排序
  sortClues(sortBy) {
    const { filteredClues } = this.data;

    let sorted = [...filteredClues];

    switch (sortBy) {
      case 'name':
        sorted.sort((a, b) => a.name.localeCompare(b.name));
        break;
      case 'type':
        sorted.sort((a, b) => a.type.localeCompare(b.type));
        break;
      case 'new':
        sorted.sort((a, b) => (b.isNew ? 1 : 0) - (a.isNew ? 1 : 0));
        break;
    }

    this.setData({ filteredClues: sorted });
  },

  // 标记线索为已读
  markClueAsRead(clueId) {
    const { clues } = this.data;
    const index = clues.findIndex(clue => clue.id === clueId);

    if (index > -1) {
      clues[index].isNew = false;
      this.setData({ clues });

      // 保存到全局状态
      app.globalData.gameState.clues = clues;
      app.saveGameData();
    }
  },

  // 获取线索总数
  getTotalClueCount() {
    return this.data.clues.length;
  },

  // 获取新线索数量
  getNewClueCount() {
    return this.data.clues.filter(clue => clue.isNew).length;
  },

  // 获取已放置线索数量
  getPlacedClueCount() {
    return this.data.placedClues.length;
  },

  // 获取连接数量
  getConnectionCount() {
    return this.data.connections.length;
  }
});