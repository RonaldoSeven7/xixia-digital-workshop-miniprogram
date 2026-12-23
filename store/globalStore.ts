import { observable, action } from "mobx-miniprogram";
import type { RootState, UiState, UserState } from "../typings/store";

const createGlobalStore = () => {
  const ui: UiState = observable({
    globalLoadingCount: 0,
    toastMessage: undefined
  });

  const user: UserState = observable({
    id: "",
    nickname: "",
    avatarUrl: "",
    isLoggedIn: false
  });

  return observable<RootState>({
    ui,
    user,
    aigc: {
      tasks: [],
      selectedTaskId: undefined,
      cacheSizeKB: 0
    },
    three: {
      currentModel: undefined,
      lodLevel: 0,
      fps: 60
    }
  });
};

export const globalStore = createGlobalStore();

export const globalActions = {
  showLoading: action(() => {
    globalStore.ui.globalLoadingCount += 1;
  }),
  hideLoading: action(() => {
    if (globalStore.ui.globalLoadingCount > 0) {
      globalStore.ui.globalLoadingCount -= 1;
    }
  }),
  setToast: action((message: string | undefined) => {
    globalStore.ui.toastMessage = message;
  }),
  logout: action(() => {
    globalStore.user.id = "";
    globalStore.user.nickname = "";
    globalStore.user.avatarUrl = "";
    globalStore.user.isLoggedIn = false;
    // 清除本地存储的Token
    try {
      wx.removeStorageSync("token");
    } catch (err) {
      console.error("清除Token失败", err);
    }
  }),
  setUser: action((user: Partial<UserState>) => {
    Object.assign(globalStore.user, user);
    globalStore.user.isLoggedIn = true;
  })
};
