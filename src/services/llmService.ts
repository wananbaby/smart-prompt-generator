export interface LLMMessage {
  role: 'system' | 'user' | 'assistant';
  content: string;
}

export interface LLMResponse {
  content: string;
  isComplete: boolean;
}

export type LLMPlatform = 'openai' | 'deepseek' | 'doubao';

export interface LLMPlatformConfig {
  baseUrl: string;
  defaultModel: string;
  apiKeyHeader?: string;
}

export class LLMService {
  private apiKey: string;
  private baseUrl: string;
  private model: string;
  private platform: LLMPlatform;

  private static platformConfigs: Record<LLMPlatform, LLMPlatformConfig> = {
    openai: {
      baseUrl: 'https://api.openai.com/v1',
      defaultModel: 'gpt-4'
    },
    deepseek: {
      baseUrl: 'https://api.deepseek.com/v1',
      defaultModel: 'deepseek-chat'
    },
    doubao: {
      baseUrl: 'https://ark.cn-beijing.volces.com/api/v3',
      defaultModel: 'ep-20260225160142-d85pl'
    }
  };

  constructor(apiKey: string, platform: LLMPlatform = 'openai', model?: string) {
    this.apiKey = apiKey;
    this.platform = platform;
    
    const config = LLMService.platformConfigs[platform];
    this.baseUrl = config.baseUrl;
    this.model = model || config.defaultModel;
  }

  async chat(messages: LLMMessage[]): Promise<LLMResponse> {
    try {
      const config = LLMService.platformConfigs[this.platform];
      const headers: Record<string, string> = {
        'Content-Type': 'application/json'
      };

      // 设置API密钥头部
      if (config.apiKeyHeader) {
        headers[config.apiKeyHeader] = this.apiKey;
      } else {
        headers['Authorization'] = `Bearer ${this.apiKey}`;
      }

      const response = await fetch(`${this.baseUrl}/chat/completions`, {
        method: 'POST',
        headers: headers,
        body: JSON.stringify({
          model: this.model,
          messages: messages.map(msg => ({
            role: msg.role,
            content: msg.content
          })),
          temperature: 0.7,
          max_tokens: 1000
        })
      });

      if (!response.ok) {
        throw new Error(`API request failed: ${response.statusText}`);
      }

      const data = await response.json();
      const content = data.choices[0]?.message?.content || '';

      return {
        content,
        isComplete: this.checkIfComplete(content)
      };
    } catch (error) {
      console.error('LLM API Error:', error);
      throw error;
    }
  }

  private checkIfComplete(content: string): boolean {
    const completeKeywords = [
      '生成', '完成', 'complete', 'finished', 'done',
      '最终', 'final', 'prompt', '提示词'
    ];
    return completeKeywords.some(keyword => 
      content.toLowerCase().includes(keyword)
    );
  }

  static createMockService(): LLMService {
    return new MockLLMService();
  }

  static getPlatforms(): { value: LLMPlatform; label: string }[] {
    return [
      { value: 'openai', label: 'OpenAI' },
      { value: 'deepseek', label: 'DeepSeek' },
      { value: 'doubao', label: '豆包' }
    ];
  }

  static getDefaultModel(platform: LLMPlatform): string {
    return this.platformConfigs[platform].defaultModel;
  }
}

export class MockLLMService extends LLMService {
  private conversationStep = 0;
  private mockQuestions = [
    '请告诉我您想要创建的内容主题是什么？',
    '您希望内容在什么样的环境中呈现？',
    '您希望内容采用什么样的风格？',
    '您希望镜头如何运动？',
    '您希望动作节奏是怎样的？',
    '您希望光线效果如何？',
    '您希望整体氛围是什么样的？',
    '您希望画面比例是多少？',
    '您希望细节表现如何？'
  ];

  constructor() {
    super('', 'openai', 'mock');
  }

  async chat(messages: LLMMessage[]): Promise<LLMResponse> {
    await new Promise(resolve => setTimeout(resolve, 1000));

    if (this.conversationStep >= this.mockQuestions.length) {
      return {
        content: this.generateFinalPrompt(messages),
        isComplete: true
      };
    }

    const question = this.mockQuestions[this.conversationStep];
    this.conversationStep++;

    return {
      content: question,
      isComplete: false
    };
  }

  private generateFinalPrompt(messages: LLMMessage[]): string {
    const userMessages = messages.filter(m => m.role === 'user');
    
    return `[Subject]
${userMessages[0]?.content || 'Not specified'}

[Environment]
${userMessages[1]?.content || 'Not specified'}

[Style]
${userMessages[2]?.content || 'Not specified'}

[Camera Movement]
${userMessages[3]?.content || 'Not specified'}

[Motion Rhythm]
${userMessages[4]?.content || 'Not specified'}

[Lighting]
${userMessages[5]?.content || 'Not specified'}

[Color Tone]
${userMessages[6]?.content || 'Not specified'}

[Mood]
${userMessages[7]?.content || 'Not specified'}

[Duration]
${userMessages[8]?.content || 'Not specified'}

[Aspect Ratio]
${userMessages[9]?.content || 'Not specified'}

[Complexity Level]
Moderate

[Platform Optimization]
YouTube`;
  }
}
