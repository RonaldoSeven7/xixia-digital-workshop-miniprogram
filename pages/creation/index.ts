import { createStoreBindings } from "mobx-miniprogram-bindings";
import { globalStore, globalActions } from "../../store/globalStore";
import { useSelectionState, SymbolItem } from "./useSelectionState";
import { createAigcTask, getTaskDetail } from "../../api/modules/aigc";
import { CanvasComposer } from "../../utils/canvasComposer";
import { debounce } from "../../utils/debounce";

interface ProgressEvent {
  progress: number;
  status: "pending" | "running" | "success" | "failed";
  imageUrl?: string;
}

const mockSymbols: SymbolItem[] = [
  {
    id: "sym-1",
    name: "陶瓷纹样·云雷",
    category: "瓷纹",
    cover: "/assets/images/common/logo.png"
  },
  {
    id: "sym-2",
    name: "岩画·太阳神",
    category: "岩画",
    cover: "/assets/images/common/logo.png"
  },
  {
    id: "sym-3",
    name: "书法·篆刻",
    category: "书法",
    cover: "/assets/images/common/logo.png"
  }
];

Page({
  data: {
    search: "",
    categories: ["瓷纹", "岩画", "书法", "纹样"],
    activeCategory: "瓷纹",
    filteredSymbols: mockSymbols,
    selectedSymbols: [] as SymbolItem[],
    styleStrength: 0.6,
    selectedStyleId: "ghibli",
    stylePresets: [] as { id: string; name: string; description: string }[],
    selectedStyleName: "吉卜力",
    selectedStyleDesc: "柔和色彩+手绘质感",
    isGenerating: false,
    progress: 0,
    previewUrl: "",
    loadingText: "西夏元素唤醒中...",
    canvasWidth: 320,
    canvasHeight: 480
  },
  selection: useSelectionState(),
  composer: null as unknown as CanvasComposer,
  storeBindings: {} as WechatMiniprogram.Component.TrivialInstance,
  progressTimer: 0 as unknown as number,
  
  // 防抖后的搜索函数
  debouncedSearch: null as unknown as (keyword: string) => void,

  onLoad() {
    this.storeBindings = createStoreBindings(this, {
      store: globalStore,
      fields: ["ui.globalLoadingCount"],
      actions: ["showLoading", "hideLoading"]
    });
    this.selection = useSelectionState();
    this.refreshSelection();
    this.setData({ stylePresets: this.selection.presets });
    this.composer = new CanvasComposer("previewCanvas");
    const system = wx.getSystemInfoSync();
    const width = Math.min(system.windowWidth - 200, 360);
    this.setData({ canvasWidth: width, canvasHeight: Math.round(width * 1.5) });
    this.composer.initSize(width, Math.round(width * 1.5));

    // 初始化防抖搜索
    this.debouncedSearch = debounce((keyword: string) => {
      this.setData({
        filteredSymbols: mockSymbols.filter(
          (item) =>
            item.category === this.data.activeCategory &&
            item.name.toLowerCase().includes(keyword.toLowerCase())
        )
      });
    }, 300);
  },

  onUnload() {
    this.storeBindings.destroyStoreBindings();
    if (this.progressTimer) {
      clearInterval(this.progressTimer);
    }
  },

  handleCategoryChange(event: WechatMiniprogram.TouchEvent) {
    const { category } = event.currentTarget.dataset as { category: string };
    this.setData({
      activeCategory: category,
      filteredSymbols: mockSymbols.filter((item) => item.category === category)
    });
    // 切换分类时清空搜索
    this.setData({ search: "" });
  },

  handleSearch(event: WechatMiniprogram.Input) {
    const value = event.detail.value;
    const keyword = value.trim();
    this.setData({ search: value }); // 保持输入框显示同步
    this.debouncedSearch(keyword);
  },

  toggleSymbol(event: WechatMiniprogram.TouchEvent) {
    const { id } = event.currentTarget.dataset as { id: string };
    const symbol = mockSymbols.find((item) => item.id === id);
    if (symbol) {
      this.selection.actions.toggleSymbol(symbol);
      this.refreshSelection();
    }
  },

  changeStyle(event: WechatMiniprogram.PickerChange) {
    const index = Number(event.detail.value);
    const target = this.selection.presets[index];
    this.selection.actions.setStyle(target.id);
    this.setData({
      selectedStyleId: target.id,
      selectedStyleName: target.name,
      selectedStyleDesc: target.description
    });
  },

  changeStrength(event: WechatMiniprogram.SliderChange) {
    const value = Number(event.detail.value) / 100;
    this.selection.actions.setStrength(value);
    this.setData({ styleStrength: value });
  },

  async generateImage() {
    if (!this.selection.state.selectedSymbols.length) {
      wx.showToast({ title: "请选择至少一个符号", icon: "none" });
      return;
    }
    this.setData({ isGenerating: true, progress: 0, loadingText: "西夏元素唤醒中..." });
    try {
      const prompt = this.selection.state.selectedSymbols
        .map((item) => item.name)
        .join("，");
      const task = await createAigcTask({
        prompt,
        model: this.selection.state.selectedStyle.id,
        loraIds: [],
        negativePrompt: "",
        width: this.data.canvasWidth,
        height: this.data.canvasHeight,
        steps: 25
      });
      await this.watchProgress(task.id);
    } catch (error) {
      wx.showToast({ title: "生成失败，请重试", icon: "none" });
      this.setData({ isGenerating: false, loadingText: "生成失败" });
    }
  },

  async watchProgress(taskId: string) {
    // 优先尝试 WebSocket
    try {
      await this.watchWithSocket(taskId);
    } catch {
      await this.watchWithPolling(taskId);
    }
  },

  watchWithSocket(taskId: string): Promise<void> {
    return new Promise((resolve, reject) => {
      const socket = wx.connectSocket({
        url: `wss://api.example.com/ws/aigc/${taskId}`
      });
      socket.onOpen(() => {
        this.setData({ loadingText: "实时获取进度..." });
      });
      socket.onMessage((msg) => {
        const data = JSON.parse(msg.data as string) as ProgressEvent;
        this.setData({ progress: Math.round(data.progress * 100) });
        if (data.status === "success" && data.imageUrl) {
          this.handleSuccess(taskId, data.imageUrl);
          socket.close({});
          resolve();
        } else if (data.status === "failed") {
          socket.close({});
          reject(new Error("生成失败"));
        }
      });
      socket.onError(() => {
        socket.close({});
        reject(new Error("WebSocket错误"));
      });
      socket.onClose(() => {
        // 如果未完成则 fallback
      });
    });
  },

  watchWithPolling(taskId: string): Promise<void> {
    return new Promise((resolve, reject) => {
      let times = 0;
      this.progressTimer = setInterval(async () => {
        times += 1;
        try {
          const detail = await getTaskDetail(taskId);
          const percent = detail.status === "success" ? 1 : Math.min(0.98, times * 0.05);
          this.setData({ progress: Math.round(percent * 100) });
          if (detail.status === "success" && detail.imageUrl) {
            clearInterval(this.progressTimer);
            this.handleSuccess(taskId, detail.imageUrl);
            resolve();
          } else if (detail.status === "failed") {
            clearInterval(this.progressTimer);
            reject(new Error("生成失败"));
          }
          if (times > 40) {
            clearInterval(this.progressTimer);
            reject(new Error("生成超时"));
          }
        } catch (err) {
          clearInterval(this.progressTimer);
          reject(err as Error);
        }
      }, 1500);
    });
  },

  async handleSuccess(taskId: string, imageUrl: string) {
    this.setData({ previewUrl: imageUrl, isGenerating: false, loadingText: "生成完成" });
    this.selection.actions.addHistory({
      id: taskId,
      symbols: this.selection.state.selectedSymbols,
      style: this.selection.state.selectedStyle,
      strength: this.selection.state.styleStrength,
      imageUrl,
      createdAt: Date.now()
    });
    await this.composeCanvas(imageUrl);
  },

  async composeCanvas(aiImage: string) {
    await this.composer.compose({
      width: this.data.canvasWidth,
      height: this.data.canvasHeight,
      aiImage,
      background: "",
      decorations: [],
      qrCode: undefined,
      logo: undefined
    });
  },

  async exportPoster() {
    try {
      globalActions.showLoading();
      const filePath = await this.composer.exportImage();
      wx.previewImage({ urls: [filePath] });
    } catch (error) {
      wx.showToast({ title: "导出失败", icon: "none" });
    } finally {
      globalActions.hideLoading();
    }
  },

  applyFilter() {
    this.composer.applyGrayscale();
    void this.composer.redraw();
  },

  refreshSelection() {
    this.setData({
      selectedSymbols: this.selection.state.selectedSymbols,
      styleStrength: this.selection.state.styleStrength,
      selectedStyleId: this.selection.state.selectedStyle.id,
      selectedStyleName: this.selection.state.selectedStyle.name,
      selectedStyleDesc: this.selection.state.selectedStyle.description
    });
  }
});
