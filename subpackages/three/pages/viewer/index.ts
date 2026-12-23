import { createStoreBindings } from "mobx-miniprogram-bindings";
import { globalStore } from "../../../../store/globalStore";
import { threeStore } from "../../../../store/threeStore";

Page({
  data: {
    lodLevel: threeStore.lodLevel,
    fps: threeStore.fps
  },
  storeBindings: {} as WechatMiniprogram.Component.TrivialInstance,

  onLoad() {
    this.storeBindings = createStoreBindings(this, {
      store: globalStore,
      fields: ["three.lodLevel", "three.fps"]
    });
  },

  onUnload() {
    this.storeBindings.destroyStoreBindings();
  }
});
