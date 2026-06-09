// utils/storage.js - 本地存储工具

var STORAGE_KEYS = {
  TOTAL_STARS: 'totalStars',
  GAME_PROGRESS: 'gameProgress',
  PRACTICE_STATS: 'practiceStats'
};

/**
 * 获取总五角星数量
 * @returns {number} 五角星数量
 */
function getTotalStars() {
  const stars = wx.getStorageSync(STORAGE_KEYS.TOTAL_STARS);
  return typeof stars === 'number' ? stars : 0;
}

/**
 * 设置总五角星数量
 * @param {number} count 五角星数量
 */
function setTotalStars(count) {
  wx.setStorageSync(STORAGE_KEYS.TOTAL_STARS, count);
}

/**
 * 增加五角星数量
 * @param {number} count 增加的数量，默认为1
 * @returns {number} 增加后的总数
 */
function addStars(count = 1) {
  const current = getTotalStars();
  const newTotal = current + count;
  setTotalStars(newTotal);
  return newTotal;
}

/**
 * 检查等级是否解锁
 * @param {string} level 等级标识 (easy/medium/hard)
 * @returns {boolean} 是否解锁
 */
function isLevelUnlocked(level) {
  const app = getApp();
  const levelConfig = app.globalData.levels[level];
  if (!levelConfig) return false;

  const totalStars = getTotalStars();
  return totalStars >= levelConfig.requiredStars;
}

/**
 * 清除游戏进度（用于退出时重置）
 */
function clearGameProgress() {
  wx.removeStorageSync(STORAGE_KEYS.GAME_PROGRESS);
}

/**
 * 保存游戏进度
 * @param {object} progress 游戏进度数据
 */
function saveGameProgress(progress) {
  wx.setStorageSync(STORAGE_KEYS.GAME_PROGRESS, progress);
}

/**
 * 获取游戏进度
 * @returns {object|null} 游戏进度数据
 */
function getGameProgress() {
  return wx.getStorageSync(STORAGE_KEYS.GAME_PROGRESS) || null;
}

function getPracticeStats() {
  return wx.getStorageSync(STORAGE_KEYS.PRACTICE_STATS) || {};
}

function savePracticeStats(type, correct, total) {
  var stats = getPracticeStats();
  if (!stats[type]) {
    stats[type] = { totalQuestions: 0, correctQuestions: 0, rounds: 0 };
  }
  stats[type].totalQuestions += total;
  stats[type].correctQuestions += correct;
  stats[type].rounds += 1;
  wx.setStorageSync(STORAGE_KEYS.PRACTICE_STATS, stats);
  return stats;
}

function getPracticeAccuracy(type) {
  var stats = getPracticeStats();
  var typeStats = stats[type];
  if (!typeStats || typeStats.totalQuestions === 0) return 0;
  return Math.round(typeStats.correctQuestions / typeStats.totalQuestions * 100);
}

module.exports = {
  STORAGE_KEYS,
  getTotalStars,
  setTotalStars,
  addStars,
  isLevelUnlocked,
  clearGameProgress,
  saveGameProgress,
  getGameProgress,
  getPracticeStats,
  savePracticeStats,
  getPracticeAccuracy
};
