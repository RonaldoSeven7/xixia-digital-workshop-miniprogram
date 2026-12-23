import * as THREE from 'three';
import { GLTFLoader } from './three/examples/jsm/loaders/GLTFLoader.js';
import { DRACOLoader } from './three/examples/jsm/loaders/DRACOLoader.js';

export class ModelLoader {
  private static instance: ModelLoader;
  private gltfLoader: GLTFLoader;
  private cache: Map<string, THREE.Group> = new Map();
  private loadingTasks: Map<string, Promise<THREE.Group>> = new Map();

  private constructor() {
    this.gltfLoader = new GLTFLoader();
    const dracoLoader = new DRACOLoader();
    // 设置Draco解码器路径，需确保文件位于小程序包内的对应目录
    // 微信小程序中，绝对路径 /libs/draco/ 对应代码包根目录下的 libs/draco/
    dracoLoader.setDecoderPath('/libs/draco/');
    dracoLoader.setDecoderConfig({ type: 'js' });
    this.gltfLoader.setDRACOLoader(dracoLoader);
  }

  public static getInstance(): ModelLoader {
    if (!ModelLoader.instance) {
      ModelLoader.instance = new ModelLoader();
    }
    return ModelLoader.instance;
  }

  /**
   * 加载GLTF/GLB模型
   * @param url 模型URL
   * @param onProgress 进度回调
   */
  public loadGLB(url: string, onProgress?: (progress: number) => void): Promise<THREE.Group> {
    if (this.cache.has(url)) {
      return Promise.resolve(this.cache.get(url)!.clone());
    }

    if (this.loadingTasks.has(url)) {
      return this.loadingTasks.get(url)!.then(scene => scene.clone());
    }

    const loadTask = this.loadWithRetry(url, 3, onProgress)
      .then((gltf: any) => {
        const scene = gltf.scene;
        this.cache.set(url, scene);
        this.loadingTasks.delete(url);
        return scene.clone();
      })
      .catch(err => {
        this.loadingTasks.delete(url);
        throw err;
      });

    this.loadingTasks.set(url, loadTask);
    return loadTask;
  }

  private loadWithRetry(url: string, retries: number, onProgress?: (progress: number) => void): Promise<any> {
    return new Promise((resolve, reject) => {
      this.gltfLoader.load(
        url,
        resolve,
        (xhr) => {
          if (onProgress && xhr.total > 0) {
            onProgress(xhr.loaded / xhr.total);
          }
        },
        (err) => {
          if (retries > 0) {
            console.warn(`Model load failed, retrying... (${retries} attempts left)`, err);
            setTimeout(() => {
              this.loadWithRetry(url, retries - 1, onProgress).then(resolve).catch(reject);
            }, 1000);
          } else {
            reject(err);
          }
        }
      );
    });
  }

  /**
   * 清理缓存
   */
  public clearCache() {
    this.cache.forEach(scene => {
      this.disposeObject(scene);
    });
    this.cache.clear();
  }

  private disposeObject(obj: THREE.Object3D) {
    obj.traverse((child: any) => {
      if (child.isMesh) {
        if (child.geometry) {
          child.geometry.dispose();
        }
        if (child.material) {
          if (Array.isArray(child.material)) {
            child.material.forEach((m: any) => m.dispose());
          } else {
            child.material.dispose();
          }
        }
      }
    });
  }
}
