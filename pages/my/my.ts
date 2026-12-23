Page({
  data: {
    profile: {
      nickname: "访客",
      role: "未登录",
      avatarUrl: "/pages/images/my.png"
    },
    actions: [
      { title: "账户设置", path: "" },
      { title: "关于项目", path: "" }
    ]
  },
  onShow() {
    // 预留用户信息加载入口
  }
});
