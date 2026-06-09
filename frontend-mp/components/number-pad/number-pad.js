// components/number-pad/number-pad.js - 数字键盘组件逻辑

Component({
  properties: {
    // 是否禁用
    disabled: {
      type: Boolean,
      value: false
    }
  },

  methods: {
    /**
     * 数字按键点击
     */
    onKeyTap(e) {
      if (this.properties.disabled) return;
      
      const value = e.currentTarget.dataset.value;
      this.triggerEvent('input', { value });
    },

    /**
     * 删除按键点击
     */
    onDelete() {
      if (this.properties.disabled) return;
      
      this.triggerEvent('delete');
    },

    /**
     * 清空按键点击
     */
    onClear() {
      if (this.properties.disabled) return;
      
      this.triggerEvent('clear');
    },

    /**
     * 提交按键点击
     */
    onSubmit() {
      if (this.properties.disabled) return;
      
      this.triggerEvent('submit');
    }
  }
});
