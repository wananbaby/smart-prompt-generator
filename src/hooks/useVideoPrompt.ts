import { useState, useCallback } from 'react';
import type { VideoPromptState, Question, ConversationState, UserType } from '../types';

const initialState: VideoPromptState = {
  subject: null,
  environment: null,
  style: null,
  camera_movement: null,
  motion_rhythm: null,
  lighting: null,
  color_tone: null,
  mood: null,
  duration: null,
  aspect_ratio: null,
  complexity_level: null,
  platform: null,
  safety_level: "low"
};

const initialConversationState: ConversationState = {
  currentStep: 'user_type_selection',
  questionsAsked: 0,
  currentQuestionIndex: 0,
  isSafetyClarificationDone: false,
  userType: null
};

const userTypeQuestion: Question = {
  id: 'user_type',
  text: '您是：',
  options: [
    { label: 'A', description: '视频创作新手（小白模式）', value: 'beginner' },
    { label: 'B', description: '专业视频创作者（专业模式）', value: 'professional' }
  ],
  field: 'safety_clarification'
};

const safetyClarificationQuestion: Question = {
  id: 'safety_clarification',
  text: '这是：',
  options: [
    { label: 'A', description: '历史还原', value: 'historical还原' },
    { label: 'B', description: '反战表达', value: 'anti-war表达' },
    { label: 'C', description: '虚构架空设定', value: 'fictional设定' },
    { label: 'D', description: '游戏或影视剧情', value: 'game剧情' }
  ],
  field: 'safety_clarification'
};

// 小白用户问题集
const beginnerQuestions: Question[] = [
  {
    id: 'subject',
    text: '视频的主题是什么？',
    options: [
      { label: 'A', description: '人物故事', value: '人物故事' },
      { label: 'B', description: '自然风光', value: '自然风光' },
      { label: 'C', description: '城市景观', value: '城市景观' },
      { label: 'D', description: '抽象概念', value: '抽象概念' }
    ],
    field: 'subject'
  },
  {
    id: 'environment',
    text: '场景环境是：',
    options: [
      { label: 'A', description: '室内', value: '室内' },
      { label: 'B', description: '户外', value: '户外' },
      { label: 'C', description: '未来科幻', value: '未来科幻' },
      { label: 'D', description: '历史复古', value: '历史复古' }
    ],
    field: 'environment'
  },
  {
    id: 'style',
    text: '视频风格是：',
    options: [
      { label: 'A', description: '写实电影感', value: '写实电影感' },
      { label: 'B', description: '动画卡通', value: '动画卡通' },
      { label: 'C', description: '超现实主义', value: '超现实主义' },
      { label: 'D', description: '纪录片风格', value: '纪录片风格' }
    ],
    field: 'style'
  },
  {
    id: 'camera_movement',
    text: '镜头是：',
    options: [
      { label: 'A', description: '固定不动', value: '固定不动' },
      { label: 'B', description: '慢慢向前推进（电影感）', value: '慢慢向前推进' },
      { label: 'C', description: '快速移动（紧张）', value: '快速移动' },
      { label: 'D', description: '环绕旋转（炫酷）', value: '环绕旋转' }
    ],
    field: 'camera_movement'
  },
  {
    id: 'motion_rhythm',
    text: '动作节奏是：',
    options: [
      { label: 'A', description: '缓慢平静', value: '缓慢平静' },
      { label: 'B', description: '中等流畅', value: '中等流畅' },
      { label: 'C', description: '快速紧张', value: '快速紧张' },
      { label: 'D', description: '动感十足', value: '动感十足' }
    ],
    field: 'motion_rhythm'
  },
  {
    id: 'lighting',
    text: '光线效果是：',
    options: [
      { label: 'A', description: '自然光', value: '自然光' },
      { label: 'B', description: '暖色调', value: '暖色调' },
      { label: 'C', description: '冷色调', value: '冷色调' },
      { label: 'D', description: '高对比度', value: '高对比度' }
    ],
    field: 'lighting'
  },
  {
    id: 'mood',
    text: '整体氛围是：',
    options: [
      { label: 'A', description: '积极乐观', value: '积极乐观' },
      { label: 'B', description: '神秘悬疑', value: '神秘悬疑' },
      { label: 'C', description: '温馨感人', value: '温馨感人' },
      { label: 'D', description: '紧张刺激', value: '紧张刺激' }
    ],
    field: 'mood'
  },
  {
    id: 'duration',
    text: '视频时长是：',
    options: [
      { label: 'A', description: '15秒以内', value: '15' },
      { label: 'B', description: '30秒', value: '30' },
      { label: 'C', description: '60秒', value: '60' },
      { label: 'D', description: '2分钟', value: '120' }
    ],
    field: 'duration'
  },
  {
    id: 'aspect_ratio',
    text: '画面比例是：',
    options: [
      { label: 'A', description: '16:9 (横屏)', value: '16:9' },
      { label: 'B', description: '9:16 (竖屏)', value: '9:16' },
      { label: 'C', description: '1:1 (正方形)', value: '1:1' },
      { label: 'D', description: '21:9 (宽屏)', value: '21:9' }
    ],
    field: 'aspect_ratio'
  },
  {
    id: 'complexity_level',
    text: '复杂度是：',
    options: [
      { label: 'A', description: '简单', value: '简单' },
      { label: 'B', description: '中等', value: '中等' },
      { label: 'C', description: '复杂', value: '复杂' },
      { label: 'D', description: '非常复杂', value: '非常复杂' }
    ],
    field: 'complexity_level'
  },
  {
    id: 'platform',
    text: '发布平台是：',
    options: [
      { label: 'A', description: 'YouTube', value: 'YouTube' },
      { label: 'B', description: 'TikTok/抖音', value: 'TikTok' },
      { label: 'C', description: 'Instagram', value: 'Instagram' },
      { label: 'D', description: '其他', value: '其他' }
    ],
    field: 'platform'
  },
  {
    id: 'color_tone',
    text: '色调风格是：',
    options: [
      { label: 'A', description: '鲜艳多彩', value: '鲜艳多彩' },
      { label: 'B', description: '柔和淡雅', value: '柔和淡雅' },
      { label: 'C', description: '黑白对比', value: '黑白对比' },
      { label: 'D', description: '单色调', value: '单色调' }
    ],
    field: 'color_tone'
  }
];

// 专业用户问题集
const professionalQuestions: Question[] = [
  {
    id: 'subject',
    text: 'Video Subject:',
    options: [
      { label: 'A', description: 'Character-driven narrative', value: 'Character-driven narrative' },
      { label: 'B', description: 'Nature landscape', value: 'Nature landscape' },
      { label: 'C', description: 'Urban scenery', value: 'Urban scenery' },
      { label: 'D', description: 'Abstract concept', value: 'Abstract concept' }
    ],
    field: 'subject'
  },
  {
    id: 'environment',
    text: 'Environment Setting:',
    options: [
      { label: 'A', description: 'Indoor', value: 'Indoor' },
      { label: 'B', description: 'Outdoor', value: 'Outdoor' },
      { label: 'C', description: 'Sci-fi future', value: 'Sci-fi future' },
      { label: 'D', description: 'Historical period', value: 'Historical period' }
    ],
    field: 'environment'
  },
  {
    id: 'style',
    text: 'Visual Style:',
    options: [
      { label: 'A', description: 'Cinematic realism', value: 'Cinematic realism' },
      { label: 'B', description: 'Animated cartoon', value: 'Animated cartoon' },
      { label: 'C', description: 'Surrealism', value: 'Surrealism' },
      { label: 'D', description: 'Documentary', value: 'Documentary' }
    ],
    field: 'style'
  },
  {
    id: 'camera_movement',
    text: 'Camera Movement:',
    options: [
      { label: 'A', description: 'Static shot', value: 'Static shot' },
      { label: 'B', description: 'Slow dolly in', value: 'Slow dolly in' },
      { label: 'C', description: 'Quick pan', value: 'Quick pan' },
      { label: 'D', description: 'Circular tracking', value: 'Circular tracking' }
    ],
    field: 'camera_movement'
  },
  {
    id: 'motion_rhythm',
    text: 'Motion Rhythm:',
    options: [
      { label: 'A', description: 'Slow and steady', value: 'Slow and steady' },
      { label: 'B', description: 'Moderate flow', value: 'Moderate flow' },
      { label: 'C', description: 'Fast-paced', value: 'Fast-paced' },
      { label: 'D', description: 'Highly dynamic', value: 'Highly dynamic' }
    ],
    field: 'motion_rhythm'
  },
  {
    id: 'lighting',
    text: 'Lighting Setup:',
    options: [
      { label: 'A', description: 'Natural lighting', value: 'Natural lighting' },
      { label: 'B', description: 'Warm tones', value: 'Warm tones' },
      { label: 'C', description: 'Cool tones', value: 'Cool tones' },
      { label: 'D', description: 'High contrast', value: 'High contrast' }
    ],
    field: 'lighting'
  },
  {
    id: 'mood',
    text: 'Emotional Tone:',
    options: [
      { label: 'A', description: 'Uplifting and positive', value: 'Uplifting and positive' },
      { label: 'B', description: 'Mysterious and suspenseful', value: 'Mysterious and suspenseful' },
      { label: 'C', description: 'Warm and heartfelt', value: 'Warm and heartfelt' },
      { label: 'D', description: 'Tense and exciting', value: 'Tense and exciting' }
    ],
    field: 'mood'
  },
  {
    id: 'duration',
    text: 'Duration:',
    options: [
      { label: 'A', description: 'Under 15s', value: '15' },
      { label: 'B', description: '30s', value: '30' },
      { label: 'C', description: '60s', value: '60' },
      { label: 'D', description: '2min', value: '120' }
    ],
    field: 'duration'
  },
  {
    id: 'aspect_ratio',
    text: 'Aspect Ratio:',
    options: [
      { label: 'A', description: '16:9 (Landscape)', value: '16:9' },
      { label: 'B', description: '9:16 (Portrait)', value: '9:16' },
      { label: 'C', description: '1:1 (Square)', value: '1:1' },
      { label: 'D', description: '21:9 (Cinemascope)', value: '21:9' }
    ],
    field: 'aspect_ratio'
  },
  {
    id: 'complexity_level',
    text: 'Complexity Level:',
    options: [
      { label: 'A', description: 'Simple', value: 'Simple' },
      { label: 'B', description: 'Moderate', value: 'Moderate' },
      { label: 'C', description: 'Complex', value: 'Complex' },
      { label: 'D', description: 'Highly complex', value: 'Highly complex' }
    ],
    field: 'complexity_level'
  },
  {
    id: 'platform',
    text: 'Distribution Platform:',
    options: [
      { label: 'A', description: 'YouTube', value: 'YouTube' },
      { label: 'B', description: 'TikTok', value: 'TikTok' },
      { label: 'C', description: 'Instagram', value: 'Instagram' },
      { label: 'D', description: 'Other', value: 'Other' }
    ],
    field: 'platform'
  },
  {
    id: 'color_tone',
    text: 'Color Grading:',
    options: [
      { label: 'A', description: 'Vibrant and colorful', value: 'Vibrant and colorful' },
      { label: 'B', description: 'Soft and subtle', value: 'Soft and subtle' },
      { label: 'C', description: 'Black and white', value: 'Black and white' },
      { label: 'D', description: 'Monochromatic', value: 'Monochromatic' }
    ],
    field: 'color_tone'
  }
];

const useVideoPrompt = () => {
  const [promptState, setPromptState] = useState<VideoPromptState>(initialState);
  const [conversationState, setConversationState] = useState<ConversationState>(initialConversationState);
  const [userInput, setUserInput] = useState<string>('');

  const checkSafety = useCallback((input: string): boolean => {
    const sensitiveKeywords = [
      '现实国家', '战争', '暴力', '仇恨', '政治敏感',
      '国家', '政府', '军队', '冲突', '抗议'
    ];
    return sensitiveKeywords.some(keyword => input.includes(keyword));
  }, []);

  const updateField = useCallback((field: keyof VideoPromptState, value: string) => {
    setPromptState(prev => ({
      ...prev,
      [field]: value
    }));
  }, []);

  const getCurrentQuestions = useCallback(() => {
    return conversationState.userType === 'professional' 
      ? professionalQuestions 
      : beginnerQuestions;
  }, [conversationState.userType]);

  const getNextQuestion = useCallback(() => {
    if (conversationState.currentStep === 'user_type_selection') {
      return userTypeQuestion;
    }

    if (!conversationState.isSafetyClarificationDone) {
      return safetyClarificationQuestion;
    }

    const currentQuestions = getCurrentQuestions();
    const unansweredFields = currentQuestions
      .filter(q => promptState[q.field as keyof VideoPromptState] === null);

    if (unansweredFields.length > 0) {
      return unansweredFields[0];
    }

    return null;
  }, [promptState, conversationState, getCurrentQuestions]);

  const calculateCompleteness = useCallback((): number => {
    const requiredFields: (keyof VideoPromptState)[] = [
      'subject', 'environment', 'style', 'camera_movement',
      'motion_rhythm', 'lighting', 'mood', 'duration', 'aspect_ratio'
    ];

    const filledFields = requiredFields.filter(field => promptState[field] !== null).length;
    return Math.round((filledFields / requiredFields.length) * 100);
  }, [promptState]);

  const isCompletenessReached = useCallback((): boolean => {
    return calculateCompleteness() >= 80;
  }, [calculateCompleteness]);

  const processUserInput = useCallback((input: string) => {
    setUserInput(input);

    if (conversationState.currentStep === 'safety_scan') {
      const isSensitive = checkSafety(input);
      if (isSensitive) {
        setPromptState(prev => ({
          ...prev,
          safety_level: 'medium'
        }));
        setConversationState(prev => ({
          ...prev,
          currentStep: 'info_collection'
        }));
      } else {
        setConversationState(prev => ({
          ...prev,
          currentStep: 'info_collection',
          isSafetyClarificationDone: true
        }));
      }
    }
  }, [conversationState.currentStep, checkSafety]);

  const handleOptionSelect = useCallback((question: Question, selectedValue: string) => {
    if (conversationState.currentStep === 'user_type_selection') {
      setConversationState(prev => ({
        ...prev,
        userType: selectedValue as UserType,
        currentStep: 'safety_scan'
      }));
    } else if (question.field === 'safety_clarification') {
      setConversationState(prev => ({
        ...prev,
        isSafetyClarificationDone: true
      }));
    } else {
      updateField(question.field as keyof VideoPromptState, selectedValue);
      setConversationState(prev => ({
        ...prev,
        questionsAsked: prev.questionsAsked + 1,
        currentQuestionIndex: prev.currentQuestionIndex + 1
      }));

      if (isCompletenessReached()) {
        setConversationState(prev => ({
          ...prev,
          currentStep: 'prompt_generation'
        }));
      }
    }
  }, [conversationState.currentStep, updateField, isCompletenessReached]);

  const generateFinalPrompt = useCallback(() => {
    const professionalTranslations: Record<string, string> = {
      '固定不动': 'static camera',
      '慢慢向前推进': 'slow dolly in',
      '快速移动': 'fast camera movement',
      '环绕旋转': 'circular camera movement',
      '写实电影感': 'cinematic realistic style',
      '动画卡通': 'animated cartoon style',
      '超现实主义': 'surrealistic style',
      '纪录片风格': 'documentary style',
      '缓慢平静': 'slow and calm rhythm',
      '中等流畅': 'moderate smooth rhythm',
      '快速紧张': 'fast and tense rhythm',
      '动感十足': 'dynamic rhythm',
      '自然光': 'natural lighting',
      '暖色调': 'warm lighting',
      '冷色调': 'cool lighting',
      '高对比度': 'high contrast lighting',
      '积极乐观': 'positive and optimistic mood',
      '神秘悬疑': 'mysterious and suspenseful mood',
      '温馨感人': 'warm and touching mood',
      '紧张刺激': 'tense and exciting mood',
      '鲜艳多彩': 'vibrant and colorful tone',
      '柔和淡雅': 'soft and elegant tone',
      '黑白对比': 'black and white contrast',
      '单色调': 'monochromatic tone'
    };

    const translateToProfessional = (text: string | null): string => {
      if (!text) return 'Not specified';
      return professionalTranslations[text] || text;
    };

    return {
      subject: translateToProfessional(promptState.subject),
      environment: translateToProfessional(promptState.environment),
      style: translateToProfessional(promptState.style),
      camera_movement: translateToProfessional(promptState.camera_movement),
      motion_rhythm: translateToProfessional(promptState.motion_rhythm),
      lighting: translateToProfessional(promptState.lighting),
      color_tone: translateToProfessional(promptState.color_tone),
      mood: translateToProfessional(promptState.mood),
      duration: promptState.duration ? `${promptState.duration} seconds` : 'Not specified',
      aspect_ratio: translateToProfessional(promptState.aspect_ratio),
      complexity_level: translateToProfessional(promptState.complexity_level),
      platform: translateToProfessional(promptState.platform)
    };
  }, [promptState]);

  const canShowPreview = useCallback((): boolean => {
    const requiredFields: (keyof VideoPromptState)[] = [
      'subject', 'environment', 'style', 'camera_movement',
      'motion_rhythm', 'lighting', 'mood', 'duration', 'aspect_ratio'
    ];

    const filledFields = requiredFields.filter(field => promptState[field] !== null).length;
    const completeness = (filledFields / requiredFields.length) * 100;
    return completeness >= 50;
  }, [promptState]);

  const resetState = useCallback(() => {
    setPromptState(initialState);
    setConversationState(initialConversationState);
    setUserInput('');
  }, []);

  return {
    promptState,
    conversationState,
    userInput,
    setUserInput,
    getNextQuestion,
    processUserInput,
    handleOptionSelect,
    isCompletenessReached,
    calculateCompleteness,
    canShowPreview,
    generateFinalPrompt,
    resetState
  };
};

export default useVideoPrompt;
