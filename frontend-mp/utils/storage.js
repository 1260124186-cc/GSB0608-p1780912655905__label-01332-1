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
 * 获取专项练习统计
 * 数据结构：{ [type]: { totalQuestions, correctCount, rounds } }
 * @returns {object} 专项练习统计
 */
function getPracticeStats() {
  const stats = wx.getStorageSync(STORAGE_KEYS.PRACTICE_STATS);
  return stats && typeof stats === 'object' ? stats : {};
}

/**
 * 记录一次专项练习结果（追加累计）
 * @param {string} type 专项类型
 * @param {number} correctCount 本轮答对数
 * @param {number} totalQuestions 本轮总题数
 * @returns {object} 该类型的最新统计
 */
function recordPracticeResult(type, correctCount, totalQuestions) {
  if (!type) return null;
  const stats = getPracticeStats();
  const prev = stats[type] || { totalQuestions: 0, correctCount: 0, rounds: 0 };
  const next = {
    totalQuestions: prev.totalQuestions + (parseInt(totalQuestions, 10) || 0),
    correctCount: prev.correctCount + (parseInt(correctCount, 10) || 0),
    rounds: prev.rounds + 1
  };
  stats[type] = next;
  wx.setStorageSync(STORAGE_KEYS.PRACTICE_STATS, stats);
  return next;
}

/**
 * 获取某类型的专项练习正确率（百分比，保留整数）
 * @param {string} type 专项类型
 * @returns {number} 正确率（0-100）
 */
function getPracticeAccuracy(type) {
  const stats = getPracticeStats();
  const item = stats[type];
  if (!item || !item.totalQuestions) return 0;
  return Math.round((item.correctCount / item.totalQuestions) * 100);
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
  recordPracticeResult,
  getPracticeAccuracy
};
