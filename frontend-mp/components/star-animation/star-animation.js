// components/star-animation/star-animation.js - 五角星动画组件逻辑

Component({
  properties: {},

  data: {
    show: true,
    animating: false
  },

  lifetimes: {
    attached() {
      // 组件挂载时开始动画
      this.startAnimation();
    }
  },

  methods: {
    /**
     * 开始动画
     */
    startAnimation() {
      this.setData({
        show: true,
        animating: true
      });

      // 动画结束后触发完成事件
      setTimeout(() => {
        this.setData({
          show: false,
          animating: false
        });
        this.triggerEvent('complete');
      }, 1000);
    },

    /**
     * 手动触发动画
     */
    play() {
      this.startAnimation();
    }
  }
});
