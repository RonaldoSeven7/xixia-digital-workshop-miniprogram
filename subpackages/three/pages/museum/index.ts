import { ModelLoader } from '../../../../utils/model-loader';
import * as THREE from 'three';
import { PLATFORM } from 'three-platformize';
import { WechatPlatform } from '../../../../utils/adapter/WechatPlatform/index';

Page({
  data: {
    loading: true,
    progress: 0
  },

  canvas: null as any,
  renderer: null as THREE.WebGLRenderer | null,
  scene: null as THREE.Scene | null,
  camera: null as THREE.PerspectiveCamera | null,
  rafId: 0,
  disposed: false,
  initialCameraPosition: new THREE.Vector3(0, 1.5, 4),

  onLoad() {
    this.disposed = false;
  },

  onReady() {
    this.initWebGL();
  },

  onShow() {
    // 页面显示时，如果渲染器已被销毁（如从后台切回），则重新初始化
    if (this.disposed && !this.renderer) {
       this.initWebGL();
    } else if (this.canvas) {
        // 确保Platform设置正确，以防被其他页面覆盖
        PLATFORM.set(new WechatPlatform(this.canvas));
    }
  },

  onHide() {
    // 3. 性能优化: 页面隐藏时释放资源
    this.dispose();
  },

  onUnload() {
    this.dispose();
  },

  initWebGL() {
    const query = wx.createSelectorQuery();
    query.select('#webgl').node().exec((res) => {
      if (!res[0]) return;
      const canvas = res[0].node;
      this.canvas = canvas;

      // 1. 适配层初始化 (Page level binding)
      PLATFORM.set(new WechatPlatform(canvas));

      const width = canvas.width;
      const height = canvas.height;

      // 创建渲染器
      const renderer = new THREE.WebGLRenderer({
        canvas,
        antialias: true,
        alpha: true
      });
      renderer.setSize(width, height);
      renderer.setPixelRatio(wx.getSystemInfoSync().pixelRatio);
      renderer.outputEncoding = THREE.sRGBEncoding;
      this.renderer = renderer;

      // 创建场景
      const scene = new THREE.Scene();
      scene.background = new THREE.Color(0x111111);
      this.scene = scene;

      // 创建相机
      const camera = new THREE.PerspectiveCamera(45, width / height, 0.1, 100);
      camera.position.copy(this.initialCameraPosition);
      camera.lookAt(0, 0, 0);
      this.camera = camera;

      // 灯光
      const ambientLight = new THREE.AmbientLight(0xffffff, 0.6);
      scene.add(ambientLight);
      const dirLight = new THREE.DirectionalLight(0xffffff, 1);
      dirLight.position.set(5, 10, 7);
      scene.add(dirLight);

      // 2. 加载模型 & 3. 性能优化 (渐进式加载)
      this.loadSceneAssets();

      // 4. 渲染优化 (Instanced Rendering)
      this.addInstancedDecorations();

      // 开始渲染循环
      this.disposed = false;
      this.animate();
    });
  },

  async loadSceneAssets() {
    const loader = ModelLoader.getInstance();
    
    // 示例模型URL
    const modelUrl = 'https://raw.githubusercontent.com/KhronosGroup/glTF-Sample-Models/master/2.0/Duck/glTF-Binary/Duck.glb'; 
    
    try {
      this.setData({ loading: true, progress: 0 });
      
      const model = await loader.loadGLB(modelUrl, (progress) => {
        this.setData({ progress: Math.round(progress * 100) });
      });

      // 4. 渲染优化 (LOD)
      const lod = new THREE.LOD();
      // Level 0: 高精度 (加载的模型)
      lod.addLevel(model, 0);
      
      // Level 1: 低精度 (替代模型，如Box)
      // 实际应用中应为模型的简化版本
      const lowDetailMesh = new THREE.Mesh(
        new THREE.BoxGeometry(1, 1, 1),
        new THREE.MeshBasicMaterial({ color: 0xccaa00, wireframe: true })
      );
      lod.addLevel(lowDetailMesh, 20); // 距离超过20时切换

      this.scene?.add(lod);
      
      // 调整模型位置/旋转
      model.rotation.y = Math.PI / 4;

    } catch (error) {
      console.error('Model load failed', error);
      wx.showToast({ title: '加载失败', icon: 'none' });
    } finally {
      this.setData({ loading: false });
    }
  },

  addInstancedDecorations() {
    // 4. 渲染优化: 使用 instanced rendering 处理相似展品
    const count = 50;
    const geometry = new THREE.IcosahedronGeometry(0.2, 0);
    const material = new THREE.MeshStandardMaterial({ color: 0x44aa88 });
    const mesh = new THREE.InstancedMesh(geometry, material, count);
    
    const dummy = new THREE.Object3D();
    for (let i = 0; i < count; i++) {
      const x = (Math.random() - 0.5) * 10;
      const z = (Math.random() - 0.5) * 10 - 5; 
      const y = Math.random() * 2;
      dummy.position.set(x, y, z);
      dummy.updateMatrix();
      mesh.setMatrixAt(i, dummy.matrix);
    }
    this.scene?.add(mesh);
  },

  animate() {
    if (this.disposed) return;

    this.rafId = this.canvas.requestAnimationFrame(() => {
      this.animate();
    });

    if (this.renderer && this.scene && this.camera) {
      // 简单的自动旋转效果，增加动感
      if (this.scene.children.length > 0) {
          const mainObject = this.scene.children.find(c => c.type === 'LOD');
          if (mainObject) {
            mainObject.rotation.y += 0.005;
          }
      }
      this.renderer.render(this.scene, this.camera);
    }
  },

  dispose() {
    this.disposed = true;
    if (this.rafId && this.canvas) {
      this.canvas.cancelAnimationFrame(this.rafId);
      this.rafId = 0;
    }
    
    // 3. 性能优化: 释放资源
    if (this.renderer) {
      this.renderer.dispose();
      this.renderer.forceContextLoss();
      this.renderer = null;
    }
  },
  
  resetCamera() {
      if (this.camera) {
          this.camera.position.copy(this.initialCameraPosition);
          this.camera.lookAt(0, 0, 0);
      }
  },

  onTouchStart(e: any) {
    Platform.dispatchTouchEvent(e);
  },
  onTouchMove(e: any) {
    Platform.dispatchTouchEvent(e);
  },
  onTouchEnd(e: any) {
    Platform.dispatchTouchEvent(e);
  }
});
