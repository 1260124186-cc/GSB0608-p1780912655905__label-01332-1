// pages/game/game.js - 游戏页面逻辑
const storage = require('../../utils/storage');
const audio = require('../../utils/audio');
const questionUtil = require('../../utils/question');

const PRACTICE_TYPE_NAMES = {
  addition: '加法专练',
  subtraction: '减法专练',
  multiplication: '乘法口诀',
  division: '除法整除',
  mixed: '混合运算'
};

const PRACTICE_TYPE_COLORS = {
  addition: '#4CAF50',
  subtraction: '#2196F3',
  multiplication: '#FF9800',
  division: '#9C27B0',
  mixed: '#F44336'
};

Page({
  data: {
    mode: 'level',
    level: 'easy',
    levelName: '简单',
    levelColor: '#4CAF50',
    practiceType: 'addition',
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
    isSubmitting: false
  },

  questions: [],

  onLoad(options) {
    const mode = options.mode || 'level';

    if (mode === 'practice') {
      const type = options.type || 'addition';
      const maxNumber = parseInt(options.maxNumber, 10) || 10;
      const count = parseInt(options.count, 10) || 10;
      this.initPracticeGame(type, maxNumber, count);
    } else {
      const level = options.level || 'easy';
      this.initLevelGame(level);
    }
  },

  initLevelGame(level) {
    const app = getApp();
    const levelConfig = app.globalData.levels[level];
    const totalQuestions = app.globalData.questionsPerRound;
    const maxAttempts = app.globalData.maxAttempts;

    this.questions = questionUtil.generateQuestions(levelConfig, totalQuestions);

    this.setData({
      mode: 'level',
      level,
      levelName: levelConfig.name,
      levelColor: levelConfig.color,
      totalQuestions,
      currentIndex: 0,
      roundStars: 0,
      correctCount: 0,
      remainingAttempts: maxAttempts,
      userAnswer: '',
      showHint: false,
      isCorrect: false
    });

    this.showQuestion(0);
  },

  initPracticeGame(type, maxNumber, count) {
    const app = getApp();
    const maxAttempts = app.globalData.maxAttempts;

    this.questions = questionUtil.generateQuestionsByType(
      type,
      { maxNumber },
      count
    );

    const typeName = PRACTICE_TYPE_NAMES[type] || '专项练习';
    const typeColor = PRACTICE_TYPE_COLORS[type] || '#6B5CE7';

    this.setData({
      mode: 'practice',
      practiceType: type,
      levelName: typeName,
      levelColor: typeColor,
      totalQuestions: count,
      currentIndex: 0,
      roundStars: 0,
      correctCount: 0,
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
    const newCorrectCount = this.data.correctCount + 1;
    const isPracticeMode = this.data.mode === 'practice';

    if (!isPracticeMode) {
      storage.addStars(1);
    }

    this.setData({
      showHint: true,
      isCorrect: true,
      roundStars: newRoundStars,
      correctCount: newCorrectCount,
      showStarAnimation: !isPracticeMode
    });

    if (isPracticeMode) {
      setTimeout(() => {
        this.setData({ isSubmitting: false });
        setTimeout(() => {
          this.showQuestion(this.data.currentIndex + 1);
        }, 500);
      }, 800);
    }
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
    const isPracticeMode = this.data.mode === 'practice';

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
    const isPracticeMode = this.data.mode === 'practice';

    if (isPracticeMode) {
      const { practiceType, correctCount, totalQuestions } = this.data;

      storage.savePracticeResult(practiceType, {
        total: totalQuestions,
        correct: correctCount
      });

      wx.redirectTo({
        url: `/pages/result/result?mode=practice&type=${practiceType}&correct=${correctCount}&total=${totalQuestions}`
      });
    } else {
      wx.redirectTo({
        url: `/pages/result/result?success=${success}&stars=${this.data.roundStars}&level=${this.data.level}`
      });
    }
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
