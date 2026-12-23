export function logInfo(message: string, extra?: Record<string, unknown>): void {
  console.info(`[info] ${message}`, extra ?? {});
}

export function logError(message: string, extra?: Record<string, unknown>): void {
  console.error(`[error] ${message}`, extra ?? {});
}

export function logWarn(message: string, extra?: Record<string, unknown>): void {
  console.warn(`[warn] ${message}`, extra ?? {});
}
