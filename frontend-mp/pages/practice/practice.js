const storage = require('../../utils/storage');

const PRACTICE_TYPES = {
  addition: {
    name: '加法专练',
    icon: '➕',
    color: '#4CAF50',
    ranges: [
      { label: '10以内', value: 10 },
      { label: '20以内', value: 20 },
      { label: '50以内', value: 50 }
    ]
  },
  subtraction: {
    name: '减法专练',
    icon: '➖',
    color: '#2196F3',
    ranges: [
      { label: '10以内', value: 10 },
      { label: '20以内', value: 20 },
      { label: '50以内', value: 50 }
    ]
  },
  multiplication: {
    name: '乘法口诀',
    icon: '✖️',
    color: '#FF9800',
    ranges: [
      { label: '九九乘法表', value: 9 },
      { label: '12以内', value: 12 }
    ]
  },
  division: {
    name: '除法整除',
    icon: '➗',
    color: '#9C27B0',
    ranges: [
      { label: '九九除法表', value: 9 },
      { label: '12以内', value: 12 }
    ]
  },
  mixed: {
    name: '混合运算',
    icon: '🔀',
    color: '#F44336',
    ranges: [
      { label: '20以内', value: 20 },
      { label: '50以内', value: 50 }
    ]
  }
};

const QUESTION_COUNTS = [
  { label: '5题', value: 5 },
  { label: '10题', value: 10 },
  { label: '20题', value: 20 }
];

Page({
  data: {
    practiceTypes: PRACTICE_TYPES,
    questionCounts: QUESTION_COUNTS,
    selectedType: 'addition',
    selectedRange: 10,
    selectedCount: 10,
    currentRanges: []
  },

  onLoad() {
    this.updateRanges();
    this.loadStats();
  },

  updateRanges() {
    const type = this.data.selectedType;
    const ranges = PRACTICE_TYPES[type].ranges;
    const selectedRange = ranges[0].value;
    this.setData({
      currentRanges: ranges,
      selectedRange
    });
  },

  loadStats() {
    const stats = storage.getPracticeStats();
    this.setData({ stats });
  },

  selectType(e) {
    const type = e.currentTarget.dataset.type;
    this.setData({ selectedType: type }, () => {
      this.updateRanges();
    });
  },

  selectRange(e) {
    const range = e.currentTarget.dataset.range;
    this.setData({ selectedRange: range });
  },

  selectCount(e) {
    const count = e.currentTarget.dataset.count;
    this.setData({ selectedCount: count });
  },

  startPractice() {
    const { selectedType, selectedRange, selectedCount } = this.data;

    wx.navigateTo({
      url: `/pages/game/game?mode=practice&type=${selectedType}&maxNumber=${selectedRange}&count=${selectedCount}`
    });
  },

  backToHome() {
    wx.navigateBack();
  }
});
