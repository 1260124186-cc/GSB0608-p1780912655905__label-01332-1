// utils/audio.js - 音效播放工具

// 本地音效路径
const AUDIO_PATHS = {
  success: '/assets/audio/success.mp3',
  error: '/assets/audio/error.wav',
  victory: '/assets/audio/victory.mp3',
  fail: '/assets/audio/fail.mp3'
};

// 预加载的音频上下文
let audioCache = {};

/**
 * 预加载音效
 */
function preloadSounds() {
  Object.keys(AUDIO_PATHS).forEach(type => {
    if (!audioCache[type]) {
      const ctx = wx.createInnerAudioContext();
      ctx.src = AUDIO_PATHS[type];
      ctx.volume = 0.7;
      audioCache[type] = ctx;
    }
  });
}

/**
 * 播放音效
 * @param {string} type 音效类型
 */
function playSound(type) {
  try {
    let ctx = audioCache[type];
    if (ctx) {
      ctx.seek(0);
      ctx.play();
    } else {
      ctx = wx.createInnerAudioContext();
      ctx.src = AUDIO_PATHS[type];
      ctx.volume = 0.7;
      ctx.play();
      audioCache[type] = ctx;
    }
  } catch (e) {
    console.warn('播放音效失败:', e);
  }
}

function playSuccess() {
  playSound('success');
}

function playError() {
  playSound('error');
}

function playVictory() {
  playSound('victory');
}

function playFail() {
  playSound('fail');
}

function destroyAll() {
  Object.values(audioCache).forEach(ctx => {
    try { ctx.destroy(); } catch (e) {}
  });
  audioCache = {};
}

// 初始化预加载
preloadSounds();

module.exports = {
  preloadSounds,
  playSound,
  playSuccess,
  playError,
  playVictory,
  playFail,
  destroyAll
};
