/**
 * 分享功能Behavior
 * 
 * 提供小程序分享的通用逻辑
 */

Behavior({
  methods: {
    /**
     * 配置分享信息
     * @param title 分享标题
     * @param path 分享路径
     * @param imageUrl 分享图片
     */
    onShareAppMessage(options?: {
      title?: string;
      path?: string;
      imageUrl?: string;
    }) {
      const defaultTitle = "西夏文化数字工坊";
      const defaultPath = "/pages/index/index";
      
      return {
        title: options?.title || defaultTitle,
        path: options?.path || defaultPath,
        imageUrl: options?.imageUrl || ""
      };
    },

    /**
     * 分享到朋友圈
     */
    onShareTimeline() {
      return {
        title: "西夏文化数字工坊",
        imageUrl: ""
      };
    }
  }
});
