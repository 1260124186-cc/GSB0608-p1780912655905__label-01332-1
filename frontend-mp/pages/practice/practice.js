// pages/practice/practice.js - 专项练习配置页面
var storage = require('../../utils/storage');
var questionUtil = require('../../utils/question');

var PRACTICE_TYPES = [
  { key: 'addition', name: '加法专练', icon: '➕', color: '#4CAF50', desc: '专注加法运算' },
  { key: 'subtraction', name: '减法专练', icon: '➖', color: '#2196F3', desc: '专注减法运算' },
  { key: 'multiplication', name: '乘法口诀', icon: '✖️', color: '#FF9800', desc: '乘法口诀练习' },
  { key: 'division', name: '除法整除', icon: '➗', color: '#9C27B0', desc: '整除运算练习' },
  { key: 'mixed', name: '混合运算', icon: '🔄', color: '#F44336', desc: '综合运算练习' }
];

var RANGE_OPTIONS = [
  { key: '10', label: '10以内', maxNumber: 10 },
  { key: '20', label: '20以内', maxNumber: 20 },
  { key: '99', label: '九九乘法表', maxNumber: 9 }
];

var COUNT_OPTIONS = [5, 10, 20];

Page({
  data: {
    practiceTypes: PRACTICE_TYPES,
    rangeOptions: RANGE_OPTIONS,
    countOptions: COUNT_OPTIONS,
    selectedType: '',
    selectedRange: '10',
    selectedCount: 10,
    accuracyMap: {}
  },

  onShow: function () {
    this.loadAccuracy();
  },

  loadAccuracy: function () {
    var accuracyMap = {};
    PRACTICE_TYPES.forEach(function (t) {
      accuracyMap[t.key] = storage.getPracticeAccuracy(t.key);
    });
    this.setData({ accuracyMap: accuracyMap });
  },

  selectType: function (e) {
    var type = e.currentTarget.dataset.type;
    this.setData({ selectedType: type });

    if (type === 'multiplication' || type === 'division') {
      this.setData({ selectedRange: '99' });
    }
  },

  selectRange: function (e) {
    var range = e.currentTarget.dataset.range;
    this.setData({ selectedRange: range });
  },

  selectCount: function (e) {
    var count = parseInt(e.currentTarget.dataset.count, 10);
    this.setData({ selectedCount: count });
  },

  startPractice: function () {
    if (!this.data.selectedType) {
      wx.showToast({ title: '请选择练习类型', icon: 'none' });
      return;
    }

    var type = this.data.selectedType;
    var rangeKey = this.data.selectedRange;
    var count = this.data.selectedCount;
    var rangeOption = RANGE_OPTIONS.find(function (r) { return r.key === rangeKey; });
    var config = { maxNumber: rangeOption.maxNumber };

    wx.navigateTo({
      url: '/pages/game/game?mode=practice&type=' + type + '&maxNumber=' + config.maxNumber + '&count=' + count
    });
  }
});
