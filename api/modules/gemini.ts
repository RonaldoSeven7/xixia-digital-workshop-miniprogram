import { AiGenerationRequest, AiGenerationResponse } from '../types';

// 模拟 Gemini API 调用 (实际开发需通过云函数中转以保护 Key)
export const callGemini = async (req: AiGenerationRequest): Promise<AiGenerationResponse> => {
  console.log('[Gemini API] Processing:', req);
  
  // 模拟网络延迟
  await new Promise(resolve => setTimeout(resolve, 2000));

  // 错误处理模拟
  if (req.prompt.includes('error')) {
    return { success: false, error: 'Gemini Safety Block', provider: 'gemini' };
  }

  // 返回模拟的西夏风格图片 (实际应返回 Base64 或 CDN URL)
  return {
    success: true,
    imageUrl: 'https://images.unsplash.com/photo-1599579307772-c28fa4848521?q=80&w=1000', // 示例图片
    provider: 'gemini'
  };
};
