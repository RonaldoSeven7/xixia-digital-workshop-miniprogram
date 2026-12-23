interface AppConfig {
  baseUrl: string;
  env: "dev" | "prod";
}

export function getConfig(): AppConfig {
  // 根据实际环境扩展
  const env: AppConfig["env"] = "dev";
  const baseUrl = env === "dev" ? "https://api.example.com" : "https://api.example.com";
  return { baseUrl, env };
}
