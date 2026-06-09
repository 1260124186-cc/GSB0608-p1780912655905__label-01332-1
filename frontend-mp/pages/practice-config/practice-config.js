const storage = require('../../utils/storage');

const PRACTICE_TYPES = {
  addition: {
    name: '加法专练',
    icon: '➕',
    color: '#4CAF50',
    description: '专注加法运算练习',
    rangeOptions: [
      { label: '10以内', value: 10 },
      { label: '20以内', value: 20 },
      { label: '50以内', value: 50 },
      { label: '100以内', value: 100 }
    ]
  },
  subtraction: {
    name: '减法专练',
    icon: '➖',
    color: '#2196F3',
    description: '专注减法运算练习',
    rangeOptions: [
      { label: '10以内', value: 10 },
      { label: '20以内', value: 20 },
      { label: '50以内', value: 50 },
      { label: '100以内', value: 100 }
    ]
  },
  multiplication: {
    name: '乘法口诀',
    icon: '✖️',
    color: '#FF9800',
    description: '九九乘法表专项练习',
    rangeOptions: [
      { label: '九九乘法表', value: 9 }
    ]
  },
  division: {
    name: '除法整除',
    icon: '➗',
    color: '#9C27B0',
    description: '除法整除专项练习',
    rangeOptions: [
      { label: '九九乘法表', value: 9 }
    ]
  },
  mixed: {
    name: '混合运算',
    icon: '🔢',
    color: '#F44336',
    description: '加减乘除混合练习',
    rangeOptions: [
      { label: '20以内', value: 20 },
      { label: '50以内', value: 50 },
      { label: '100以内', value: 100 }
    ]
  }
};

const COUNT_OPTIONS = [
  { label: '5题', value: 5 },
  { label: '10题', value: 10 },
  { label: '20题', value: 20 }
];

Page({
  data: {
    practiceTypes: PRACTICE_TYPES,
    selectedType: 'addition',
    selectedRange: 10,
    selectedCount: 10,
    stats: {}
  },

  onLoad() {
    this.loadStats();
  },

  onShow() {
    this.loadStats();
  },

  loadStats() {
    const rawStats = storage.getPracticeStats();
    const stats = {};
    Object.keys(rawStats).forEach(type => {
      const s = rawStats[type];
      stats[type] = {
        ...s,
        accuracy: s.total > 0 ? Math.round((s.correct / s.total) * 100) : 0
      };
    });
    this.setData({ stats });
  },

  selectType(e) {
    const type = e.currentTarget.dataset.type;
    const typeConfig = PRACTICE_TYPES[type];
    this.setData({
      selectedType: type,
      selectedRange: typeConfig.rangeOptions[0].value
    });
  },

  selectRange(e) {
    const value = parseInt(e.currentTarget.dataset.value, 10);
    this.setData({ selectedRange: value });
  },

  selectCount(e) {
    const value = parseInt(e.currentTarget.dataset.value, 10);
    this.setData({ selectedCount: value });
  },

  getAccuracy(type) {
    const typeStats = this.data.stats[type];
    if (!typeStats || typeStats.total === 0) return null;
    return Math.round((typeStats.correct / typeStats.total) * 100);
  },

  startPractice() {
    const { selectedType, selectedRange, selectedCount } = this.data;
    wx.navigateTo({
      url: `/pages/practice/practice?type=${selectedType}&maxNumber=${selectedRange}&count=${selectedCount}`
    });
  }
});
