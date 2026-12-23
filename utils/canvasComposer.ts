/**
 * Canvas 合成工具类
 * 支持分层绘制与高分辨率导出
 */

interface ComposeOptions {
  width: number;
  height: number;
  background?: string;
  aiImage?: string;
  decorations?: Array<{ path: string; x: number; y: number; w: number; h: number; rotate?: number }>;
  qrCode?: { path: string; x: number; y: number; size: number };
  logo?: { path: string; x: number; y: number; w: number; h: number };
}

export class CanvasComposer {
  private ctx: WechatMiniprogram.CanvasContext;
  private width: number;
  private height: number;
  private dpr: number;
  private canvasId: string;

  constructor(canvasId: string, dpr?: number) {
    this.canvasId = canvasId;
    const system = wx.getSystemInfoSync();
    this.dpr = dpr ?? system.pixelRatio ?? 2;
    this.width = 0;
    this.height = 0;
    // 小程序 2d ctx
    this.ctx = wx.createCanvasContext(canvasId);
  }

  /**
   * 初始化画布尺寸，自动适配 dpr
   */
  initSize(width: number, height: number) {
    this.width = width;
    this.height = height;
    // 缩放以保证高清
    this.ctx.scale(this.dpr, this.dpr);
  }

  /**
   * 分层绘制
   */
  async compose(options: ComposeOptions): Promise<void> {
    const { background, aiImage, decorations = [], qrCode, logo } = options;
    this.ctx.save();
    // 背景
    if (background) {
      this.ctx.drawImage(background, 0, 0, this.width, this.height);
    } else {
      this.ctx.setFillStyle("#FFFFFF");
      this.ctx.fillRect(0, 0, this.width, this.height);
    }

    // AI 生成图居中
    if (aiImage) {
      const padding = 24;
      this.ctx.drawImage(
        aiImage,
        padding,
        padding,
        this.width - padding * 2,
        this.height - padding * 2
      );
    }

    // 装饰元素
    decorations.forEach((item) => {
      this.ctx.save();
      if (item.rotate) {
        this.ctx.translate(item.x + item.w / 2, item.y + item.h / 2);
        this.ctx.rotate((item.rotate * Math.PI) / 180);
        this.ctx.drawImage(item.path, -item.w / 2, -item.h / 2, item.w, item.h);
      } else {
        this.ctx.drawImage(item.path, item.x, item.y, item.w, item.h);
      }
      this.ctx.restore();
    });

    // 动态二维码
    if (qrCode) {
      this.ctx.drawImage(qrCode.path, qrCode.x, qrCode.y, qrCode.size, qrCode.size);
    }

    // Logo
    if (logo) {
      this.ctx.drawImage(logo.path, logo.x, logo.y, logo.w, logo.h);
    }

    this.ctx.restore();
    await this.draw();
  }

  /**
   * 应用滤镜（示例：灰度）
   */
  applyGrayscale() {
    this.ctx.setGlobalAlpha(0.6);
    this.ctx.setFillStyle("#ffffff");
    this.ctx.fillRect(0, 0, this.width, this.height);
    this.ctx.setGlobalAlpha(1);
  }

  /**
   * 导出为临时文件（自动处理 dpr）
   */
  exportImage(): Promise<string> {
    return new Promise((resolve, reject) => {
      wx.canvasToTempFilePath(
        {
          canvasId: this.canvasId,
          destWidth: this.width * this.dpr,
          destHeight: this.height * this.dpr,
          success: (res) => resolve(res.tempFilePath),
          fail: reject
        },
        // @ts-expect-error: 微信类型定义缺少第二个参数
        this
      );
    });
  }

  /**
   * 手动重绘
   */
  redraw(): Promise<void> {
    return this.draw();
  }

  private draw(): Promise<void> {
    return new Promise((resolve) => {
      this.ctx.draw(false, resolve);
    });
  }
}
