import { globalStore } from "./store/globalStore";
import * as THREE from 'three';
import { PLATFORM } from 'three-platformize';
import { WechatPlatform } from './utils/adapter/WechatPlatform/index';

type AppData = {
  store: typeof globalStore;
  sharedRenderer?: THREE.WebGLRenderer;
  sharedCanvas?: WechatMiniprogram.OffscreenCanvas;
};

App<AppData>({
  globalData: {
    store: globalStore
  },
  onLaunch() {
    console.info("App launched with strict TypeScript mode");
    // 性能优化：延迟 WebGL 初始化，避免阻塞启动耗时
    setTimeout(() => {
        this.initWebGL();
    }, 50);
  },
  initWebGL() {
    // 性能监控：开始计时
    const start = Date.now();

    // 1. 适配层实现
    // 在app.js中初始化WebGL上下文并导出共享
    
    // 兼容性适配：wx.getSystemInfoSync 已弃用，使用新 API 替代
    let sysInfo: WechatMiniprogram.SystemInfo | any;
    if (wx.getWindowInfo) {
      sysInfo = wx.getWindowInfo();
    } else {
      sysInfo = wx.getSystemInfoSync();
    }
    
    // 创建离屏Canvas
    const canvas = wx.createOffscreenCanvas({
      type: 'webgl',
      width: sysInfo.windowWidth,
      height: sysInfo.windowHeight
    });

    // 初始化适配层
    PLATFORM.set(new WechatPlatform(canvas));

    // 显式获取 WebGL 上下文，优先使用 WebGL1 以避免 Windows 环境下的 WebGL2 错误
    let context = canvas.getContext('webgl');
    
    // 错误处理与用户提示
    if (!context) {
      console.error("无法创建 WebGL 上下文");
      // 避免阻塞式调用
      return;
    }

    // 打印 WebGL 版本信息以供调试（性能优化：仅在调试模式下或必要时开启，此处为了性能可注释掉）
    // const gl = context as any;
    // console.info(`WebGL Version: ${gl.getParameter(gl.VERSION)}`);

    // 创建渲染器
    const renderer = new THREE.WebGLRenderer({
      canvas: canvas,
      context: context,
      antialias: true,
      alpha: true,
      logarithmicDepthBuffer: true
    });
    
    renderer.setPixelRatio(sysInfo.pixelRatio);
    renderer.setSize(sysInfo.windowWidth, sysInfo.windowHeight);
    renderer.outputEncoding = THREE.sRGBEncoding;

    // 导出共享
    this.globalData.sharedCanvas = canvas;
    this.globalData.sharedRenderer = renderer;

    // 性能监控：结束计时
    const end = Date.now();
    console.log(`[Perf] App.initWebGL took ${end - start}ms`);
  }
});
