// pages/game/game.js - 游戏页面逻辑
const storage = require('../../utils/storage');
const audio = require('../../utils/audio');
const questionUtil = require('../../utils/question');

// 专项练习类型显示名
const PRACTICE_TYPE_NAMES = {
  addition: '加法专练',
  subtraction: '减法专练',
  multiplication: '乘法口诀',
  division: '除法整除',
  mixed: '混合运算'
};

// 专项练习类型主题色
const PRACTICE_TYPE_COLORS = {
  addition: '#4CAF50',
  subtraction: '#2196F3',
  multiplication: '#FF9800',
  division: '#9C27B0',
  mixed: '#F44336'
};

Page({
  data: {
    mode: 'level', // 'level' | 'practice'
    level: 'easy',
    levelName: '简单',
    levelColor: '#4CAF50',
    practiceType: '',
    rangeLabel: '',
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
    if (options.mode === 'practice') {
      this.initPracticeGame(options);
    } else {
      const level = options.level || 'easy';
      this.initGame(level);
    }
  },

  initGame(level) {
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

  initPracticeGame(options) {
    const app = getApp();
    const maxAttempts = app.globalData.maxAttempts;

    const type = options.type || 'addition';
    const maxNumber = parseInt(options.maxNumber, 10) || 20;
    const totalQuestions = parseInt(options.count, 10) || 10;
    const rangeLabel = options.rangeLabel ? decodeURIComponent(options.rangeLabel) : '';

    this.questions = questionUtil.generateQuestionsByType(
      type,
      { maxNumber },
      totalQuestions
    );

    this.setData({
      mode: 'practice',
      practiceType: type,
      levelName: PRACTICE_TYPE_NAMES[type] || '专项练习',
      levelColor: PRACTICE_TYPE_COLORS[type] || '#6B5CE7',
      rangeLabel,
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
    const { userAnswer, currentQuestion, isSubmitting } = this.data;
    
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

    const isPractice = this.data.mode === 'practice';
    const newRoundStars = this.data.roundStars + 1;
    const newCorrectCount = this.data.correctCount + 1;

    // 关卡模式累计五角星至账户；专项模式不解锁等级，不计五角星
    if (!isPractice) {
      storage.addStars(1);
    }

    this.setData({
      showHint: true,
      isCorrect: true,
      roundStars: newRoundStars,
      correctCount: newCorrectCount,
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
    const isPractice = this.data.mode === 'practice';

    this.setData({
      showHint: true,
      isCorrect: false,
      remainingAttempts: newAttempts
    });

    if (newAttempts <= 0) {
      // 专项练习：本题判错并继续下一题，不结束本轮
      if (isPractice) {
        setTimeout(() => {
          this.setData({ isSubmitting: false });
          this.showQuestion(this.data.currentIndex + 1);
        }, 1000);
      } else {
        setTimeout(() => {
          this.finishGame(false);
        }, 1000);
      }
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
    const { mode, practiceType, correctCount, totalQuestions, roundStars, level, rangeLabel } = this.data;

    if (mode === 'practice') {
      // 记录专项练习统计
      storage.recordPracticeResult(practiceType, correctCount, totalQuestions);
      const accuracy = totalQuestions > 0 ? Math.round((correctCount / totalQuestions) * 100) : 0;
      const params = [
        'mode=practice',
        `type=${practiceType}`,
        `correct=${correctCount}`,
        `total=${totalQuestions}`,
        `accuracy=${accuracy}`,
        `rangeLabel=${encodeURIComponent(rangeLabel || '')}`
      ].join('&');
      wx.redirectTo({
        url: `/pages/result/result?${params}`
      });
      return;
    }

    wx.redirectTo({
      url: `/pages/result/result?success=${success}&stars=${roundStars}&level=${level}`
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
