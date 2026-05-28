// pages/inventory/inventory.js - 物品栏展开界面逻辑
const app = getApp();

Page({
  data: {
    // 物品栏数据
    inventorySlots: [
      { id: 1, name: '生锈的钥匙', icon: '/images/items/key.png', description: '一把锈迹斑斑的钥匙，似乎能打开某个古老的锁。', isNew: false },
      { id: 2, name: '破损的日记', icon: '/images/items/diary.png', description: '一本被海水浸湿的日记，字迹已经模糊不清。', isNew: true },
      null, null, null, null, null, null
    ],

    // 当前选中的物品
    selectedItem: null,

    // 组合槽
    combineSlot1: null,
    combineSlot2: null,
    canCombine: false,

    // 物品组合规则
    combineRules: [
      { item1: 1, item2: 2, result: { id: 3, name: '古老的钥匙', icon: '/images/items/old_key.png', description: '一把古老的钥匙，上面刻着奇怪的符号。' } },
      { item1: 3, item2: 4, result: { id: 5, name: '神秘的符文', icon: '/images/items/rune.png', description: '一个散发着诡异光芒的符文。' } }
    ]
  },

  onLoad() {
    // 从全局状态加载物品栏
    this.loadInventory();
  },

  onShow() {
    // 刷新物品栏
    this.loadInventory();
  },

  // 加载物品栏
  loadInventory() {
    const gameState = app.globalData.gameState;
    const inventory = gameState.inventory || [];

    // 填充到8个格子
    const slots = [];
    for (let i = 0; i < 8; i++) {
      slots[i] = inventory[i] || null;
    }

    this.setData({ inventorySlots: slots });
  },

  // 保存物品栏
  saveInventory() {
    const inventory = this.data.inventorySlots.filter(item => item !== null);
    app.globalData.gameState.inventory = inventory;
    app.saveGameData();
  },

  // 关闭物品栏
  onClose() {
    wx.navigateBack({
      fail: (err) => {
        console.error('返回失败:', err);
      }
    });
  },

  // 物品点击
  onItemTap(e) {
    const { index, item } = e.currentTarget.dataset;

    if (item) {
      // 标记为已读
      if (item.isNew) {
        const inventory = [...this.data.inventorySlots];
        inventory[index] = { ...item, isNew: false };
        this.setData({ inventorySlots: inventory });
        this.saveInventory();
      }

      // 显示物品详情
      this.setData({ selectedItem: item });
    }
  },

  // 关闭物品详情
  onCloseDetail() {
    this.setData({
      selectedItem: null,
      combineSlot1: null,
      combineSlot2: null,
      canCombine: false
    });
  },

  // 查看详情
  onItemDetail() {
    if (this.data.selectedItem) {
      wx.showModal({
        title: this.data.selectedItem.name,
        content: this.data.selectedItem.description,
        showCancel: false,
        confirmText: '知道了'
      });
    }
  },

  // 使用物品
  onItemUse() {
    if (!this.data.selectedItem) return;

    wx.showModal({
      title: '使用物品',
      content: `确定要使用 ${this.data.selectedItem.name} 吗？`,
      success: (res) => {
        if (res.confirm) {
          // 这里应该实现物品使用逻辑
          wx.showToast({
            title: '物品已使用',
            icon: 'none',
            duration: 2000
          });

          // 移除物品
          this.removeItem(this.data.selectedItem.id);
          this.onCloseDetail();
        }
      }
    });
  },

  // 丢弃物品
  onItemDiscard() {
    if (!this.data.selectedItem) return;

    wx.showModal({
      title: '丢弃物品',
      content: `确定要丢弃 ${this.data.selectedItem.name} 吗？此操作不可撤销。`,
      success: (res) => {
        if (res.confirm) {
          // 移除物品
          this.removeItem(this.data.selectedItem.id);

          wx.showToast({
            title: '物品已丢弃',
            icon: 'none',
            duration: 2000
          });

          this.onCloseDetail();
        }
      }
    });
  },

  // 移除物品
  removeItem(itemId) {
    const inventory = [...this.data.inventorySlots];
    const index = inventory.findIndex(item => item && item.id === itemId);

    if (index > -1) {
      inventory[index] = null;
      this.setData({ inventorySlots: inventory });
      this.saveInventory();

      // 更新全局状态
      app.removeFromInventory(itemId);
    }
  },

  // 尝试组合物品
  onCombine() {
    if (!this.data.canCombine) return;

    const { combineSlot1, combineSlot2 } = this.data;

    // 查找组合规则
    const rule = this.data.combineRules.find(rule =>
      (rule.item1 === combineSlot1.id && rule.item2 === combineSlot2.id) ||
      (rule.item1 === combineSlot2.id && rule.item2 === combineSlot1.id)
    );

    if (rule) {
      // 组合成功
      this.combineSuccess(rule.result);
    } else {
      // 组合失败
      wx.showToast({
        title: '这两个物品无法组合',
        icon: 'none',
        duration: 2000
      });
    }
  },

  // 组合成功
  combineSuccess(result) {
    // 移除原始物品
    this.removeItem(this.data.combineSlot1.id);
    this.removeItem(this.data.combineSlot2.id);

    // 添加新物品
    this.addItem(result);

    wx.showToast({
      title: `组合成功：${result.name}`,
      icon: 'none',
      duration: 2000
    });

    this.onCloseDetail();
  },

  // 添加物品
  addItem(item) {
    const inventory = [...this.data.inventorySlots];
    const emptyIndex = inventory.findIndex(slot => slot === null);

    if (emptyIndex > -1) {
      inventory[emptyIndex] = { ...item, isNew: true };
      this.setData({ inventorySlots: inventory });
      this.saveInventory();

      // 更新全局状态
      app.addToInventory(item);
    } else {
      wx.showToast({
        title: '物品栏已满',
        icon: 'none',
        duration: 2000
      });
    }
  },

  // 拖拽开始
  onDragStart(e) {
    const { item } = e.currentTarget.dataset;
    if (item) {
      this.setData({ dragItem: item });
    }
  },

  // 拖拽结束
  onDragEnd(e) {
    this.setData({ dragItem: null });
  },

  // 拖拽到组合槽
  onDragToCombine(e) {
    const { slot } = e.currentTarget.dataset;
    const { dragItem } = this.data;

    if (dragItem) {
      if (slot === 1) {
        this.setData({ combineSlot1: dragItem });
      } else if (slot === 2) {
        this.setData({ combineSlot2: dragItem });
      }

      // 检查是否可以组合
      this.checkCanCombine();
    }
  },

  // 检查是否可以组合
  checkCanCombine() {
    const { combineSlot1, combineSlot2 } = this.data;
    const canCombine = combineSlot1 && combineSlot2;
    this.setData({ canCombine });
  },

  // 清空组合槽
  onClearCombine() {
    this.setData({
      combineSlot1: null,
      combineSlot2: null,
      canCombine: false
    });
  },

  // 分享物品
  onShareItem() {
    if (this.data.selectedItem) {
      return {
        title: `我在《黑水港的低语》中发现了${this.data.selectedItem.name}`,
        path: '/pages/menu/menu',
        imageUrl: this.data.selectedItem.icon
      };
    }
  },

  // 获取物品总数
  getItemCount() {
    return this.data.inventorySlots.filter(item => item !== null).length;
  },

  // 检查是否有特定物品
  hasItem(itemId) {
    return this.data.inventorySlots.some(item => item && item.id === itemId);
  },

  // 获取物品详情
  getItem(itemId) {
    return this.data.inventorySlots.find(item => item && item.id === itemId);
  },

  // 清空物品栏
  clearInventory() {
    const slots = new Array(8).fill(null);
    this.setData({ inventorySlots: slots });
    this.saveInventory();

    // 更新全局状态
    app.globalData.gameState.inventory = [];
    app.saveGameData();
  },

  // 排序物品栏
  sortInventory() {
    const inventory = this.data.inventorySlots.filter(item => item !== null);
    const emptySlots = new Array(8 - inventory.length).fill(null);

    this.setData({
      inventorySlots: [...inventory, ...emptySlots]
    });

    this.saveInventory();
  },

  // 物品栏已满检查
  isInventoryFull() {
    return this.data.inventorySlots.every(slot => slot !== null);
  },

  // 获取空格子数量
  getEmptySlotCount() {
    return this.data.inventorySlots.filter(slot => slot === null).length;
  },

  // 物品交换
  swapItems(index1, index2) {
    const inventory = [...this.data.inventorySlots];
    const temp = inventory[index1];
    inventory[index1] = inventory[index2];
    inventory[index2] = temp;

    this.setData({ inventorySlots: inventory });
    this.saveInventory();
  },

  // 物品整理
  organizeInventory() {
    // 按物品类型排序
    const inventory = this.data.inventorySlots.filter(item => item !== null);
    inventory.sort((a, b) => a.name.localeCompare(b.name));

    const emptySlots = new Array(8 - inventory.length).fill(null);

    this.setData({
      inventorySlots: [...inventory, ...emptySlots]
    });

    this.saveInventory();

    wx.showToast({
      title: '物品栏已整理',
      icon: 'none',
      duration: 2000
    });
  },

  // 批量丢弃
  batchDiscard() {
    wx.showModal({
      title: '批量丢弃',
      content: '确定要丢弃所有未锁定的物品吗？',
      success: (res) => {
        if (res.confirm) {
          const inventory = this.data.inventorySlots.map(item => {
            if (item && !item.locked) {
              return null;
            }
            return item;
          });

          this.setData({ inventorySlots: inventory });
          this.saveInventory();

          wx.showToast({
            title: '物品已丢弃',
            icon: 'none',
            duration: 2000
          });
        }
      }
    });
  },

  // 物品锁定
  toggleItemLock(itemId) {
    const inventory = [...this.data.inventorySlots];
    const index = inventory.findIndex(item => item && item.id === itemId);

    if (index > -1) {
      inventory[index] = {
        ...inventory[index],
        locked: !inventory[index].locked
      };

      this.setData({ inventorySlots: inventory });
      this.saveInventory();
    }
  },

  // 物品收藏
  toggleItemFavorite(itemId) {
    const inventory = [...this.data.inventorySlots];
    const index = inventory.findIndex(item => item && item.id === itemId);

    if (index > -1) {
      inventory[index] = {
        ...inventory[index],
        favorite: !inventory[index].favorite
      };

      this.setData({ inventorySlots: inventory });
      this.saveInventory();
    }
  },

  // 物品使用历史
  getItemUseHistory(itemId) {
    // 这里应该返回物品的使用历史
    // 暂时返回空数组
    return [];
  },

  // 物品组合历史
  getCombineHistory() {
    // 这里应该返回物品组合历史
    // 暂时返回空数组
    return [];
  },

  // 保存物品栏快照
  saveInventorySnapshot() {
    const snapshot = {
      timestamp: Date.now(),
      items: [...this.data.inventorySlots]
    };

    // 保存到本地存储
    try {
      const snapshots = wx.getStorageSync('inventorySnapshots') || [];
      snapshots.push(snapshot);

      // 只保留最近10个快照
      if (snapshots.length > 10) {
        snapshots.shift();
      }

      wx.setStorageSync('inventorySnapshots', snapshots);
    } catch (e) {
      console.error('保存物品栏快照失败:', e);
    }
  },

  // 恢复物品栏快照
  restoreInventorySnapshot(snapshotIndex) {
    try {
      const snapshots = wx.getStorageSync('inventorySnapshots') || [];

      if (snapshotIndex >= 0 && snapshotIndex < snapshots.length) {
        const snapshot = snapshots[snapshotIndex];
        this.setData({ inventorySlots: snapshot.items });
        this.saveInventory();

        wx.showToast({
          title: '物品栏已恢复',
          icon: 'none',
          duration: 2000
        });
      }
    } catch (e) {
      console.error('恢复物品栏快照失败:', e);
    }
  },

  // 物品搜索
  searchItems(keyword) {
    if (!keyword) {
      this.loadInventory();
      return;
    }

    const inventory = this.data.inventorySlots.filter(item => {
      if (!item) return false;
      return item.name.includes(keyword) || item.description.includes(keyword);
    });

    const emptySlots = new Array(8 - inventory.length).fill(null);

    this.setData({
      inventorySlots: [...inventory, ...emptySlots]
    });
  },

  // 物品筛选
  filterItemsByType(type) {
    if (!type || type === 'all') {
      this.loadInventory();
      return;
    }

    const inventory = this.data.inventorySlots.filter(item => {
      if (!item) return false;
      return item.type === type;
    });

    const emptySlots = new Array(8 - inventory.length).fill(null);

    this.setData({
      inventorySlots: [...inventory, ...emptySlots]
    });
  },

  // 物品统计
  getInventoryStats() {
    const items = this.data.inventorySlots.filter(item => item !== null);
    const total = items.length;
    const newItems = items.filter(item => item.isNew).length;
    const lockedItems = items.filter(item => item.locked).length;
    const favoriteItems = items.filter(item => item.favorite).length;

    return {
      total,
      newItems,
      lockedItems,
      favoriteItems,
      emptySlots: 8 - total
    };
  },

  // 物品导出
  exportInventory() {
    const items = this.data.inventorySlots.filter(item => item !== null);
    const exportData = {
      timestamp: Date.now(),
      items: items.map(item => ({
        id: item.id,
        name: item.name,
        description: item.description
      }))
    };

    return JSON.stringify(exportData);
  },

  // 物品导入
  importInventory(jsonData) {
    try {
      const importData = JSON.parse(jsonData);

      if (importData.items && Array.isArray(importData.items)) {
        const inventory = importData.items.slice(0, 8);
        const emptySlots = new Array(8 - inventory.length).fill(null);

        this.setData({
          inventorySlots: [...inventory, ...emptySlots]
        });

        this.saveInventory();

        wx.showToast({
          title: '物品栏已导入',
          icon: 'none',
          duration: 2000
        });
      }
    } catch (e) {
      console.error('导入物品栏失败:', e);
      wx.showToast({
        title: '导入失败',
        icon: 'none',
        duration: 2000
      });
    }
  }
});