import { AiGenerationRequest, AiGenerationResponse } from './types';
import { callGemini } from './modules/gemini';
import { callJimeng } from './modules/jimeng';

// 西夏文化元素提示词库
const XIXIA_ELEMENTS = [
  "Western Xia Dynasty mural style",
  "Tangut script calligraphy background",
  "Helan Mountain rock art textures",
  "Mysterious desert atmosphere",
  "Buddhist thangka color palette"
];

// 智能路由服务
class AiService {
  
  /**
   * 优化 Prompt，注入西夏文化元素
   */
  private enrichPrompt(prompt: string): string {
    const randomElement = XIXIA_ELEMENTS[Math.floor(Math.random() * XIXIA_ELEMENTS.length)];
    return `${prompt}, ${randomElement}, high quality, intricate details, 8k resolution`;
  }

  /**
   * 生成图片，包含智能路由和 Fallback 机制
   */
  public async generateImage(req: AiGenerationRequest): Promise<AiGenerationResponse> {
    const enrichedReq = { ...req, prompt: this.enrichPrompt(req.prompt) };
    
    // 路由策略：
    // 1. 如果有 inputImage (图生图)，优先使用即梦 (Jimeng)
    // 2. 纯文本优先使用 Gemini
    // 3. 失败时尝试另一个
    
    let primaryApi = callGemini;
    let secondaryApi = callJimeng;

    if (req.inputImage) {
      primaryApi = callJimeng;
      secondaryApi = callGemini;
    }

    try {
      console.log('[AI Router] Routing to primary provider...');
      const result = await primaryApi(enrichedReq);
      if (result.success) return result;
      throw new Error(result.error);
    } catch (error) {
      console.warn('[AI Router] Primary failed, switching to secondary...', error);
      try {
        return await secondaryApi(enrichedReq);
      } catch (secError) {
        console.error('[AI Router] All providers failed');
        return { success: false, error: 'All AI services are currently unavailable.' };
      }
    }
  }
}

export const aiService = new AiService();
