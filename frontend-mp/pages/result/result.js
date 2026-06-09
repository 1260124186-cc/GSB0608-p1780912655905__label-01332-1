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

Page({
  data: {
    success: false,
    earnedStars: 0,
    totalStars: 0,
    level: 'easy',
    starsArray: [],
    encourageText: ''
  },

  onLoad(options) {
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
      success,
      earnedStars,
      totalStars,
      level,
      starsArray,
      encourageText
    });

    // 播放音效
    setTimeout(() => {
      if (success) {
        audio.playVictory();
      } else {
        audio.playFail();
      }
    }, 100);
  },

  playAgain() {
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
    return {
      title: `我在数学小达人获得了${this.data.totalStars}颗五角星！`,
      path: '/pages/index/index'
    };
  }
});
