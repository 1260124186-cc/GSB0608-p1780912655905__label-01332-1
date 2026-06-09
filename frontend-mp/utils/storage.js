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
 * @returns {object} 统计数据 { [type]: { total, correct } }
 */
function getPracticeStats() {
  return wx.getStorageSync(STORAGE_KEYS.PRACTICE_STATS) || {
    addition: { total: 0, correct: 0 },
    subtraction: { total: 0, correct: 0 },
    multiplication: { total: 0, correct: 0 },
    division: { total: 0, correct: 0 },
    mixed: { total: 0, correct: 0 }
  };
}

/**
 * 更新专项练习统计
 * @param {string} type 专项类型
 * @param {number} correctCount 正确题数
 * @param {number} totalCount 总题数
 */
function updatePracticeStats(type, correctCount, totalCount) {
  const stats = getPracticeStats();
  if (!stats[type]) {
    stats[type] = { total: 0, correct: 0 };
  }
  stats[type].total += totalCount;
  stats[type].correct += correctCount;
  wx.setStorageSync(STORAGE_KEYS.PRACTICE_STATS, stats);
  return stats;
}

/**
 * 获取某专项类型的正确率
 * @param {string} type 专项类型
 * @returns {number} 正确率 (0-100)
 */
function getPracticeAccuracy(type) {
  const stats = getPracticeStats();
  const typeStats = stats[type];
  if (!typeStats || typeStats.total === 0) return 0;
  return Math.round((typeStats.correct / typeStats.total) * 100);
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
  updatePracticeStats,
  getPracticeAccuracy
};
