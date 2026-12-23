import { createStoreBindings } from "mobx-miniprogram-bindings";
import { globalStore, globalActions } from "../../../../store/globalStore";
import { aigcStore } from "../../../../store/aigcStore";

Page({
  data: {
    loading: true,
    tasks: [] as typeof aigcStore.tasks,
    loadingCount: 0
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
    
    // 模拟加载
    setTimeout(() => {
        this.setData({ 
            tasks: aigcStore.tasks,
            loading: false 
        });
    }, 1000);
  },

  onUnload() {
    this.storeBindings.destroyStoreBindings();
  },

  onPullDownRefresh() {
    // 预留刷新逻辑
    setTimeout(() => {
        wx.stopPullDownRefresh();
    }, 1000);
  }
});
