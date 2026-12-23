import { AiGenerationRequest, AiGenerationResponse } from '../types';

// 模拟即梦 API 调用
export const callJimeng = async (req: AiGenerationRequest): Promise<AiGenerationResponse> => {
  console.log('[Jimeng API] Processing:', req);
  
  await new Promise(resolve => setTimeout(resolve, 1500));

  return {
    success: true,
    imageUrl: 'https://images.unsplash.com/photo-1626278792823-7476834d8267?q=80&w=1000', // 示例图片
    provider: 'jimeng'
  };
};
