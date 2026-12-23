/**
 * 格式化工具函数
 * 
 * 提供日期、金额、数字等格式化功能
 */

/**
 * 格式化日期
 * @param date 日期对象或时间戳
 * @param format 格式字符串（默认：YYYY-MM-DD）
 * @returns 格式化后的日期字符串
 */
export function formatDate(
  date: Date | number,
  format: string = "YYYY-MM-DD"
): string {
  const d = typeof date === "number" ? new Date(date) : date;
  
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  const hours = String(d.getHours()).padStart(2, "0");
  const minutes = String(d.getMinutes()).padStart(2, "0");
  const seconds = String(d.getSeconds()).padStart(2, "0");

  return format
    .replace("YYYY", String(year))
    .replace("MM", month)
    .replace("DD", day)
    .replace("HH", hours)
    .replace("mm", minutes)
    .replace("ss", seconds);
}

/**
 * 格式化时间（相对时间）
 * @param date 日期对象或时间戳
 * @returns 相对时间字符串（如：刚刚、5分钟前）
 */
export function formatRelativeTime(date: Date | number): string {
  const d = typeof date === "number" ? new Date(date) : date;
  const now = new Date();
  const diff = now.getTime() - d.getTime();
  const seconds = Math.floor(diff / 1000);
  const minutes = Math.floor(seconds / 60);
  const hours = Math.floor(minutes / 60);
  const days = Math.floor(hours / 24);

  if (seconds < 60) {
    return "刚刚";
  } else if (minutes < 60) {
    return `${minutes}分钟前`;
  } else if (hours < 24) {
    return `${hours}小时前`;
  } else if (days < 7) {
    return `${days}天前`;
  } else {
    return formatDate(d);
  }
}

/**
 * 格式化金额
 * @param amount 金额（分）
 * @param unit 单位（默认：元）
 * @returns 格式化后的金额字符串
 */
export function formatAmount(amount: number, unit: string = "元"): string {
  const yuan = (amount / 100).toFixed(2);
  return `${yuan}${unit}`;
}

/**
 * 格式化数字（千分位）
 * @param num 数字
 * @returns 格式化后的字符串
 */
export function formatNumber(num: number): string {
  return num.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ",");
}

/**
 * 格式化文件大小
 * @param bytes 字节数
 * @returns 格式化后的文件大小字符串
 */
export function formatFileSize(bytes: number): string {
  if (bytes === 0) return "0 B";
  
  const k = 1024;
  const sizes = ["B", "KB", "MB", "GB", "TB"];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  
  return `${(bytes / Math.pow(k, i)).toFixed(2)} ${sizes[i]}`;
}
