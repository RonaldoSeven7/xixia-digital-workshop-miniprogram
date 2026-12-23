/// <reference lib="webworker" />

addEventListener(
  "message",
  (event: MessageEvent<{ points: number[][] }>) => {
    const { points } = event.data;
    const simplified = simplifyPoints(points);
    postMessage({ points: simplified });
  }
);

function simplifyPoints(points: number[][]): number[][] {
  // TODO: 替换为真实点云抽样算法
  return points.slice(0, Math.min(points.length, 1000));
}
