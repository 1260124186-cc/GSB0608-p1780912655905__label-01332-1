// utils/storage.js - 本地存储工具

const STORAGE_KEYS = {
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

/**
 * 获取专项练习统计数据
 * @returns {object} 统计数据对象
 */
function getPracticeStats() {
  const stats = wx.getStorageSync(STORAGE_KEYS.PRACTICE_STATS);
  return typeof stats === 'object' && stats !== null ? stats : {};
}

/**
 * 保存专项练习结果
 * @param {string} type 练习类型
 * @param {object} result 结果对象 { total, correct }
 */
function savePracticeResult(type, result) {
  const stats = getPracticeStats();

  if (!stats[type]) {
    stats[type] = {
      totalQuestions: 0,
      correctQuestions: 0,
      totalRounds: 0,
      bestAccuracy: 0
    };
  }

  const typeStats = stats[type];
  typeStats.totalQuestions += result.total;
  typeStats.correctQuestions += result.correct;
  typeStats.totalRounds += 1;

  const accuracy = result.correct / result.total;
  if (accuracy > typeStats.bestAccuracy) {
    typeStats.bestAccuracy = accuracy;
  }

  wx.setStorageSync(STORAGE_KEYS.PRACTICE_STATS, stats);
}

/**
 * 获取指定类型的练习统计
 * @param {string} type 练习类型
 * @returns {object|null} 统计数据
 */
function getPracticeStatsByType(type) {
  const stats = getPracticeStats();
  return stats[type] || null;
}

/**
 * 清除专项练习统计数据
 */
function clearPracticeStats() {
  wx.removeStorageSync(STORAGE_KEYS.PRACTICE_STATS);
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
  savePracticeResult,
  getPracticeStatsByType,
  clearPracticeStats
};
