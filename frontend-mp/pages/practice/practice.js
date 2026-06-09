// pages/practice/practice.js - 专项练习配置页
const storage = require('../../utils/storage');

// 专项练习类型配置
const PRACTICE_TYPES = [
  {
    key: 'addition',
    name: '加法专练',
    icon: '➕',
    color: '#4CAF50',
    description: '专注练习加法运算',
    rangeKeys: ['range10', 'range20', 'range50']
  },
  {
    key: 'subtraction',
    name: '减法专练',
    icon: '➖',
    color: '#2196F3',
    description: '专注练习减法运算',
    rangeKeys: ['range10', 'range20', 'range50']
  },
  {
    key: 'multiplication',
    name: '乘法口诀',
    icon: '✖️',
    color: '#FF9800',
    description: '九九乘法表专项',
    rangeKeys: ['table9', 'range12']
  },
  {
    key: 'division',
    name: '除法整除',
    icon: '➗',
    color: '#9C27B0',
    description: '整除题目专项练习',
    rangeKeys: ['table9', 'range12']
  },
  {
    key: 'mixed',
    name: '混合运算',
    icon: '🔀',
    color: '#F44336',
    description: '加减乘除综合训练',
    rangeKeys: ['range20', 'range50']
  }
];

// 数字范围配置
const RANGE_OPTIONS = {
  range10: { key: 'range10', label: '10以内', maxNumber: 10 },
  range20: { key: 'range20', label: '20以内', maxNumber: 20 },
  range50: { key: 'range50', label: '50以内', maxNumber: 50 },
  table9: { key: 'table9', label: '九九乘法表', maxNumber: 9 },
  range12: { key: 'range12', label: '12以内', maxNumber: 12 }
};

// 题量选项
const COUNT_OPTIONS = [5, 10, 20];

Page({
  data: {
    types: [],
    selectedType: 'addition',
    ranges: [],
    selectedRange: 'range20',
    counts: COUNT_OPTIONS,
    selectedCount: 10,
    accuracyMap: {}
  },

  onShow() {
    // 注入正确率
    const accuracyMap = {};
    PRACTICE_TYPES.forEach(t => {
      accuracyMap[t.key] = storage.getPracticeAccuracy(t.key);
    });

    const typesWithAcc = PRACTICE_TYPES.map(t => ({
      ...t,
      accuracy: accuracyMap[t.key]
    }));

    this.setData({
      types: typesWithAcc,
      accuracyMap
    });
    this.refreshRanges(this.data.selectedType);
  },

  refreshRanges(typeKey) {
    const type = PRACTICE_TYPES.find(t => t.key === typeKey);
    if (!type) return;
    const ranges = type.rangeKeys.map(k => RANGE_OPTIONS[k]).filter(Boolean);
    let selectedRange = this.data.selectedRange;
    if (!ranges.find(r => r.key === selectedRange)) {
      selectedRange = ranges[0].key;
    }
    this.setData({ ranges, selectedRange });
  },

  selectType(e) {
    const key = e.currentTarget.dataset.key;
    this.setData({ selectedType: key });
    this.refreshRanges(key);
  },

  selectRange(e) {
    const key = e.currentTarget.dataset.key;
    this.setData({ selectedRange: key });
  },

  selectCount(e) {
    const count = parseInt(e.currentTarget.dataset.count, 10);
    this.setData({ selectedCount: count });
  },

  startPractice() {
    const { selectedType, selectedRange, selectedCount } = this.data;
    const range = RANGE_OPTIONS[selectedRange];
    if (!range) {
      wx.showToast({ title: '请选择数字范围', icon: 'none' });
      return;
    }

    wx.navigateTo({
      url: `/pages/game/game?mode=practice&type=${selectedType}&maxNumber=${range.maxNumber}&count=${selectedCount}&rangeLabel=${encodeURIComponent(range.label)}`
    });
  }
});
