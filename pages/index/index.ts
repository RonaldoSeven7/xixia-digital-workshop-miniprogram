import { createStoreBindings } from "mobx-miniprogram-bindings";
import { globalStore, globalActions } from "../../store/globalStore";

interface NavItem {
  title: string;
  desc: string;
  path: string;
}

Page({
  data: {
    loading: true,
    loadingCount: 0,
    navItems: [
      {
        title: "AIGC 生成",
        desc: "Stable Diffusion + LoRA 编辑器",
        path: "/subpackages/aigc/pages/editor/index"
      },
      {
        title: "AIGC 结果",
        desc: "缓存 + 虚拟滚动",
        path: "/subpackages/aigc/pages/gallery/index"
      },
      {
        title: "3D Viewer",
        desc: "Three.js + LOD + 触摸优化",
        path: "/subpackages/three/pages/viewer/index"
      },
      {
        title: "3D Scene",
        desc: "交互场景 + Worker 预处理",
        path: "/subpackages/three/pages/scene/index"
      },
      {
        title: "3D 珍宝馆",
        desc: "Webgl 适配 + 模型加载",
        path: "/subpackages/three/pages/museum/index"
      }
    ] as NavItem[]
  },

  storeBindings: {} as WechatMiniprogram.Component.TrivialInstance,

  onLoad() {
    this.storeBindings = createStoreBindings(this, {
      store: globalStore,
      fields: {
        loadingCount: (store) => store.ui.globalLoadingCount
      },
      actions: {
        showLoading: globalActions.showLoading,
        hideLoading: globalActions.hideLoading
      }
    });

    // 首屏加载性能优化方案
    // 预加载检测逻辑
    if (wx.canIUse('preloadSubpackages')) {
        wx.getNetworkType({
            success: (res) => {
                if (res.networkType === 'wifi') {
                    console.log('WiFi环境下，开始预加载分包');
                    wx.preloadSubpackages({
                        packages: ['aigc', 'three'],
                        success: () => console.log('预加载完成'),
                        fail: (err) => console.error('预加载失败', err)
                    });
                }
            }
        });
    }

    // 模拟数据加载延迟，展示骨架屏
    setTimeout(() => {
      this.setData({ loading: false });
    }, 1500);
  },

  onUnload() {
    this.storeBindings.destroyStoreBindings();
  },

  handleNavTap(event: WechatMiniprogram.TouchEvent) {
    const { path } = event.currentTarget.dataset as { path: string };
    if (path) {
      wx.navigateTo({ url: path });
    }
  }
});
