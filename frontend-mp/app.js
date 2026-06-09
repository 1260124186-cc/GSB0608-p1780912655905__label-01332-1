// app.js
App({
  onLaunch() {
    // 初始化本地存储
    this.initStorage();
  },

  initStorage() {
    // 检查是否有存储的五角星数量，没有则初始化为0
    const totalStars = wx.getStorageSync('totalStars');
    if (totalStars === '' || totalStars === undefined) {
      wx.setStorageSync('totalStars', 0);
    }
  },

  globalData: {
    // 等级配置
    levels: {
      easy: {
        name: '简单',
        description: '加减法，数字<20',
        operators: ['+', '-'],
        maxNumber: 20,
        requiredStars: 0,
        color: '#4CAF50',
        icon: '🌟',
        isMixed: false
      },
      medium: {
        name: '中等',
        description: '混合运算，数字<20',
        operators: ['+', '-', '×', '÷'],
        maxNumber: 20,
        requiredStars: 10,
        color: '#FF9800',
        icon: '🌙',
        isMixed: true
      },
      hard: {
        name: '困难',
        description: '混合运算，数字<50',
        operators: ['+', '-', '×', '÷'],
        maxNumber: 50,
        requiredStars: 20,
        color: '#F44336',
        icon: '🔥',
        isMixed: true
      }
    },
    // 每关题目数量
    questionsPerRound: 10,
    // 每题最大尝试次数
    maxAttempts: 3
  }
});
