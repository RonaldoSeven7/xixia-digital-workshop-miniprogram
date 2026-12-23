import { createStoreBindings } from "mobx-miniprogram-bindings";
import { globalStore, globalActions } from "../../../../store/globalStore";
import { aigcStore, aigcActions } from "../../../../store/aigcStore";
import { aiService } from "../../../../api/aiService";

Page({
  data: {
    prompt: "",
    model: "stable-diffusion-xl",
    loraIds: [] as string[],
    loadingCount: 0,
    tasks: [] as typeof aigcStore.tasks,
    isGenerating: false
  },
  storeBindings: {} as WechatMiniprogram.Component.TrivialInstance,

  onLoad(options: any) {
    // 自动填充示例 Prompt
    if (options.mode === 'text') {
        this.setData({ prompt: "神秘的西夏王陵，夕阳下的贺兰山，史诗感" });
    }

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
    // 手动绑定 AIGC store 的 tasks
    this.setData({ tasks: aigcStore.tasks });
    
    // 监听 store 变化 (简化版，实际应通过 MobX bindings)
    // 这里简单地每次操作都 setData 更新
  },

  onUnload() {
    this.storeBindings.destroyStoreBindings();
  },

  onPromptChange(event: WechatMiniprogram.Input) {
    const value = event.detail.value;
    this.setData({ prompt: value });
  },

  async handleGenerate() {
    const { prompt, model } = this.data;
    if (!prompt) {
      wx.showToast({ title: "请输入提示词", icon: "none" });
      return;
    }
    
    if (this.data.isGenerating) return;

    const taskId = `${Date.now()}`;
    const task = {
      id: taskId,
      prompt,
      model,
      loraIds: [],
      status: "pending" as const,
      createdAt: Date.now()
    };

    // 1. 更新 Store
    aigcActions.addTask(task);
    this.updateTasks();
    
    this.setData({ isGenerating: true });
    // this.actions.showLoading(); // MobX binding actions usage

    try {
      // 2. 调用 AI 服务
      aigcActions.updateTaskStatus(taskId, "running");
      this.updateTasks();

      const result = await aiService.generateImage({
        prompt,
        style: "xixia-mural"
      });

      if (result.success && result.imageUrl) {
        aigcActions.updateTaskStatus(taskId, "success", { 
            imageUrl: result.imageUrl,
            provider: result.provider 
        });
        wx.showToast({ title: "生成成功", icon: "success" });
      } else {
        throw new Error(result.error || "未知错误");
      }
    } catch (error: any) {
      console.error("生成失败", error);
      aigcActions.updateTaskStatus(taskId, "failed", { error: error.message });
      wx.showToast({ title: "生成失败: " + error.message, icon: "none" });
    } finally {
      this.setData({ isGenerating: false });
      // this.actions.hideLoading();
      this.updateTasks();
    }
  },

  updateTasks() {
      this.setData({ tasks: aigcStore.tasks });
  },

  previewImage(e: any) {
      const url = e.currentTarget.dataset.url;
      if (url) {
          wx.previewImage({ urls: [url] });
      }
  }
});
