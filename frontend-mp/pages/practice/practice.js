const storage = require('../../utils/storage');
const audio = require('../../utils/audio');
const questionUtil = require('../../utils/question');

const TYPE_NAMES = {
  addition: { name: '加法专练', icon: '➕', color: '#4CAF50' },
  subtraction: { name: '减法专练', icon: '➖', color: '#2196F3' },
  multiplication: { name: '乘法口诀', icon: '✖️', color: '#FF9800' },
  division: { name: '除法整除', icon: '➗', color: '#9C27B0' },
  mixed: { name: '混合运算', icon: '🔢', color: '#F44336' }
};

Page({
  data: {
    type: 'addition',
    typeName: '',
    typeIcon: '',
    typeColor: '',
    currentIndex: 0,
    totalQuestions: 10,
    correctCount: 0,
    questionDisplay: '',
    currentQuestion: null,
    userAnswer: '',
    showHint: false,
    isCorrect: false,
    showStarAnimation: false,
    showExitModal: false,
    isSubmitting: false,
    currentQuestionAnswered: false,
    maxNumber: 10
  },

  questions: [],

  onLoad(options) {
    const type = options.type || 'addition';
    const maxNumber = parseInt(options.maxNumber, 10) || 10;
    const count = parseInt(options.count, 10) || 10;

    this.initPractice(type, maxNumber, count);
  },

  initPractice(type, maxNumber, count) {
    const typeConfig = TYPE_NAMES[type];
    this.questions = questionUtil.generateQuestionsByType(type, { maxNumber }, count);

    this.setData({
      type,
      typeName: typeConfig.name,
      typeIcon: typeConfig.icon,
      typeColor: typeConfig.color,
      totalQuestions: count,
      currentIndex: 0,
      correctCount: 0,
      userAnswer: '',
      showHint: false,
      isCorrect: false,
      currentQuestionAnswered: false,
      maxNumber
    });

    this.showQuestion(0);
  },

  showQuestion(index) {
    if (index >= this.questions.length) {
      this.finishPractice();
      return;
    }

    const question = this.questions[index];

    this.setData({
      currentIndex: index,
      currentQuestion: question,
      questionDisplay: question.display.replace(' = ?', ''),
      userAnswer: '',
      showHint: false,
      isCorrect: false,
      currentQuestionAnswered: false
    });
  },

  onNumberInput(e) {
    if (this.data.currentQuestionAnswered) return;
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
    if (this.data.currentQuestionAnswered) return;
    const currentAnswer = this.data.userAnswer;
    if (currentAnswer.length > 0) {
      this.setData({ userAnswer: currentAnswer.slice(0, -1) });
    }
  },

  onClear() {
    if (this.data.currentQuestionAnswered) return;
    this.setData({ userAnswer: '' });
  },

  onSubmit() {
    const { userAnswer, currentQuestion, isSubmitting, currentQuestionAnswered } = this.data;

    if (isSubmitting || currentQuestionAnswered) return;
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

    const question = this.data.currentQuestion;
    if (!question.isCorrect) {
      this.setData({
        correctCount: this.data.correctCount + 1
      });
      question.isCorrect = true;
    }

    this.setData({
      showHint: true,
      isCorrect: true,
      currentQuestionAnswered: true
    });

    setTimeout(() => {
      this.nextQuestion();
    }, 800);
  },

  handleWrongAnswer() {
    audio.playError();

    this.setData({
      showHint: true,
      isCorrect: false,
      isSubmitting: false
    });

    setTimeout(() => {
      this.setData({
        userAnswer: '',
        showHint: false
      });
    }, 1000);
  },

  nextQuestion() {
    this.setData({
      showStarAnimation: false,
      isSubmitting: false
    });
    this.showQuestion(this.data.currentIndex + 1);
  },

  finishPractice() {
    const { type, correctCount, totalQuestions, maxNumber } = this.data;
    storage.updatePracticeStats(type, correctCount, totalQuestions);

    wx.redirectTo({
      url: `/pages/practice-result/practice-result?type=${type}&correct=${correctCount}&total=${totalQuestions}&maxNumber=${maxNumber}`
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
