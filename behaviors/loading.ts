/**
 * Loading状态管理Behavior
 * 
 * 提供统一的Loading状态管理，可在页面和组件中复用
 */

Behavior({
  data: {
    loading: false
  },

  methods: {
    /**
     * 显示Loading
     */
    showLoading() {
      this.setData({ loading: true });
    },

    /**
     * 隐藏Loading
     */
    hideLoading() {
      this.setData({ loading: false });
    },

    /**
     * 执行异步操作并自动管理Loading状态
     * @param asyncFn 异步函数
     * @returns Promise<T>
     */
    async withLoading<T>(asyncFn: () => Promise<T>): Promise<T> {
      this.showLoading();
      try {
        const result = await asyncFn();
        return result;
      } finally {
        this.hideLoading();
      }
    }
  }
});
