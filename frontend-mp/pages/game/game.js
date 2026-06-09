// pages/game/game.js - 游戏页面逻辑
const storage = require('../../utils/storage');
const audio = require('../../utils/audio');
const questionUtil = require('../../utils/question');

Page({
  data: {
    level: 'easy',
    levelName: '简单',
    levelColor: '#4CAF50',
    currentIndex: 0,
    totalQuestions: 10,
    roundStars: 0,
    remainingAttempts: 3,
    questionDisplay: '',
    currentQuestion: null,
    userAnswer: '',
    showHint: false,
    isCorrect: false,
    showStarAnimation: false,
    showExitModal: false,
    isSubmitting: false
  },

  questions: [],

  onLoad(options) {
    const level = options.level || 'easy';
    this.initGame(level);
  },

  initGame(level) {
    const app = getApp();
    const levelConfig = app.globalData.levels[level];
    const totalQuestions = app.globalData.questionsPerRound;
    const maxAttempts = app.globalData.maxAttempts;

    this.questions = questionUtil.generateQuestions(levelConfig, totalQuestions);

    this.setData({
      level,
      levelName: levelConfig.name,
      levelColor: levelConfig.color,
      totalQuestions,
      currentIndex: 0,
      roundStars: 0,
      remainingAttempts: maxAttempts,
      userAnswer: '',
      showHint: false,
      isCorrect: false
    });

    this.showQuestion(0);
  },

  showQuestion(index) {
    if (index >= this.questions.length) {
      this.finishGame(true);
      return;
    }

    const question = this.questions[index];
    const app = getApp();

    this.setData({
      currentIndex: index,
      currentQuestion: question,
      questionDisplay: question.display.replace(' = ?', ''),
      userAnswer: '',
      showHint: false,
      remainingAttempts: app.globalData.maxAttempts
    });
  },

  onNumberInput(e) {
    const num = e.detail.value;
    let currentAnswer = this.data.userAnswer;
    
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

  onDelete() {
    const currentAnswer = this.data.userAnswer;
    if (currentAnswer.length > 0) {
      this.setData({ userAnswer: currentAnswer.slice(0, -1) });
    }
  },

  onClear() {
    this.setData({ userAnswer: '' });
  },

  onSubmit() {
    const { userAnswer, currentQuestion, remainingAttempts, isSubmitting } = this.data;
    
    if (isSubmitting) return;
    if (userAnswer === '' || userAnswer === '-') {
      wx.showToast({ title: '请输入答案', icon: 'none' });
      return;
    }

    this.setData({ isSubmitting: true });

    const answer = parseInt(userAnswer, 10);
    const isCorrect = questionUtil.checkAnswer(currentQuestion, answer);

    if (isCorrect) {
      this.handleCorrectAnswer();
    } else {
      this.handleWrongAnswer();
    }
  },

  handleCorrectAnswer() {
    audio.playSuccess();
    
    const newRoundStars = this.data.roundStars + 1;
    storage.addStars(1);

    this.setData({
      showHint: true,
      isCorrect: true,
      roundStars: newRoundStars,
      showStarAnimation: true
    });
  },

  onStarAnimationComplete() {
    this.setData({
      showStarAnimation: false,
      isSubmitting: false
    });

    setTimeout(() => {
      this.showQuestion(this.data.currentIndex + 1);
    }, 500);
  },

  handleWrongAnswer() {
    audio.playError();
    
    const newAttempts = this.data.remainingAttempts - 1;

    this.setData({
      showHint: true,
      isCorrect: false,
      remainingAttempts: newAttempts
    });

    if (newAttempts <= 0) {
      setTimeout(() => {
        this.finishGame(false);
      }, 1000);
    } else {
      setTimeout(() => {
        this.setData({
          userAnswer: '',
          showHint: false,
          isSubmitting: false
        });
      }, 1000);
    }
  },

  finishGame(success) {
    wx.redirectTo({
      url: `/pages/result/result?success=${success}&stars=${this.data.roundStars}&level=${this.data.level}`
    });
  },

  showExitModal() {
    this.setData({ showExitModal: true });
  },

  hideExitModal() {
    this.setData({ showExitModal: false });
  },

  confirmExit() {
    wx.navigateBack();
  }
});
