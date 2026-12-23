import { createStoreBindings } from "mobx-miniprogram-bindings";
import { globalStore } from "../../../../store/globalStore";

Page({
  data: {
    tips: "触摸拖拽已开启节流，重计算放入 worker"
  },
  storeBindings: {} as WechatMiniprogram.Component.TrivialInstance,

  onLoad() {
    this.storeBindings = createStoreBindings(this, {
      store: globalStore,
      fields: ["ui.globalLoadingCount"]
    });
  },

  onUnload() {
    this.storeBindings.destroyStoreBindings();
  }
});
