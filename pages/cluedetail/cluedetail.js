// pages/cluedetail/cluedetail.js - 线索档案详情页逻辑
const app = getApp();

Page({
  data: {
    // 线索列表
    clues: [
      {
        id: 1,
        fileId: 'BW-DOC-1928-082',
        name: '黑水港仪式现场报告',
        category: '绝密 / 仪式',
        date: '十一月十四日',
        content: '"...当我们抵达潮汐洞穴时，空气中弥漫着一股腐烂的海鱼和陈年铜锈的混合恶臭。那种味道几乎是物质化的，沉重地压在每一个人的肺部。"\n\n"手电筒的光束被浓重的海雾吞噬，但我们还是在岩壁上看到了那些……痕迹。那是用某种深紫色、带有腥臭味的粘性物质刻画的符号。并不是已知的任何古代语言，它们仿佛在视网膜上扭动，诱发剧烈的偏头痛。"\n\n"调查员里德在观察这些符号三分钟后开始胡言乱语，他声称自己听到了来自深渊底部的\'群星呼吸声\'。他的双眼布满血丝，指甲由于过度抓挠石壁而翻裂脱落。"\n\n"在祭坛中央，我们发现了一个还在跳动的、包裹着黏膜的物体。它不属于任何已知的海洋生物，其解剖结构完全违背了自然法则……"',
        photo: '/images/clues/ritual_scene.png',
        isDangerous: true,
        isNew: true,
        isImportant: false,
        notes: ''
      },
      {
        id: 2,
        fileId: 'BW-DOC-1928-079',
        name: '渔民瓦茨的疯狂呓语',
        category: '证词 / 精神状态',
        date: '十一月十日',
        content: '"……它们来了，从海底深处来了。我听到了，我听到了那些低语。它们不是声音，是直接在脑子里响起的。"\n\n"灯塔的光……灯塔的光在召唤它们。不，不是召唤，是警告。但没人听，没人听……"\n\n"海水变了颜色，变成了那种……那种不应该存在的颜色。我无法描述，我的眼睛看到了，但我的大脑拒绝理解。"\n\n"它们在海底建造了城市，巨大的、不可能存在的城市。那些几何形状……欧几里得会疯掉的。我看到了，我看到了……"',
        photo: null,
        isDangerous: false,
        isNew: false,
        isImportant: false,
        notes: ''
      },
      {
        id: 3,
        fileId: 'BW-DOC-1927-074',
        name: '海关扣押记录: 1927',
        category: '官方记录 / 海关',
        date: '三月二十二日',
        content: '货物名称：未知标本（暂定编号 BW-1927-034）\n来源：黑水港渔船"深海女神号"\n扣押原因：违反《珍稀物种保护条例》\n\n描述：该标本为一种未知海洋生物的部分组织样本。组织呈半透明凝胶状，内部可见类似血管的结构，但流动的液体为深紫色而非红色。组织在常温下持续缓慢蠕动，对刺激有微弱反应。\n\n备注：样本已移交至█████研究所进行进一步分析。所有接触人员需接受心理评估。',
        photo: '/images/clues/customs_record.png',
        isDangerous: false,
        isNew: false,
        isImportant: false,
        notes: ''
      },
      {
        id: 4,
        fileId: 'BW-DOC-1928-068',
        name: '浸水的羊皮纸残片',
        category: '文物 / 符号',
        date: '年代不详',
        content: '（残片内容已严重损坏，仅可辨认部分内容）\n\n"...当群星归位之时...门将开启..."\n\n"...第七祭司...献上...血与盐..."\n\n"...深渊之主...沉睡...等待..."\n\n"...不要注视...不要倾听...不要理解..."\n\n（以下内容无法辨认）',
        photo: '/images/clues/parchment.png',
        isDangerous: true,
        isNew: true,
        isImportant: false,
        notes: ''
      },
      {
        id: 5,
        fileId: 'BW-DOC-1928-085',
        name: '灯塔看守人日记',
        category: '个人记录 / 日记',
        date: '十月 - 十一月',
        content: '十月十五日\n海面上出现了奇怪的光芒。不是月光，也不是渔船的灯光。那种光是绿色的，从海底透上来。我报告了上级，但他们说我喝多了。\n\n十月二十八日\n低语声又开始了。每当夜幕降临，我就能听到。不是风声，不是海浪声。是某种……语言。我无法理解，但我知道它在说什么。它在呼唤。\n\n十一月三日\n我在镜子里看到了不属于我的眼睛。它们是黑色的，完全的黑色，没有眼白。我尖叫了，但当我再次看时，一切正常。也许我真的疯了。\n\n十一月十日\n我不能再写了。它们知道了。它们知道我在记录。我必须停下。我必须——',
        photo: null,
        isDangerous: false,
        isNew: false,
        isImportant: false,
        notes: ''
      }
    ],

    // 当前选中的线索
    selectedClue: null,

    // 线索状态
    clueStates: {}
  },

  onLoad(options) {
    // 加载线索状态
    this.loadClueStates();

    // 如果传入了线索ID，自动选中
    if (options.clueId) {
      const clueId = parseInt(options.clueId);
      const clue = this.data.clues.find(c => c.id === clueId);
      if (clue) {
        this.selectClue(clue);
      }
    }
  },

  onShow() {
    // 刷新线索状态
    this.loadClueStates();
  },

  // 加载线索状态
  loadClueStates() {
    try {
      const clueStates = wx.getStorageSync('clueStates') || {};
      this.setData({ clueStates });

      // 更新线索状态
      const clues = this.data.clues.map(clue => ({
        ...clue,
        isNew: !clueStates[clue.id]?.read,
        isImportant: clueStates[clue.id]?.important || false,
        notes: clueStates[clue.id]?.notes || ''
      }));

      this.setData({ clues });
    } catch (e) {
      console.error('加载线索状态失败:', e);
    }
  },

  // 保存线索状态
  saveClueStates() {
    try {
      wx.setStorageSync('clueStates', this.data.clueStates);
    } catch (e) {
      console.error('保存线索状态失败:', e);
    }
  },

  // 选中线索
  onClueSelect(e) {
    const { clue } = e.currentTarget.dataset;
    this.selectClue(clue);
  },

  // 选择线索
  selectClue(clue) {
    this.setData({ selectedClue: clue });

    // 标记为已读
    if (clue.isNew) {
      this.markAsRead(clue.id);
    }
  },

  // 标记为已读
  markAsRead(clueId) {
    const clueStates = { ...this.data.clueStates };

    if (!clueStates[clueId]) {
      clueStates[clueId] = {};
    }

    clueStates[clueId].read = true;

    this.setData({ clueStates });
    this.saveClueStates();

    // 更新线索列表
    const clues = this.data.clues.map(clue => {
      if (clue.id === clueId) {
        return { ...clue, isNew: false };
      }
      return clue;
    });

    this.setData({ clues });
  },

  // 标记为重要
  onMarkImportant() {
    const { selectedClue } = this.data;

    if (!selectedClue) return;

    const clueStates = { ...this.data.clueStates };

    if (!clueStates[selectedClue.id]) {
      clueStates[selectedClue.id] = {};
    }

    clueStates[selectedClue.id].important = !clueStates[selectedClue.id].important;

    this.setData({ clueStates });
    this.saveClueStates();

    // 更新线索列表
    const clues = this.data.clues.map(clue => {
      if (clue.id === selectedClue.id) {
        return { ...clue, isImportant: clueStates[clue.id].important };
      }
      return clue;
    });

    this.setData({ clues });

    wx.showToast({
      title: clueStates[selectedClue.id].important ? '已标记为重要' : '已取消重要标记',
      icon: 'none',
      duration: 2000
    });
  },

  // 添加备注
  onAddNote() {
    const { selectedClue } = this.data;

    if (!selectedClue) return;

    wx.showModal({
      title: '添加备注',
      content: selectedClue.notes || '',
      editable: true,
      placeholderText: '输入备注内容...',
      success: (res) => {
        if (res.confirm) {
          const notes = res.content;

          const clueStates = { ...this.data.clueStates };

          if (!clueStates[selectedClue.id]) {
            clueStates[selectedClue.id] = {};
          }

          clueStates[selectedClue.id].notes = notes;

          this.setData({ clueStates });
          this.saveClueStates();

          // 更新线索列表
          const clues = this.data.clues.map(clue => {
            if (clue.id === selectedClue.id) {
              return { ...clue, notes };
            }
            return clue;
          });

          this.setData({ clues });

          wx.showToast({
            title: '备注已保存',
            icon: 'none',
            duration: 2000
          });
        }
      }
    });
  },

  // 导出到线索墙
  onExportToClueWall() {
    const { selectedClue } = this.data;

    if (!selectedClue) return;

    // 将线索添加到全局状态
    app.addClue({
      id: selectedClue.id,
      name: selectedClue.name,
      type: 'text',
      typeName: '文本',
      thumbnail: selectedClue.photo || '/images/clues/default.png',
      description: selectedClue.content.substring(0, 100) + '...',
      isNew: false
    });

    wx.showToast({
      title: '已导出到线索墙',
      icon: 'none',
      duration: 2000
    });

    // 跳转到线索墙
    wx.navigateTo({
      url: '/pages/cluewall/cluewall',
      fail: (err) => {
        console.error('导航失败:', err);
      }
    });
  },

  // 返回
  onBack() {
    wx.navigateBack({
      fail: (err) => {
        console.error('返回失败:', err);
      }
    });
  },

  // 设置
  onSettings() {
    wx.showActionSheet({
      itemList: ['标记所有为已读', '清除所有备注', '导出所有线索'],
      success: (res) => {
        switch (res.tapIndex) {
          case 0:
            this.markAllAsRead();
            break;
          case 1:
            this.clearAllNotes();
            break;
          case 2:
            this.exportAllClues();
            break;
        }
      }
    });
  },

  // 标记所有为已读
  markAllAsRead() {
    const clueStates = { ...this.data.clueStates };

    this.data.clues.forEach(clue => {
      if (!clueStates[clue.id]) {
        clueStates[clue.id] = {};
      }
      clueStates[clue.id].read = true;
    });

    this.setData({ clueStates });
    this.saveClueStates();

    // 更新线索列表
    const clues = this.data.clues.map(clue => ({
      ...clue,
      isNew: false
    }));

    this.setData({ clues });

    wx.showToast({
      title: '已标记所有为已读',
      icon: 'none',
      duration: 2000
    });
  },

  // 清除所有备注
  clearAllNotes() {
    wx.showModal({
      title: '清除所有备注',
      content: '确定要清除所有线索的备注吗？此操作不可撤销。',
      success: (res) => {
        if (res.confirm) {
          const clueStates = { ...this.data.clueStates };

          this.data.clues.forEach(clue => {
            if (clueStates[clue.id]) {
              clueStates[clue.id].notes = '';
            }
          });

          this.setData({ clueStates });
          this.saveClueStates();

          // 更新线索列表
          const clues = this.data.clues.map(clue => ({
            ...clue,
            notes: ''
          }));

          this.setData({ clues });

          wx.showToast({
            title: '已清除所有备注',
            icon: 'none',
            duration: 2000
          });
        }
      }
    });
  },

  // 导出所有线索
  exportAllClues() {
    const exportData = {
      timestamp: Date.now(),
      clues: this.data.clues.map(clue => ({
        id: clue.id,
        fileId: clue.fileId,
        name: clue.name,
        category: clue.category,
        date: clue.date,
        content: clue.content,
        isImportant: this.data.clueStates[clue.id]?.important || false,
        notes: this.data.clueStates[clue.id]?.notes || ''
      }))
    };

    const jsonData = JSON.stringify(exportData, null, 2);

    wx.setClipboardData({
      data: jsonData,
      success: () => {
        wx.showToast({
          title: '线索数据已复制到剪贴板',
          icon: 'none',
          duration: 2000
        });
      }
    });
  },

  // 获取线索统计
  getClueStats() {
    const { clues, clueStates } = this.data;

    const total = clues.length;
    const read = clues.filter(clue => clueStates[clue.id]?.read).length;
    const important = clues.filter(clue => clueStates[clue.id]?.important).length;
    const withNotes = clues.filter(clue => clueStates[clue.id]?.notes).length;

    return {
      total,
      read,
      unread: total - read,
      important,
      withNotes
    };
  },

  // 搜索线索
  searchClues(keyword) {
    if (!keyword) {
      this.loadClueStates();
      return;
    }

    const { clues } = this.data;
    const filtered = clues.filter(clue =>
      clue.name.includes(keyword) ||
      clue.content.includes(keyword) ||
      clue.category.includes(keyword)
    );

    this.setData({ clues: filtered });
  },

  // 按类别筛选
  filterByCategory(category) {
    if (!category || category === 'all') {
      this.loadClueStates();
      return;
    }

    const { clues } = this.data;
    const filtered = clues.filter(clue =>
      clue.category.includes(category)
    );

    this.setData({ clues: filtered });
  },

  // 排序线索
  sortClues(sortBy) {
    const { clues } = this.data;
    let sorted = [...clues];

    switch (sortBy) {
      case 'name':
        sorted.sort((a, b) => a.name.localeCompare(b.name));
        break;
      case 'date':
        sorted.sort((a, b) => a.date.localeCompare(b.date));
        break;
      case 'category':
        sorted.sort((a, b) => a.category.localeCompare(b.category));
        break;
      case 'important':
        sorted.sort((a, b) => {
          const aImportant = this.data.clueStates[a.id]?.important ? 1 : 0;
          const bImportant = this.data.clueStates[b.id]?.important ? 1 : 0;
          return bImportant - aImportant;
        });
        break;
    }

    this.setData({ clues: sorted });
  },

  // 获取重要线索
  getImportantClues() {
    return this.data.clues.filter(clue =>
      this.data.clueStates[clue.id]?.important
    );
  },

  // 获取有备注的线索
  getCluesWithNotes() {
    return this.data.clues.filter(clue =>
      this.data.clueStates[clue.id]?.notes
    );
  },

  // 获取未读线索
  getUnreadClues() {
    return this.data.clues.filter(clue =>
      !this.data.clueStates[clue.id]?.read
    );
  },

  // 检查是否有未读线索
  hasUnreadClues() {
    return this.data.clues.some(clue =>
      !this.data.clueStates[clue.id]?.read
    );
  },

  // 获取线索详情
  getClueById(clueId) {
    return this.data.clues.find(clue => clue.id === clueId);
  },

  // 更新线索内容
  updateClueContent(clueId, newContent) {
    const clues = this.data.clues.map(clue => {
      if (clue.id === clueId) {
        return { ...clue, content: newContent };
      }
      return clue;
    });

    this.setData({ clues });
  },

  // 删除线索
  deleteClue(clueId) {
    wx.showModal({
      title: '删除线索',
      content: '确定要删除这个线索吗？此操作不可撤销。',
      success: (res) => {
        if (res.confirm) {
          const clues = this.data.clues.filter(clue => clue.id !== clueId);
          this.setData({ clues });

          // 删除线索状态
          const clueStates = { ...this.data.clueStates };
          delete clueStates[clueId];
          this.setData({ clueStates });
          this.saveClueStates();

          // 如果删除的是当前选中的线索，清空选中状态
          if (this.data.selectedClue && this.data.selectedClue.id === clueId) {
            this.setData({ selectedClue: null });
          }

          wx.showToast({
            title: '线索已删除',
            icon: 'none',
            duration: 2000
          });
        }
      }
    });
  },

  // 分享线索
  onShareClue() {
    const { selectedClue } = this.data;

    if (!selectedClue) return;

    return {
      title: `我在《黑水港的低语》中发现了线索：${selectedClue.name}`,
      path: `/pages/cluedetail/cluedetail?clueId=${selectedClue.id}`,
      imageUrl: selectedClue.photo || '/images/clues/default_share.png'
    };
  },

  // 收藏线索
  onFavoriteClue() {
    const { selectedClue } = this.data;

    if (!selectedClue) return;

    const clueStates = { ...this.data.clueStates };

    if (!clueStates[selectedClue.id]) {
      clueStates[selectedClue.id] = {};
    }

    clueStates[selectedClue.id].favorite = !clueStates[selectedClue.id].favorite;

    this.setData({ clueStates });
    this.saveClueStates();

    wx.showToast({
      title: clueStates[selectedClue.id].favorite ? '已收藏' : '已取消收藏',
      icon: 'none',
      duration: 2000
    });
  },

  // 获取收藏的线索
  getFavoriteClues() {
    return this.data.clues.filter(clue =>
      this.data.clueStates[clue.id]?.favorite
    );
  },

  // 打印线索（调试用）
  printClue(clueId) {
    const clue = this.getClueById(clueId);
    if (clue) {
      console.log('线索详情:', clue);
      console.log('线索状态:', this.data.clueStates[clueId]);
    }
  },

  // 批量操作
  batchOperation(operation, clueIds) {
    switch (operation) {
      case 'read':
        clueIds.forEach(id => this.markAsRead(id));
        break;
      case 'unread':
        clueIds.forEach(id => {
          const clueStates = { ...this.data.clueStates };
          if (clueStates[id]) {
            clueStates[id].read = false;
          }
          this.setData({ clueStates });
        });
        this.saveClueStates();
        break;
      case 'important':
        clueIds.forEach(id => {
          const clueStates = { ...this.data.clueStates };
          if (!clueStates[id]) {
            clueStates[id] = {};
          }
          clueStates[id].important = true;
          this.setData({ clueStates });
        });
        this.saveClueStates();
        break;
      case 'delete':
        wx.showModal({
          title: '批量删除',
          content: `确定要删除 ${clueIds.length} 个线索吗？`,
          success: (res) => {
            if (res.confirm) {
              const clues = this.data.clues.filter(clue => !clueIds.includes(clue.id));
              this.setData({ clues });

              const clueStates = { ...this.data.clueStates };
              clueIds.forEach(id => delete clueStates[id]);
              this.setData({ clueStates });
              this.saveClueStates();
            }
          }
        });
        break;
    }
  },

  // 导入线索
  importClues(jsonData) {
    try {
      const importData = JSON.parse(jsonData);

      if (importData.clues && Array.isArray(importData.clues)) {
        const newClues = importData.clues.map(clue => ({
          ...clue,
          id: Math.max(...this.data.clues.map(c => c.id)) + 1 + Math.random()
        }));

        this.setData({
          clues: [...this.data.clues, ...newClues]
        });

        wx.showToast({
          title: `成功导入 ${newClues.length} 个线索`,
          icon: 'none',
          duration: 2000
        });
      }
    } catch (e) {
      console.error('导入线索失败:', e);
      wx.showToast({
        title: '导入失败',
        icon: 'none',
        duration: 2000
      });
    }
  },

  // 清除所有数据
  clearAllData() {
    wx.showModal({
      title: '清除所有数据',
      content: '确定要清除所有线索数据和状态吗？此操作不可撤销。',
      success: (res) => {
        if (res.confirm) {
          this.setData({
            clues: [],
            selectedClue: null,
            clueStates: {}
          });

          this.saveClueStates();

          wx.showToast({
            title: '所有数据已清除',
            icon: 'none',
            duration: 2000
          });
        }
      }
    });
  },

  // 备份数据
  backupData() {
    const backup = {
      timestamp: Date.now(),
      clues: this.data.clues,
      clueStates: this.data.clueStates
    };

    const jsonData = JSON.stringify(backup, null, 2);

    wx.setClipboardData({
      data: jsonData,
      success: () => {
        wx.showToast({
          title: '备份数据已复制到剪贴板',
          icon: 'none',
          duration: 2000
        });
      }
    });
  },

  // 恢复数据
  restoreData(jsonData) {
    try {
      const backup = JSON.parse(jsonData);

      if (backup.clues && backup.clueStates) {
        this.setData({
          clues: backup.clues,
          clueStates: backup.clueStates,
          selectedClue: null
        });

        this.saveClueStates();

        wx.showToast({
          title: '数据已恢复',
          icon: 'none',
          duration: 2000
        });
      }
    } catch (e) {
      console.error('恢复数据失败:', e);
      wx.showToast({
        title: '恢复失败',
        icon: 'none',
        duration: 2000
      });
    }
  }
});