/**
 * 本地存储封装
 * 
 * 提供类型安全的本地存储操作
 */

/**
 * 设置存储
 * @param key 键名
 * @param value 值（会自动序列化）
 */
export function setStorage<T>(key: string, value: T): void {
  try {
    wx.setStorageSync(key, value);
  } catch (err) {
    console.error(`设置存储失败: ${key}`, err);
  }
}

/**
 * 获取存储
 * @param key 键名
 * @param defaultValue 默认值
 * @returns 存储的值或默认值
 */
export function getStorage<T>(key: string, defaultValue?: T): T | undefined {
  try {
    const value = wx.getStorageSync(key);
    return value !== "" ? (value as T) : defaultValue;
  } catch (err) {
    console.error(`获取存储失败: ${key}`, err);
    return defaultValue;
  }
}

/**
 * 删除存储
 * @param key 键名
 */
export function removeStorage(key: string): void {
  try {
    wx.removeStorageSync(key);
  } catch (err) {
    console.error(`删除存储失败: ${key}`, err);
  }
}

/**
 * 清空所有存储
 */
export function clearStorage(): void {
  try {
    wx.clearStorageSync();
  } catch (err) {
    console.error("清空存储失败", err);
  }
}

/**
 * 获取存储信息
 */
export function getStorageInfo(): WechatMiniprogram.GetStorageInfoSyncOption {
  try {
    return wx.getStorageInfoSync();
  } catch (err) {
    console.error("获取存储信息失败", err);
    return {
      keys: [],
      currentSize: 0,
      limitSize: 0
    };
  }
}
