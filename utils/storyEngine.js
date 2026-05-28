// utils/storyEngine.js - 剧情引擎

const storyData = require('../data/story');
const app = getApp();

class StoryEngine {
  constructor() {
    this.currentChapter = null;
    this.currentScene = null;
    this.history = [];
    this.isTyping = false;
    this.typeSpeed = 50; // 打字速度（毫秒）
  }

  // 初始化剧情引擎
  init() {
    const gameState = app.globalData.gameState;

    // 如果是新游戏，从第一章开始
    if (!gameState.currentChapter || gameState.currentChapter === 0) {
      this.currentChapter = storyData.chapters[0];
      this.currentScene = this.currentChapter.scenes[this.currentChapter.startScene];
    } else {
      // 加载存档
      this.loadFromSave(gameState);
    }

    return this.currentScene;
  }

  // 从存档加载
  loadFromSave(gameState) {
    const chapterId = gameState.currentChapter;
    const sceneId = gameState.currentScene;

    this.currentChapter = storyData.chapters.find(c => c.id === chapterId);

    if (this.currentChapter && sceneId) {
      this.currentScene = this.currentChapter.scenes[sceneId];
    } else {
      // 默认从第一章开始
      this.currentChapter = storyData.chapters[0];
      this.currentScene = this.currentChapter.scenes[this.currentChapter.startScene];
    }
  }

  // 获取当前场景
  getCurrentScene() {
    return this.currentScene;
  }

  // 获取当前章节
  getCurrentChapter() {
    return this.currentChapter;
  }

  // 获取场景文本
  getSceneText() {
    if (!this.currentScene) return [];
    return this.currentScene.text || [];
  }

  // 获取场景选项
  getSceneChoices() {
    if (!this.currentScene) return [];

    const choices = this.currentScene.choices || [];
    const gameState = app.globalData.gameState;

    // 过滤掉不满足条件的选项
    return choices.filter(choice => {
      if (!choice.requirement) return true;

      // 检查理智值要求
      if (choice.requirement.sanity !== undefined) {
        if (gameState.sanity < choice.requirement.sanity) return false;
      }

      // 检查物品要求
      if (choice.requirement.item) {
        const hasItem = gameState.inventory.some(item => item.id === choice.requirement.item);
        if (!hasItem) return false;
      }

      return true;
    });
  }

  // 选择选项
  selectChoice(choiceIndex) {
    const choices = this.getSceneChoices();

    if (choiceIndex < 0 || choiceIndex >= choices.length) {
      console.error('无效的选项索引:', choiceIndex);
      return null;
    }

    const choice = choices[choiceIndex];

    // 记录历史
    this.history.push({
      chapter: this.currentChapter.id,
      scene: this.currentScene.id,
      choice: choiceIndex
    });

    // 处理场景效果
    this.processSceneEffects(this.currentScene);

    // 检查是否是结局
    if (this.currentScene.ending) {
      return this.triggerEnding(this.currentScene.ending);
    }

    // 检查是否进入下一章
    if (this.currentScene.nextChapter) {
      return this.nextChapter(this.currentScene.nextChapter);
    }

    // 切换到下一个场景
    return this.switchScene(choice.nextScene);
  }

  // 切换场景
  switchScene(sceneId) {
    if (!this.currentChapter) return null;

    const scene = this.currentChapter.scenes[sceneId];

    if (!scene) {
      console.error('场景不存在:', sceneId);
      return null;
    }

    this.currentScene = scene;

    // 保存游戏状态
    this.saveGameState();

    return scene;
  }

  // 进入下一章
  nextChapter(chapterId) {
    const chapter = storyData.chapters.find(c => c.id === chapterId);

    if (!chapter) {
      console.error('章节不存在:', chapterId);
      return null;
    }

    this.currentChapter = chapter;
    this.currentScene = chapter.scenes[chapter.startScene];

    // 保存游戏状态
    this.saveGameState();

    return this.currentScene;
  }

  // 触发结局
  triggerEnding(endingId) {
    const ending = storyData.endings[endingId];

    if (!ending) {
      console.error('结局不存在:', endingId);
      return null;
    }

    // 保存结局到游戏状态
    const gameState = app.globalData.gameState;
    if (!gameState.endingsUnlocked) {
      gameState.endingsUnlocked = [];
    }

    if (!gameState.endingsUnlocked.includes(endingId)) {
      gameState.endingsUnlocked.push(endingId);
    }

    // 保存游戏状态
    this.saveGameState();

    return {
      type: 'ending',
      ending: ending
    };
  }

  // 处理场景效果
  processSceneEffects(scene) {
    if (!scene) return;

    const gameState = app.globalData.gameState;

    // 理智值变化
    if (scene.sanityChange) {
      const newSanity = Math.max(0, Math.min(100, gameState.sanity + scene.sanityChange));
      gameState.sanity = newSanity;

      // 检查理智值是否耗尽
      if (newSanity <= 0) {
        this.triggerEnding('bad');
      }
    }

    // 获取物品
    if (scene.items && scene.items.length > 0) {
      scene.items.forEach(itemId => {
        const item = storyData.items[itemId];
        if (item && !gameState.inventory.some(i => i.id === itemId)) {
          gameState.inventory.push({
            ...item,
            isNew: true,
            acquiredTime: Date.now()
          });
        }
      });
    }

    // 获取线索
    if (scene.clue) {
      const clue = storyData.clues[scene.clue];
      if (clue && !gameState.clues.some(c => c.id === scene.clue)) {
        gameState.clues.push({
          ...clue,
          isNew: true,
          discoveredTime: Date.now()
        });
      }
    }

    // 播放音效
    if (scene.sound) {
      this.playSound(scene.sound);
    }

    // 保存游戏状态
    app.saveGameData();
  }

  // 播放音效
  playSound(soundId) {
    // 暂时禁用音效，避免加载错误
    // TODO: 添加音频文件后启用
    return;

    /*
    const sound = storyData.sounds[soundId];
    if (!sound) return;

    try {
      const audio = wx.createInnerAudioContext();
      audio.src = `/audio/${sound.file}`;
      audio.volume = sound.volume || 0.5;
      audio.loop = sound.loop || false;
      audio.play();
    } catch (e) {
      console.error('播放音效失败:', e);
    }
    */
  }

  // 保存游戏状态
  saveGameState() {
    const gameState = app.globalData.gameState;
    gameState.currentChapter = this.currentChapter ? this.currentChapter.id : 1;
    gameState.currentScene = this.currentScene ? this.currentScene.id : null;
    app.saveGameData();
  }

  // 获取背景图片
  getBackground() {
    if (!this.currentScene) return null;
    return this.currentScene.background ? `/images/${this.currentScene.background}` : null;
  }

  // 获取音乐
  getMusic() {
    if (!this.currentScene) return null;
    return this.currentScene.music;
  }

  // 检查是否有存档
  hasSave() {
    const gameState = app.globalData.gameState;
    return gameState.currentChapter && gameState.currentScene;
  }

  // 获取历史记录
  getHistory() {
    return this.history;
  }

  // 获取游戏进度
  getProgress() {
    const gameState = app.globalData.gameState;
    const totalChapters = storyData.chapters.length;
    const currentChapter = gameState.currentChapter || 1;

    return {
      chapter: currentChapter,
      totalChapters: totalChapters,
      percentage: Math.round((currentChapter / totalChapters) * 100)
    };
  }

  // 获取理智值状态
  getSanityStatus() {
    const gameState = app.globalData.gameState;
    const sanity = gameState.sanity || 100;

    if (sanity > 70) {
      return { level: 'normal', description: '正常', color: '#ffb3ad' };
    } else if (sanity > 30) {
      return { level: 'warning', description: '警告', color: '#A68B67' };
    } else {
      return { level: 'danger', description: '危险', color: '#7A1616' };
    }
  }

  // 获取物品数量
  getItemCount() {
    const gameState = app.globalData.gameState;
    return gameState.inventory ? gameState.inventory.length : 0;
  }

  // 获取线索数量
  getClueCount() {
    const gameState = app.globalData.gameState;
    return gameState.clues ? gameState.clues.length : 0;
  }

  // 检查是否有新物品
  hasNewItems() {
    const gameState = app.globalData.gameState;
    return gameState.inventory && gameState.inventory.some(item => item.isNew);
  }

  // 检查是否有新线索
  hasNewClues() {
    const gameState = app.globalData.gameState;
    return gameState.clues && gameState.clues.some(clue => clue.isNew);
  }

  // 标记物品为已读
  markItemAsRead(itemId) {
    const gameState = app.globalData.gameState;
    const item = gameState.inventory.find(i => i.id === itemId);
    if (item) {
      item.isNew = false;
      app.saveGameData();
    }
  }

  // 标记线索为已读
  markClueAsRead(clueId) {
    const gameState = app.globalData.gameState;
    const clue = gameState.clues.find(c => c.id === clueId);
    if (clue) {
      clue.isNew = false;
      app.saveGameData();
    }
  }

  // 重置游戏
  resetGame() {
    this.currentChapter = storyData.chapters[0];
    this.currentScene = this.currentChapter.scenes[this.currentChapter.startScene];
    this.history = [];

    const gameState = app.globalData.gameState;
    gameState.currentChapter = 1;
    gameState.currentScene = this.currentChapter.startScene;
    gameState.sanity = 100;
    gameState.inventory = [];
    gameState.clues = [];
    gameState.isPlaying = true;

    app.saveGameData();
  }

  // 获取场景数据
  getSceneData(chapterId, sceneId) {
    const chapter = storyData.chapters.find(c => c.id === chapterId);
    if (!chapter) return null;

    return chapter.scenes[sceneId] || null;
  }

  // 获取所有章节
  getAllChapters() {
    return storyData.chapters.map(chapter => ({
      id: chapter.id,
      name: chapter.name,
      description: chapter.description
    }));
  }

  // 获取所有结局
  getAllEndings() {
    return Object.values(storyData.endings);
  }

  // 获取已解锁的结局
  getUnlockedEndings() {
    const gameState = app.globalData.gameState;
    const unlockedIds = gameState.endingsUnlocked || [];

    return unlockedIds.map(id => storyData.endings[id]).filter(Boolean);
  }

  // 检查是否解锁了特定结局
  hasUnlockedEnding(endingId) {
    const gameState = app.globalData.gameState;
    return gameState.endingsUnlocked && gameState.endingsUnlocked.includes(endingId);
  }

  // 获取结局完成度
  getEndingCompletion() {
    const total = Object.keys(storyData.endings).length;
    const unlocked = this.getUnlockedEndings().length;

    return {
      unlocked,
      total,
      percentage: Math.round((unlocked / total) * 100)
    };
  }

  // 导出游戏数据
  exportGameData() {
    const gameState = app.globalData.gameState;

    return {
      version: '1.0.0',
      timestamp: Date.now(),
      gameState: {
        currentChapter: gameState.currentChapter,
        currentScene: gameState.currentScene,
        sanity: gameState.sanity,
        inventory: gameState.inventory,
        clues: gameState.clues,
        endingsUnlocked: gameState.endingsUnlocked
      },
      history: this.history
    };
  }

  // 导入游戏数据
  importGameData(data) {
    try {
      if (data.version !== '1.0.0') {
        console.warn('存档版本不匹配');
      }

      const gameState = app.globalData.gameState;
      gameState.currentChapter = data.gameState.currentChapter;
      gameState.currentScene = data.gameState.currentScene;
      gameState.sanity = data.gameState.sanity;
      gameState.inventory = data.gameState.inventory;
      gameState.clues = data.gameState.clues;
      gameState.endingsUnlocked = data.gameState.endingsUnlocked;

      this.history = data.history || [];

      // 重新加载当前场景
      this.loadFromSave(gameState);

      app.saveGameData();

      return true;
    } catch (e) {
      console.error('导入游戏数据失败:', e);
      return false;
    }
  }
}

// 创建单例
const storyEngine = new StoryEngine();

module.exports = storyEngine;