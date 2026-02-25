import { useState, useCallback, useEffect } from 'react';
import { LLMService } from '../services/llmService';
import { ContentModerationService } from '../services/contentModerationService';
import type { UserType } from '../types';

type LLMPlatform = 'openai' | 'deepseek' | 'doubao';

interface LLMMessage {
  role: 'system' | 'user' | 'assistant';
  content: string;
}

interface ConversationMessage extends LLMMessage {
  timestamp: number;
}

type ConversationState = {
  currentStep: 'user_type_selection' | 'content_type_selection' | 'video_description' | 'conversation' | 'preview' | 'satisfaction_check' | 'prompt_generation';
  userType: UserType | null;
  contentType: 'image' | 'video' | null;
  conversationHistory: ConversationMessage[];
  isLoading: boolean;
  error: string | null;
};

interface LLMConfig {
  apiKey: string;
  platform: LLMPlatform;
  model: string;
}

export default function useLLMVideoPrompt() {
  const [conversationState, setConversationState] = useState<ConversationState>({
    currentStep: 'user_type_selection',
    userType: null,
    contentType: null,
    conversationHistory: [],
    isLoading: false,
    error: null
  });

  const [llmConfig, setLLMConfig] = useState<LLMConfig>({
    apiKey: localStorage.getItem('llm_api_key') || '',
    platform: (localStorage.getItem('llm_platform') as LLMPlatform) || 'openai',
    model: localStorage.getItem('llm_model') || ''
  });

  const [llmService, setLLMService] = useState<any>(null);

  useEffect(() => {
    if (llmConfig.apiKey) {
      try {
        const service = new LLMService(llmConfig.apiKey, llmConfig.platform as any, llmConfig.model);
        setLLMService(service);
      } catch (error) {
        console.error('Failed to initialize LLM service:', error);
        setConversationState(prev => ({
          ...prev,
          error: '初始化LLM服务失败，请检查API密钥和配置'
        }));
      }
    } else {
      const mockService = LLMService.createMockService();
      setLLMService(mockService);
    }
  }, [llmConfig.apiKey, llmConfig.platform, llmConfig.model]);

  const selectUserType = useCallback((userType: UserType) => {
    setConversationState(prev => ({
      ...prev,
      userType,
      currentStep: 'content_type_selection',
      conversationHistory: []
    }));
  }, []);

  const selectContentType = useCallback((contentType: 'image' | 'video') => {
    setConversationState(prev => ({
      ...prev,
      contentType,
      currentStep: 'video_description',
      conversationHistory: []
    }));
  }, []);

  const resetConversation = useCallback(() => {
    setConversationState({
      currentStep: 'user_type_selection',
      userType: null,
      contentType: null,
      conversationHistory: [],
      isLoading: false,
      error: null
    });
  }, []);

  const updateLLMConfig = useCallback((config: Partial<LLMConfig>) => {
    const newConfig = { ...llmConfig, ...config };
    setLLMConfig(newConfig);
    // Save to localStorage
    if (newConfig.apiKey) localStorage.setItem('llm_api_key', newConfig.apiKey);
    localStorage.setItem('llm_platform', newConfig.platform);
    if (newConfig.model) localStorage.setItem('llm_model', newConfig.model);
  }, [llmConfig]);

  const sendMessage = useCallback(async (message: string) => {
    if (!llmService) return;

    // 内容审核：检查是否包含破坏中国的内容
    const moderationResult = ContentModerationService.moderate(message);
    if (!moderationResult.pass) {
      setConversationState(prev => ({
        ...prev,
        isLoading: false,
        error: moderationResult.reason || null
      }));
      return;
    }

    setConversationState(prev => ({
      ...prev,
      isLoading: true,
      error: null,
      conversationHistory: [
        ...prev.conversationHistory,
        {
          role: 'user',
          content: message,
          timestamp: Date.now()
        }
      ]
    }));

    try {
      // 构建对话历史，只包含用户和助手的消息
      const conversationMessages = conversationState.conversationHistory.filter(msg => 
        msg.role === 'user' || msg.role === 'assistant'
      );

      // 根据当前步骤生成不同的系统消息
      let systemMessageContent = '';
      
      if (conversationState.currentStep === 'video_description') {
        // 第一步：用户输入内容描述，大模型需要提问获取更多细节
        const contentType = conversationState.contentType === 'image' ? '图片' : '视频';
        systemMessageContent = `你是一个专业的${contentType} Prompt 构建助手。\n\n用户类型：${conversationState.userType === 'beginner' ? '新手' : '专业人士'}。\n对于新手，使用简单易懂的语言，提供详细的引导；对于专业人士，使用专业术语，直接切入主题。\n\n任务：\n用户刚刚输入了一个${contentType}描述，你需要：\n1. 分析用户的${contentType}描述，识别其中的关键元素\n2. 识别用户描述中缺失的重要信息，特别关注画面内容的详细描述\n3. 生成多个针对性的问题，询问用户关于缺失信息的细节\n4. 一次问3-5个问题，保持问题简洁明了\n5. 根据用户的回答，你可以继续提问，直到你认为收集到了足够的信息\n\n请特别关注以下画面内容的详细描述：\n- 场景环境：地点、时间、天气、氛围等\n- 人物形象：外貌、服装、动作、表情等\n- 镜头运用：视角、移动、焦距、构图等\n- 视觉效果：色彩、光线、特效、风格等\n- ${conversationState.contentType === 'video' ? '动作细节：人物动作、物体运动、交互方式等' : '细节描述：纹理、材质、质感等'}\n\n请记住，你的目标是通过多轮对话收集足够的信息，最终生成一个完整的${contentType} Prompt。`;
      } else if (conversationState.currentStep === 'conversation') {
        // 后续步骤：用户回答问题，大模型继续提问或整合信息
        const contentType = conversationState.contentType === 'image' ? '图片' : '视频';
        systemMessageContent = `你是一个专业的${contentType} Prompt 构建助手。\n\n用户类型：${conversationState.userType === 'beginner' ? '新手' : '专业人士'}。\n对于新手，使用简单易懂的语言，提供详细的引导；对于专业人士，使用专业术语，直接切入主题。\n\n任务：\n用户已经回答了你的问题，你需要：\n1. 分析用户的回答和之前的对话历史\n2. 评估是否已经收集到足够的信息来生成完整的${contentType} Prompt\n3. 如果信息仍然不足，继续生成多个针对性的问题，询问用户关于缺失信息的细节\n4. 一次问3-5个问题，保持问题简洁明了\n5. 根据用户的回答，你可以继续提问，直到你认为收集到了足够的信息\n6. 如果信息足够，生成一个完整的${contentType} Prompt，包含所有必要的元素\n\n请特别关注以下画面内容的详细描述：\n- 场景环境：地点、时间、天气、氛围等\n- 人物形象：外貌、服装、动作、表情等\n- 镜头运用：视角、移动、焦距、构图等\n- 视觉效果：色彩、光线、特效、风格等\n- ${conversationState.contentType === 'video' ? '动作细节：人物动作、物体运动、交互方式等' : '细节描述：纹理、材质、质感等'}\n\n请记住，你的目标是通过多轮对话收集足够的信息，最终生成一个完整的${contentType} Prompt。`;
      } else if (conversationState.currentStep === 'preview') {
        // 预览步骤：生成视觉预览描述
        const contentType = conversationState.contentType === 'image' ? '图片' : '视频';
        systemMessageContent = `你是一个专业的${contentType} Prompt 构建助手。\n\n用户类型：${conversationState.userType === 'beginner' ? '新手' : '专业人士'}。\n对于新手，使用简单易懂的语言，提供详细的引导；对于专业人士，使用专业术语，直接切入主题。\n\n任务：\n基于之前的对话历史和收集到的信息，你需要：\n1. 分析用户的${contentType}需求和所有已收集的细节\n2. 生成一个详细的视觉预览描述，帮助用户理解最终${contentType}的效果\n3. 预览描述应包括：场景环境、人物形象、镜头运用、视觉效果、${conversationState.contentType === 'video' ? '动作细节' : '细节描述'}等\n4. 使用生动的语言，让用户能够在脑海中形成清晰的画面\n5. 预览描述后，询问用户是否满意这个视觉效果\n\n请记住，你的目标是帮助用户预览最终${contentType}的效果，让他们能够做出更明智的决策。`;
      } else if (conversationState.currentStep === 'satisfaction_check') {
        // 满意度检查步骤：询问用户是否满意生成的提示词
        const contentType = conversationState.contentType === 'image' ? '图片' : '视频';
        systemMessageContent = `你是一个专业的${contentType} Prompt 构建助手。\n\n用户类型：${conversationState.userType === 'beginner' ? '新手' : '专业人士'}。\n对于新手，使用简单易懂的语言，提供详细的引导；对于专业人士，使用专业术语，直接切入主题。\n\n任务：\n你刚刚生成了一个${contentType} Prompt，现在需要：\n1. 询问用户是否满意生成的 Prompt\n2. 如果用户不满意，请用户提供具体的修改意见\n3. 根据用户的修改意见，重新生成一个更符合用户需求的 Prompt\n\n请记住，你的目标是生成一个用户满意的${contentType} Prompt。`;
      }

      const systemMessage = {
        role: 'system' as const,
        content: systemMessageContent
      };

      const messages = [
        systemMessage,
        ...conversationMessages.map(msg => ({
          role: msg.role,
          content: msg.content
        })),
        {
          role: 'user' as const,
          content: message
        }
      ];

      const response = await llmService.chat(messages);

      setConversationState(prev => {
        const newHistory = [
          ...prev.conversationHistory,
          {
            role: 'assistant' as const,
            content: response.content,
            timestamp: Date.now()
          }
        ];

        // 根据大模型的响应决定下一步
        let nextStep = prev.currentStep;
        if (prev.currentStep === 'video_description') {
          // 从视频描述步骤进入对话步骤
          nextStep = 'conversation';
        } else if (prev.currentStep === 'preview') {
          // 从预览步骤进入满意度检查步骤
          nextStep = 'satisfaction_check';
        } else if (prev.currentStep === 'satisfaction_check') {
          // 从满意度检查步骤进入提示词生成步骤
          nextStep = 'prompt_generation';
        } else if (response.isComplete) {
          // 大模型认为信息足够，生成了完整的Prompt
          // 进入预览步骤
          nextStep = 'preview';
        }

        return {
          ...prev,
          isLoading: false,
          conversationHistory: newHistory,
          currentStep: nextStep
        };
      });
    } catch (error) {
      console.error('LLM Service Error:', error);
      setConversationState(prev => ({
        ...prev,
        isLoading: false,
        error: '获取AI响应失败，请稍后重试'
      }));
    }
  }, [conversationState.conversationHistory, conversationState.currentStep, conversationState.userType, llmService]);

  return {
    conversationState,
    selectUserType,
    selectContentType,
    sendMessage,
    resetConversation,
    llmConfig,
    updateLLMConfig
  };
}
