// pages/result/result.js - 结果页面逻辑
var storage = require('../../utils/storage');
var audio = require('../../utils/audio');
var questionUtil = require('../../utils/question');

var ENCOURAGE_TEXTS = {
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
    encourageText: '',
    isPractice: false,
    correctCount: 0,
    totalQuestions: 0,
    accuracy: 0,
    practiceType: '',
    practiceMaxNumber: 20,
    practiceCount: 10,
    practiceTypeName: '',
    historyAccuracy: 0
  },

  onLoad: function (options) {
    var mode = options.mode || 'level';

    if (mode === 'practice') {
      this.initPracticeResult(options);
    } else {
      this.initLevelResult(options);
    }
  },

  initPracticeResult: function (options) {
    var success = options.success === 'true';
    var correct = parseInt(options.correct, 10) || 0;
    var total = parseInt(options.total, 10) || 0;
    var type = options.type || 'addition';
    var maxNumber = parseInt(options.maxNumber, 10) || 20;
    var count = parseInt(options.count, 10) || 10;

    var typeConfig = questionUtil.PRACTICE_TYPE_CONFIG[type];
    var practiceTypeName = typeConfig ? typeConfig.name : '专项练习';
    var accuracy = total > 0 ? Math.round(correct / total * 100) : 0;
    var historyAccuracy = storage.getPracticeAccuracy(type);

    var texts = success ? ENCOURAGE_TEXTS.success : ENCOURAGE_TEXTS.fail;
    var encourageText = texts[Math.floor(Math.random() * texts.length)];

    this.setData({
      success: success,
      isPractice: true,
      correctCount: correct,
      totalQuestions: total,
      accuracy: accuracy,
      practiceType: type,
      practiceMaxNumber: maxNumber,
      practiceCount: count,
      practiceTypeName: practiceTypeName,
      historyAccuracy: historyAccuracy,
      encourageText: encourageText
    });

    setTimeout(function () {
      if (success) {
        audio.playVictory();
      } else {
        audio.playFail();
      }
    }, 100);
  },

  initLevelResult: function (options) {
    var success = options.success === 'true';
    var earnedStars = parseInt(options.stars, 10) || 0;
    var level = options.level || 'easy';
    var totalStars = storage.getTotalStars();

    var app = getApp();
    var maxStars = app.globalData.questionsPerRound;
    var starsArray = Array(maxStars).fill(false).map(function (_, i) { return i < earnedStars; });

    var texts = success ? ENCOURAGE_TEXTS.success : ENCOURAGE_TEXTS.fail;
    var encourageText = texts[Math.floor(Math.random() * texts.length)];

    this.setData({
      success: success,
      earnedStars: earnedStars,
      totalStars: totalStars,
      level: level,
      starsArray: starsArray,
      encourageText: encourageText
    });

    setTimeout(function () {
      if (success) {
        audio.playVictory();
      } else {
        audio.playFail();
      }
    }, 100);
  },

  playAgain: function () {
    if (this.data.isPractice) {
      wx.redirectTo({
        url: '/pages/game/game?mode=practice&type=' + this.data.practiceType + '&maxNumber=' + this.data.practiceMaxNumber + '&count=' + this.data.practiceCount
      });
    } else {
      wx.redirectTo({
        url: '/pages/game/game?level=' + this.data.level
      });
    }
  },

  backToHome: function () {
    wx.reLaunch({
      url: '/pages/index/index'
    });
  },

  onShareAppMessage: function () {
    if (this.data.isPractice) {
      return {
        title: '我在数学小达人' + this.data.practiceTypeName + '正确率达到' + this.data.accuracy + '%！',
        path: '/pages/index/index'
      };
    }
    return {
      title: '我在数学小达人获得了' + this.data.totalStars + '颗五角星！',
      path: '/pages/index/index'
    };
  }
});
