const storage = require('../../utils/storage');
const audio = require('../../utils/audio');

const TYPE_NAMES = {
  addition: { name: '加法专练', icon: '➕', color: '#4CAF50' },
  subtraction: { name: '减法专练', icon: '➖', color: '#2196F3' },
  multiplication: { name: '乘法口诀', icon: '✖️', color: '#FF9800' },
  division: { name: '除法整除', icon: '➗', color: '#9C27B0' },
  mixed: { name: '混合运算', icon: '🔢', color: '#F44336' }
};

const ENCOURAGE_TEXTS = {
  excellent: [
    '太棒了！全部正确！你真是数学小天才！',
    '完美！全对！继续保持这个状态！',
    '了不起！每题都答对了！'
  ],
  good: [
    '做得不错！继续加油哦～',
    '很好！再努力一下就能全对啦！',
    '表现优秀！多练习会更棒！'
  ],
  normal: [
    '还不错！多多练习就会越来越好！',
    '加油！熟能生巧，再来一次吧！',
    '继续努力！你可以做得更好！'
  ],
  needPractice: [
    '没关系，多练习几次就会进步的！',
    '别灰心，每一次练习都是成长！',
    '加油！我们再来一次，这次一定能行！'
  ]
};

Page({
  data: {
    type: 'addition',
    typeName: '',
    typeIcon: '',
    typeColor: '',
    correctCount: 0,
    totalCount: 0,
    accuracy: 0,
    totalAccuracy: 0,
    totalQuestions: 0,
    totalCorrect: 0,
    starsArray: [],
    encourageText: '',
    encourageIcon: '',
    level: 'good',
    lastMaxNumber: 10,
    lastCount: 10
  },

  onLoad(options) {
    const type = options.type || 'addition';
    const correctCount = parseInt(options.correct, 10) || 0;
    const totalCount = parseInt(options.total, 10) || 10;
    const maxNumber = parseInt(options.maxNumber, 10) || 10;
    const accuracy = totalCount > 0 ? Math.round((correctCount / totalCount) * 100) : 0;

    const typeConfig = TYPE_NAMES[type];
    const starsArray = Array(totalCount).fill(false).map((_, i) => i < correctCount);

    const allStats = storage.getPracticeStats();
    const typeStats = allStats[type] || { total: 0, correct: 0 };
    const totalAccuracy = typeStats.total > 0 ? Math.round((typeStats.correct / typeStats.total) * 100) : 0;

    let level, encourageIcon;
    if (accuracy >= 90) {
      level = 'excellent';
      encourageIcon = '🏆';
    } else if (accuracy >= 70) {
      level = 'good';
      encourageIcon = '🎉';
    } else if (accuracy >= 50) {
      level = 'normal';
      encourageIcon = '💪';
    } else {
      level = 'needPractice';
      encourageIcon = '📚';
    }

    const texts = ENCOURAGE_TEXTS[level];
    const encourageText = texts[Math.floor(Math.random() * texts.length)];

    this.setData({
      type,
      typeName: typeConfig.name,
      typeIcon: typeConfig.icon,
      typeColor: typeConfig.color,
      correctCount,
      totalCount,
      accuracy,
      totalAccuracy,
      totalQuestions: typeStats.total,
      totalCorrect: typeStats.correct,
      starsArray,
      encourageText,
      encourageIcon,
      level,
      lastMaxNumber: maxNumber,
      lastCount: totalCount
    });

    setTimeout(() => {
      if (accuracy >= 80) {
        audio.playVictory();
      } else {
        audio.playSuccess();
      }
    }, 100);
  },

  practiceAgain() {
    const { type, lastMaxNumber, lastCount } = this.data;
    wx.redirectTo({
      url: `/pages/practice/practice?type=${type}&maxNumber=${lastMaxNumber}&count=${lastCount}`
    });
  },

  backToConfig() {
    wx.redirectTo({
      url: '/pages/practice-config/practice-config'
    });
  },

  backToHome() {
    wx.reLaunch({
      url: '/pages/index/index'
    });
  }
});
