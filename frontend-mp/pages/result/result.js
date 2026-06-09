// pages/result/result.js - 结果页面逻辑
const storage = require('../../utils/storage');
const audio = require('../../utils/audio');

const ENCOURAGE_TEXTS = {
  success: [
    '你真是个数学小天才！继续保持哦～',
    '太厉害了！数学对你来说小菜一碟！',
    '棒棒哒！你的大脑转得真快！',
    '真了不起！你已经是数学小达人了！',
    '好厉害！继续挑战更高难度吧！'
  ],
  fail: [
    '没关系，失败是成功之母！再来一次吧～',
    '加油！相信你下次一定能做到！',
    '别灰心，每一次尝试都是进步！',
    '勇敢的小朋友不怕失败，再试试看！',
    '坚持就是胜利，你可以的！'
  ]
};

const PRACTICE_TYPE_NAMES = {
  addition: '加法专练',
  subtraction: '减法专练',
  multiplication: '乘法口诀',
  division: '除法整除',
  mixed: '混合运算'
};

Page({
  data: {
    mode: 'level',
    success: false,
    earnedStars: 0,
    totalStars: 0,
    level: 'easy',
    starsArray: [],
    encourageText: '',
    // 专项练习相关
    practiceType: '',
    practiceTypeName: '',
    rangeLabel: '',
    correctCount: 0,
    totalQuestions: 0,
    accuracy: 0,
    cumulativeAccuracy: 0
  },

  onLoad(options) {
    if (options.mode === 'practice') {
      this.initPracticeResult(options);
    } else {
      this.initLevelResult(options);
    }
  },

  initLevelResult(options) {
    const success = options.success === 'true';
    const earnedStars = parseInt(options.stars, 10) || 0;
    const level = options.level || 'easy';
    const totalStars = storage.getTotalStars();

    const app = getApp();
    const maxStars = app.globalData.questionsPerRound;
    const starsArray = Array(maxStars).fill(false).map((_, i) => i < earnedStars);

    const texts = success ? ENCOURAGE_TEXTS.success : ENCOURAGE_TEXTS.fail;
    const encourageText = texts[Math.floor(Math.random() * texts.length)];

    this.setData({
      mode: 'level',
      success,
      earnedStars,
      totalStars,
      level,
      starsArray,
      encourageText
    });

    setTimeout(() => {
      if (success) {
        audio.playVictory();
      } else {
        audio.playFail();
      }
    }, 100);
  },

  initPracticeResult(options) {
    const practiceType = options.type || 'addition';
    const correctCount = parseInt(options.correct, 10) || 0;
    const totalQuestions = parseInt(options.total, 10) || 0;
    const accuracy = parseInt(options.accuracy, 10) || 0;
    const rangeLabel = options.rangeLabel ? decodeURIComponent(options.rangeLabel) : '';

    // 表现评定：>=80% 视为成功
    const success = accuracy >= 80;
    const cumulativeAccuracy = storage.getPracticeAccuracy(practiceType);

    const texts = success ? ENCOURAGE_TEXTS.success : ENCOURAGE_TEXTS.fail;
    const encourageText = texts[Math.floor(Math.random() * texts.length)];

    this.setData({
      mode: 'practice',
      success,
      practiceType,
      practiceTypeName: PRACTICE_TYPE_NAMES[practiceType] || '专项练习',
      rangeLabel,
      correctCount,
      totalQuestions,
      accuracy,
      cumulativeAccuracy,
      encourageText
    });

    setTimeout(() => {
      if (success) {
        audio.playVictory();
      } else {
        audio.playFail();
      }
    }, 100);
  },

  playAgain() {
    if (this.data.mode === 'practice') {
      // 返回专项练习配置页（用户可重新选择）
      wx.redirectTo({
        url: '/pages/practice/practice'
      });
      return;
    }
    wx.redirectTo({
      url: `/pages/game/game?level=${this.data.level}`
    });
  },

  backToHome() {
    wx.reLaunch({
      url: '/pages/index/index'
    });
  },

  onShareAppMessage() {
    if (this.data.mode === 'practice') {
      return {
        title: `我在${this.data.practiceTypeName}的正确率达到了${this.data.accuracy}%！`,
        path: '/pages/index/index'
      };
    }
    return {
      title: `我在数学小达人获得了${this.data.totalStars}颗五角星！`,
      path: '/pages/index/index'
    };
  }
});
