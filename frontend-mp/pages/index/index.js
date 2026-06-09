// pages/index/index.js - 首页逻辑
const storage = require('../../utils/storage');

Page({
  data: {
    totalStars: 0,
    levels: {
      easy: {
        name: '简单',
        description: '加减法，数字<20',
        icon: '🌟',
        color: '#4CAF50',
        requiredStars: 0,
        unlocked: true
      },
      medium: {
        name: '中等',
        description: '混合运算，数字<20',
        icon: '🌙',
        color: '#FF9800',
        requiredStars: 10,
        unlocked: false
      },
      hard: {
        name: '困难',
        description: '混合运算，数字<50',
        icon: '🔥',
        color: '#F44336',
        requiredStars: 20,
        unlocked: false
      }
    }
  },

  onShow() {
    this.updateStarsAndLevels();
  },

  updateStarsAndLevels() {
    const totalStars = storage.getTotalStars();
    const levels = this.data.levels;
    
    levels.easy.unlocked = totalStars >= levels.easy.requiredStars;
    levels.medium.unlocked = totalStars >= levels.medium.requiredStars;
    levels.hard.unlocked = totalStars >= levels.hard.requiredStars;

    // 计算进度百分比
    levels.medium.progress = Math.min(totalStars / levels.medium.requiredStars * 100, 100);
    levels.hard.progress = Math.min(totalStars / levels.hard.requiredStars * 100, 100);

    this.setData({ totalStars, levels });
  },

  selectLevel(e) {
    const level = e.currentTarget.dataset.level;
    const levelData = this.data.levels[level];

    if (!levelData.unlocked) {
      wx.showToast({
        title: `需要${levelData.requiredStars}颗五角星`,
        icon: 'none',
        duration: 2000
      });
      return;
    }

    wx.navigateTo({
      url: `/pages/game/game?level=${level}`
    });
  },

  goToPractice() {
    wx.navigateTo({
      url: '/pages/practice-config/practice-config'
    });
  }
});
