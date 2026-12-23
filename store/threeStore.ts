import { observable, action } from "mobx-miniprogram";
import type { ThreeState, ThreeModelMeta } from "../typings/store";

export const threeStore = observable<ThreeState>({
  currentModel: undefined,
  lodLevel: 0,
  fps: 60
});

export const threeActions = {
  setModel: action((model: ThreeModelMeta | undefined) => {
    threeStore.currentModel = model;
  }),
  setLodLevel: action((level: 0 | 1 | 2) => {
    threeStore.lodLevel = level;
  }),
  setFps: action((fps: number) => {
    threeStore.fps = fps;
  })
};
