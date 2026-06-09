// pages/game/game.js - 游戏页面逻辑
var storage = require('../../utils/storage');
var audio = require('../../utils/audio');
var questionUtil = require('../../utils/question');

Page({
  data: {
    level: 'easy',
    levelName: '简单',
    levelColor: '#4CAF50',
    currentIndex: 0,
    totalQuestions: 10,
    roundStars: 0,
    correctCount: 0,
    remainingAttempts: 3,
    questionDisplay: '',
    currentQuestion: null,
    userAnswer: '',
    showHint: false,
    isCorrect: false,
    showStarAnimation: false,
    showExitModal: false,
    isSubmitting: false,
    isPractice: false,
    practiceType: '',
    practiceMaxNumber: 20,
    practiceCount: 10
  },

  questions: [],

  onLoad: function (options) {
    var mode = options.mode || 'level';
    if (mode === 'practice') {
      this.initPractice(options);
    } else {
      this.initGame(options.level || 'easy');
    }
  },

  initPractice: function (options) {
    var type = options.type || 'addition';
    var maxNumber = parseInt(options.maxNumber, 10) || 20;
    var count = parseInt(options.count, 10) || 10;

    var typeConfig = questionUtil.PRACTICE_TYPE_CONFIG[type];
    var typeName = typeConfig ? typeConfig.name : '专项练习';

    var config = { maxNumber: maxNumber };
    this.questions = questionUtil.generateQuestionsByType(type, config, count);

    this.setData({
      level: 'practice',
      levelName: typeName,
      levelColor: '#6B5CE7',
      totalQuestions: count,
      currentIndex: 0,
      roundStars: 0,
      correctCount: 0,
      remainingAttempts: 3,
      userAnswer: '',
      showHint: false,
      isCorrect: false,
      isPractice: true,
      practiceType: type,
      practiceMaxNumber: maxNumber,
      practiceCount: count
    });

    this.showQuestion(0);
  },

  initGame: function (level) {
    var app = getApp();
    var levelConfig = app.globalData.levels[level];
    var totalQuestions = app.globalData.questionsPerRound;
    var maxAttempts = app.globalData.maxAttempts;

    this.questions = questionUtil.generateQuestions(levelConfig, totalQuestions);

    this.setData({
      level: level,
      levelName: levelConfig.name,
      levelColor: levelConfig.color,
      totalQuestions: totalQuestions,
      currentIndex: 0,
      roundStars: 0,
      correctCount: 0,
      remainingAttempts: maxAttempts,
      userAnswer: '',
      showHint: false,
      isCorrect: false,
      isPractice: false
    });

    this.showQuestion(0);
  },

  showQuestion: function (index) {
    if (index >= this.questions.length) {
      this.finishGame(true);
      return;
    }

    var question = this.questions[index];

    this.setData({
      currentIndex: index,
      currentQuestion: question,
      questionDisplay: question.display.replace(' = ?', ''),
      userAnswer: '',
      showHint: false,
      remainingAttempts: this.data.isPractice ? 3 : getApp().globalData.maxAttempts
    });
  },

  onNumberInput: function (e) {
    var num = e.detail.value;
    var currentAnswer = this.data.userAnswer;

    if (currentAnswer.length >= 4) return;

    if (num === '-') {
      if (currentAnswer === '') {
        currentAnswer = '-';
      }
    } else {
      currentAnswer += num;
    }

    this.setData({ userAnswer: currentAnswer });
  },

  onDelete: function () {
    var currentAnswer = this.data.userAnswer;
    if (currentAnswer.length > 0) {
      this.setData({ userAnswer: currentAnswer.slice(0, -1) });
    }
  },

  onClear: function () {
    this.setData({ userAnswer: '' });
  },

  onSubmit: function () {
    var data = this.data;
    if (data.isSubmitting) return;
    if (data.userAnswer === '' || data.userAnswer === '-') {
      wx.showToast({ title: '请输入答案', icon: 'none' });
      return;
    }

    this.setData({ isSubmitting: true });

    var answer = parseInt(data.userAnswer, 10);
    var isCorrect = questionUtil.checkAnswer(data.currentQuestion, answer);

    if (isCorrect) {
      this.handleCorrectAnswer();
    } else {
      this.handleWrongAnswer();
    }
  },

  handleCorrectAnswer: function () {
    audio.playSuccess();

    var newCorrect = this.data.correctCount + 1;
    var updateData = {
      showHint: true,
      isCorrect: true,
      correctCount: newCorrect
    };

    if (!this.data.isPractice) {
      var newRoundStars = this.data.roundStars + 1;
      storage.addStars(1);
      updateData.roundStars = newRoundStars;
      updateData.showStarAnimation = true;
    }

    this.setData(updateData);

    if (this.data.isPractice) {
      var self = this;
      setTimeout(function () {
        self.setData({ isSubmitting: false });
        setTimeout(function () {
          self.showQuestion(self.data.currentIndex + 1);
        }, 500);
      }, 1000);
    }
  },

  onStarAnimationComplete: function () {
    this.setData({
      showStarAnimation: false,
      isSubmitting: false
    });

    var self = this;
    setTimeout(function () {
      self.showQuestion(self.data.currentIndex + 1);
    }, 500);
  },

  handleWrongAnswer: function () {
    audio.playError();

    var newAttempts = this.data.remainingAttempts - 1;

    this.setData({
      showHint: true,
      isCorrect: false,
      remainingAttempts: newAttempts
    });

    if (newAttempts <= 0) {
      var self = this;
      setTimeout(function () {
        self.finishGame(false);
      }, 1000);
    } else {
      var self = this;
      setTimeout(function () {
        self.setData({
          userAnswer: '',
          showHint: false,
          isSubmitting: false
        });
      }, 1000);
    }
  },

  finishGame: function (success) {
    if (this.data.isPractice) {
      storage.savePracticeStats(
        this.data.practiceType,
        this.data.correctCount,
        this.data.totalQuestions
      );
      wx.redirectTo({
        url: '/pages/result/result?mode=practice&success=' + success + '&correct=' + this.data.correctCount + '&total=' + this.data.totalQuestions + '&type=' + this.data.practiceType + '&maxNumber=' + this.data.practiceMaxNumber + '&count=' + this.data.practiceCount
      });
    } else {
      wx.redirectTo({
        url: '/pages/result/result?success=' + success + '&stars=' + this.data.roundStars + '&level=' + this.data.level
      });
    }
  },

  showExitModal: function () {
    this.setData({ showExitModal: true });
  },

  hideExitModal: function () {
    this.setData({ showExitModal: false });
  },

  confirmExit: function () {
    wx.navigateBack();
  }
});
