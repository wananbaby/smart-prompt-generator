import { useState, useEffect, useRef } from 'react'
import './App.css'
import useLLMVideoPrompt from './hooks/useLLMVideoPrompt'
import { LLMService } from './services/llmService'
import VideoConceptPreview from './components/VideoConceptPreview'

type LLMPlatform = 'openai' | 'deepseek' | 'doubao';

function App() {
  const {
    conversationState,
    selectUserType,
    selectContentType,
    sendMessage,
    resetConversation,
    llmConfig,
    updateLLMConfig
  } = useLLMVideoPrompt();

  const [inputMessage, setInputMessage] = useState('');
  const [showConfig, setShowConfig] = useState(false);
  const [showPreview, setShowPreview] = useState(false);
  const [previewFields, setPreviewFields] = useState({
    subject: 'abstract',
    environment: 'outdoor',
    lighting: 'natural',
    colorTone: 'neutral',
    cameraMovement: 'static',
    mood: 'calm'
  });
  const [infoCompleteness, setInfoCompleteness] = useState(0);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const animationRef = useRef<number | null>(null);
  const [time, setTime] = useState(0);

  useEffect(() => {
    if (conversationState.userType === 'professional') {
      document.body.classList.add('professional-mode');
    } else {
      document.body.classList.remove('professional-mode');
    }
  }, [conversationState.userType]);

  useEffect(() => {
    scrollToBottom();
  }, [conversationState.conversationHistory]);

  // 分析对话历史，提取预览字段并计算信息完整度
  useEffect(() => {
    if (conversationState.conversationHistory.length === 0) {
      setInfoCompleteness(0);
      return;
    }

    // 提取所有消息内容
    const allMessages = conversationState.conversationHistory
      .map(msg => msg.content.toLowerCase())
      .join(' ');

    // 字段提取逻辑
    const extractField = (keywords: string[]) => {
      return keywords.some(keyword => allMessages.includes(keyword));
    };

    // 主体字段提取
    const subjectKeywords = ['person', 'people', 'human', 'character', 'nature', 'landscape', 'city', 'urban', 'building', 'abstract'];
    const subjectMatch = subjectKeywords.find(keyword => allMessages.includes(keyword));

    // 环境字段提取
    const environmentKeywords = ['indoor', 'outdoor', 'field', 'space', 'sci-fi', 'futuristic', 'historical', 'ancient'];
    const environmentMatch = environmentKeywords.find(keyword => allMessages.includes(keyword));

    // 光线字段提取
    const lightingKeywords = ['bright', 'dim', 'natural', 'high-key', 'low-key'];
    const lightingMatch = lightingKeywords.find(keyword => allMessages.includes(keyword));

    // 色调字段提取
    const colorToneKeywords = ['warm', 'cool', 'dark', 'bright', 'neutral'];
    const colorToneMatch = colorToneKeywords.find(keyword => allMessages.includes(keyword));

    // 相机运动字段提取 (仅适用于视频)
    const cameraMovementKeywords = ['pan', 'dolly', 'orbit', 'static', 'movement'];
    const cameraMovementMatch = conversationState.contentType === 'video' 
      ? cameraMovementKeywords.find(keyword => allMessages.includes(keyword))
      : 'static'; // 对于图片，默认为静态

    // 氛围字段提取
    const moodKeywords = ['calm', 'energetic', 'fast', 'slow', 'tense', 'relaxed'];
    const moodMatch = moodKeywords.find(keyword => allMessages.includes(keyword));

    // 细节描述字段提取 (仅适用于图片)
    const detailKeywords = ['texture', 'material', 'detail', 'pattern', 'surface'];
    const detailMatch = conversationState.contentType === 'image' 
      ? detailKeywords.find(keyword => allMessages.includes(keyword))
      : null;

    // 更新预览字段
    setPreviewFields(prev => ({
      subject: subjectMatch || prev.subject,
      environment: environmentMatch || prev.environment,
      lighting: lightingMatch || prev.lighting,
      colorTone: colorToneMatch || prev.colorTone,
      cameraMovement: cameraMovementMatch || prev.cameraMovement,
      mood: moodMatch || prev.mood
    }));

    // 计算信息完整度
    const totalFields = conversationState.contentType === 'image' ? 6 : 6; // 图片和视频都有6个核心字段
    const filledFields = [
      subjectMatch,
      environmentMatch,
      lightingMatch,
      colorToneMatch,
      cameraMovementMatch,
      moodMatch,
      ...(conversationState.contentType === 'image' ? [detailMatch] : [])
    ].filter(Boolean).length;

    const completeness = Math.min(Math.round((filledFields / totalFields) * 100), 100);
    setInfoCompleteness(completeness);
  }, [conversationState.conversationHistory, conversationState.contentType]);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  // Canvas预览相关函数
  const getBackgroundColor = () => {
    switch (previewFields.colorTone) {
      case 'warm':
        return { r: 255, g: 220, b: 180 };
      case 'cool':
        return { r: 180, g: 220, b: 255 };
      case 'dark':
        return { r: 50, g: 50, b: 70 };
      case 'bright':
        return { r: 255, g: 255, b: 240 };
      default:
        return { r: 240, g: 240, b: 240 };
    }
  };

  const getLightingIntensity = () => {
    switch (previewFields.lighting) {
      case 'bright':
      case 'high-key':
        return 1.0;
      case 'dim':
      case 'low-key':
        return 0.3;
      case 'natural':
        return 0.7;
      default:
        return 0.5;
    }
  };

  const getSubjectShape = () => {
    switch (previewFields.subject) {
      case 'person':
      case 'people':
        return 'human';
      case 'nature':
      case 'landscape':
        return 'tree';
      case 'city':
      case 'urban':
        return 'building';
      case 'abstract':
      default:
        return 'circle';
    }
  };

  const getEnvironmentType = () => {
    switch (previewFields.environment) {
      case 'indoor':
        return 'room';
      case 'outdoor':
      case 'landscape':
        return 'field';
      case 'sci-fi':
      case 'futuristic':
        return 'space';
      case 'historical':
        return 'ancient';
      default:
        return 'field';
    }
  };

  const drawEnvironment = (ctx: CanvasRenderingContext2D, width: number, height: number, type: string) => {
    switch (type) {
      case 'room':
        ctx.fillStyle = 'rgba(200, 200, 200, 0.5)';
        ctx.fillRect(50, height - 200, width - 100, 150);
        ctx.fillRect(50, height - 200, 20, height);
        ctx.fillRect(width - 70, height - 200, 20, height);
        break;
      case 'field':
        ctx.fillStyle = 'rgba(100, 150, 100, 0.3)';
        ctx.fillRect(0, height - 100, width, 100);
        ctx.fillStyle = 'rgba(120, 100, 80, 0.5)';
        ctx.beginPath();
        ctx.moveTo(0, height - 150);
        ctx.quadraticCurveTo(width / 2, height - 250, width, height - 150);
        ctx.fill();
        break;
      case 'space':
        ctx.fillStyle = 'rgba(10, 10, 30, 1)';
        ctx.fillRect(0, 0, width, height);
        for (let i = 0; i < 100; i++) {
          const x = Math.random() * width;
          const y = Math.random() * height;
          const size = Math.random() * 2;
          ctx.fillStyle = `rgba(255, 255, 255, ${Math.random() * 0.8 + 0.2})`;
          ctx.beginPath();
          ctx.arc(x, y, size, 0, Math.PI * 2);
          ctx.fill();
        }
        break;
      case 'ancient':
        ctx.fillStyle = 'rgba(180, 150, 100, 0.3)';
        ctx.fillRect(0, height - 100, width, 100);
        ctx.fillStyle = 'rgba(200, 180, 120, 0.7)';
        ctx.beginPath();
        ctx.moveTo(width / 2, height - 200);
        ctx.lineTo(width / 2 - 100, height - 100);
        ctx.lineTo(width / 2 + 100, height - 100);
        ctx.fill();
        break;
      default:
        break;
    }
  };

  const drawSubject = (ctx: CanvasRenderingContext2D, width: number, height: number, shape: string) => {
    switch (shape) {
      case 'human':
        ctx.fillStyle = 'rgba(100, 150, 200, 0.8)';
        ctx.beginPath();
        ctx.arc(width / 2, height / 4, 15, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillRect(width / 2 - 10, height / 4 + 15, 20, 40);
        ctx.fillRect(width / 2 - 15, height / 4 + 20, 10, 30);
        ctx.fillRect(width / 2 + 5, height / 4 + 20, 10, 30);
        ctx.fillRect(width / 2 - 10, height / 4 + 55, 10, 20);
        ctx.fillRect(width / 2 + 0, height / 4 + 55, 10, 20);
        break;
      case 'tree':
        ctx.fillStyle = 'rgba(100, 60, 30, 0.8)';
        ctx.fillRect(width / 2 - 10, height / 2, 20, 40);
        ctx.fillStyle = 'rgba(60, 120, 60, 0.8)';
        ctx.beginPath();
        ctx.arc(width / 2, height / 2, 30, 0, Math.PI * 2);
        ctx.fill();
        break;
      case 'building':
        ctx.fillStyle = 'rgba(150, 150, 150, 0.8)';
        ctx.fillRect(width / 2 - 25, height / 2 - 40, 50, 80);
        ctx.fillStyle = 'rgba(200, 200, 255, 0.6)';
        for (let i = 0; i < 3; i++) {
          for (let j = 0; j < 2; j++) {
            ctx.fillRect(width / 2 - 20 + j * 25, height / 2 - 30 + i * 20, 10, 10);
          }
        }
        break;
      case 'circle':
      default:
        ctx.fillStyle = 'rgba(100, 100, 200, 0.8)';
        ctx.beginPath();
        ctx.arc(width / 2, height / 2, 30, 0, Math.PI * 2);
        ctx.fill();
        break;
    }
  };

  const drawImageDetails = (ctx: CanvasRenderingContext2D, width: number, height: number, shape: string, time: number = 0) => {
    // 为图片添加细节效果，增强质感
    ctx.save();
    
    // 根据主体形状添加不同的细节
    switch (shape) {
      case 'human':
        // 添加衣物纹理
        ctx.strokeStyle = 'rgba(80, 130, 180, 0.5)';
        ctx.lineWidth = 1;
        for (let i = 0; i < 5; i++) {
          ctx.beginPath();
          ctx.moveTo(width / 2 - 8, height / 4 + 17 + i * 8);
          ctx.lineTo(width / 2 + 8, height / 4 + 17 + i * 8);
          ctx.stroke();
        }
        // 添加动态光影
        const humanLightX = Math.sin(time * 0.002) * 5;
        const humanLightY = Math.cos(time * 0.002) * 3;
        ctx.fillStyle = 'rgba(255, 255, 255, 0.1)';
        ctx.beginPath();
        ctx.arc(width / 2 + humanLightX, height / 4 + humanLightY, 8, 0, Math.PI * 2);
        ctx.fill();
        break;
      case 'tree':
        // 添加树皮纹理
        ctx.strokeStyle = 'rgba(80, 50, 20, 0.6)';
        ctx.lineWidth = 1;
        for (let i = 0; i < 10; i++) {
          ctx.beginPath();
          ctx.moveTo(width / 2 - 8, height / 2 + i * 4);
          ctx.lineTo(width / 2 - 5, height / 2 + i * 4);
          ctx.stroke();
          ctx.beginPath();
          ctx.moveTo(width / 2 + 5, height / 2 + i * 4);
          ctx.lineTo(width / 2 + 8, height / 2 + i * 4);
          ctx.stroke();
        }
        // 添加树叶细节
        ctx.fillStyle = 'rgba(50, 100, 50, 0.4)';
        for (let i = 0; i < 10; i++) {
          const x = width / 2 + (Math.random() - 0.5) * 40;
          const y = height / 2 + (Math.random() - 0.5) * 40;
          const size = Math.random() * 8 + 4;
          ctx.beginPath();
          ctx.arc(x, y, size, 0, Math.PI * 2);
          ctx.fill();
        }
        // 添加动态光影
        const treeLightX = Math.sin(time * 0.0015) * 8;
        const treeLightY = Math.cos(time * 0.0015) * 5;
        ctx.fillStyle = 'rgba(255, 255, 200, 0.08)';
        ctx.beginPath();
        ctx.arc(width / 2 + treeLightX, height / 2 + treeLightY, 15, 0, Math.PI * 2);
        ctx.fill();
        break;
      case 'building':
        // 添加窗户和细节
        ctx.fillStyle = 'rgba(100, 100, 150, 0.6)';
        for (let i = 0; i < 4; i++) {
          for (let j = 0; j < 3; j++) {
            ctx.fillRect(width / 2 - 22 + j * 16, height / 2 - 35 + i * 15, 6, 6);
          }
        }
        // 添加建筑纹理
        ctx.strokeStyle = 'rgba(130, 130, 130, 0.4)';
        ctx.lineWidth = 1;
        for (let i = 0; i < 10; i++) {
          ctx.beginPath();
          ctx.moveTo(width / 2 - 25, height / 2 - 40 + i * 8);
          ctx.lineTo(width / 2 + 25, height / 2 - 40 + i * 8);
          ctx.stroke();
        }
        // 添加动态光影
        const buildingLightX = Math.sin(time * 0.0018) * 6;
        const buildingLightY = Math.cos(time * 0.0018) * 4;
        ctx.fillStyle = 'rgba(255, 255, 255, 0.12)';
        ctx.beginPath();
        ctx.arc(width / 2 + buildingLightX, height / 2 + buildingLightY, 20, 0, Math.PI * 2);
        ctx.fill();
        break;
      default:
        // 添加通用纹理
        ctx.strokeStyle = 'rgba(80, 80, 180, 0.3)';
        ctx.lineWidth = 1;
        for (let i = 0; i < 8; i++) {
          const angle = (i / 8) * Math.PI * 2;
          ctx.beginPath();
          ctx.moveTo(width / 2, height / 2);
          ctx.lineTo(width / 2 + Math.cos(angle) * 30, height / 2 + Math.sin(angle) * 30);
          ctx.stroke();
        }
        // 添加噪点
        ctx.fillStyle = 'rgba(80, 80, 180, 0.2)';
        for (let i = 0; i < 20; i++) {
          const x = width / 2 + (Math.random() - 0.5) * 40;
          const y = height / 2 + (Math.random() - 0.5) * 40;
          const size = Math.random() * 2;
          ctx.beginPath();
          ctx.arc(x, y, size, 0, Math.PI * 2);
          ctx.fill();
        }
        // 添加动态光影
        const abstractLightX = Math.sin(time * 0.002) * 7;
        const abstractLightY = Math.cos(time * 0.002) * 5;
        ctx.fillStyle = 'rgba(200, 200, 255, 0.1)';
        ctx.beginPath();
        ctx.arc(width / 2 + abstractLightX, height / 2 + abstractLightY, 12, 0, Math.PI * 2);
        ctx.fill();
        break;
    }
    
    ctx.restore();
  };

  const drawLightingEffects = (ctx: CanvasRenderingContext2D, width: number, height: number, lighting: string) => {
    switch (lighting) {
      case 'bright':
      case 'high-key':
        ctx.fillStyle = 'rgba(255, 255, 255, 0.1)';
        ctx.beginPath();
        ctx.arc(width * 0.7, height * 0.3, 200, 0, Math.PI * 2);
        ctx.fill();
        break;
      case 'dim':
      case 'low-key':
        ctx.fillStyle = 'rgba(0, 0, 0, 0.3)';
        ctx.fillRect(0, 0, width * 0.3, height);
        ctx.fillRect(width * 0.7, 0, width * 0.3, height);
        break;
      case 'natural':
        ctx.fillStyle = 'rgba(255, 255, 220, 0.05)';
        ctx.beginPath();
        ctx.arc(width * 0.8, height * 0.2, 150, 0, Math.PI * 2);
        ctx.fill();
        break;
      default:
        break;
    }
  };

  const renderCanvasPreview = (ctx: CanvasRenderingContext2D, canvas: HTMLCanvasElement) => {
    const width = canvas.width;
    const height = canvas.height;
    
    ctx.clearRect(0, 0, width, height);
    
    const bgColor = getBackgroundColor();
    const lightingIntensity = getLightingIntensity();
    ctx.fillStyle = `rgba(${bgColor.r * lightingIntensity}, ${bgColor.g * lightingIntensity}, ${bgColor.b * lightingIntensity}, 1)`;
    ctx.fillRect(0, 0, width, height);
    
    let cameraX = 0;
    let cameraY = 0;
    let cameraZoom = 1;
    
    // 只有视频才应用相机运动
    if (conversationState.contentType === 'video') {
      switch (previewFields.cameraMovement) {
        case 'pan':
          cameraX = Math.sin(time * 0.001) * width * 0.2;
          break;
        case 'dolly':
          cameraZoom = 1 + Math.sin(time * 0.0005) * 0.3;
          break;
        case 'orbit':
          cameraX = Math.cos(time * 0.001) * width * 0.1;
          cameraY = Math.sin(time * 0.001) * height * 0.1;
          break;
        case 'static':
        default:
          break;
      }
    }
    
    const environmentType = getEnvironmentType();
    drawEnvironment(ctx, width, height, environmentType);
    
    const subjectShape = getSubjectShape();
    ctx.save();
    ctx.translate(width / 2 + cameraX, height / 2 + cameraY);
    ctx.scale(cameraZoom, cameraZoom);
    drawSubject(ctx, 100, 100, subjectShape);
    
    // 对于图片，添加细节效果和动态光影
    if (conversationState.contentType === 'image') {
      drawImageDetails(ctx, 100, 100, subjectShape, time);
    }
    
    ctx.restore();
    
    drawLightingEffects(ctx, width, height, previewFields.lighting);
  };

  useEffect(() => {
    if (conversationState.currentStep !== 'preview' || !canvasRef.current) return;
    
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    
    const resizeCanvas = () => {
      canvas.width = canvas.offsetWidth;
      canvas.height = canvas.offsetHeight;
    };
    
    resizeCanvas();
    window.addEventListener('resize', resizeCanvas);
    
    let lastTime = 0;
    const animate = (timestamp: number) => {
      if (!lastTime) lastTime = timestamp;
      const deltaTime = timestamp - lastTime;
      lastTime = timestamp;
      
      setTime(prevTime => prevTime + deltaTime);
      
      if (ctx && canvasRef.current) {
        renderCanvasPreview(ctx, canvasRef.current);
      }
      
      animationRef.current = requestAnimationFrame(animate);
    };
    
    animationRef.current = requestAnimationFrame(animate);
    
    return () => {
      window.removeEventListener('resize', resizeCanvas);
      if (animationRef.current) {
        cancelAnimationFrame(animationRef.current);
      }
    };
  }, [conversationState.currentStep, previewFields]);

  const handleUserTypeSelect = (userType: 'beginner' | 'professional') => {
    selectUserType(userType);
  };

  const handleSendMessage = () => {
    if (inputMessage.trim() !== '') {
      sendMessage(inputMessage);
      setInputMessage('');
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  const handlePlatformChange = (platform: LLMPlatform) => {
    updateLLMConfig({ platform, model: LLMService.getDefaultModel(platform as any) });
  };

  const renderConfigSection = () => (
    <div className="section">
      <h2>大模型配置</h2>
      <p>请配置您要使用的大模型平台：</p>
      
      <div className="config-group">
        <label className="config-label">平台选择</label>
        <div className="platform-options">
          {LLMService.getPlatforms().map(platform => (
            <button
              key={platform.value}
              className={`platform-button ${llmConfig.platform === platform.value ? 'active' : ''}`}
              onClick={() => handlePlatformChange(platform.value as LLMPlatform)}
            >
              {platform.label}
            </button>
          ))}
        </div>
      </div>

      <div className="config-group">
        <label className="config-label">API 密钥</label>
        <input
          type="password"
          value={llmConfig.apiKey}
          onChange={(e) => updateLLMConfig({ apiKey: e.target.value })}
          placeholder="请输入 API 密钥"
          className="config-input"
        />
        <p className="config-hint">
          {llmConfig.platform === 'openai' && '获取 OpenAI API 密钥: https://platform.openai.com/api-keys'}
          {llmConfig.platform === 'deepseek' && '获取 DeepSeek API 密钥: https://platform.deepseek.com/api_keys'}
          {llmConfig.platform === 'doubao' && '获取豆包 API 密钥: https://console.moonshot.cn/account/keys'}
        </p>
      </div>

      <div className="config-group">
        <label className="config-label">模型</label>
        <input
          type="text"
          value={llmConfig.model || LLMService.getDefaultModel(llmConfig.platform as any)}
          onChange={(e) => updateLLMConfig({ model: e.target.value })}
          placeholder="请输入模型名称"
          className="config-input"
        />
        <p className="config-hint">
          默认模型: {LLMService.getDefaultModel(llmConfig.platform as any)}
        </p>
      </div>

      <div className="action-buttons">
        <button 
          onClick={() => setShowConfig(false)} 
          className="button primary"
          disabled={!llmConfig.apiKey}
        >
          保存配置
        </button>
        <button 
          onClick={() => {
            updateLLMConfig({ apiKey: '' });
            setShowConfig(false);
          }} 
          className="button secondary"
        >
          跳过配置（使用模拟模式）
        </button>
      </div>
    </div>
  );

  const renderUserTypeSelection = () => (
    <div className="section">
      <h2>对话式 AI 内容 Prompt 构建助手</h2>
      <p>请选择您的用户类型，我会根据您的专业程度提供相应的引导。</p>
      <div className="options-grid">
        <button
          onClick={() => handleUserTypeSelect('beginner')}
          className="option-button"
        >
          <span className="option-label">A</span>
          <span className="option-description">内容创作新手（小白模式）</span>
        </button>
        <button
          onClick={() => handleUserTypeSelect('professional')}
          className="option-button"
        >
          <span className="option-label">B</span>
          <span className="option-description">专业内容创作者（专业模式）</span>
        </button>
      </div>
      
      {!llmConfig.apiKey && (
        <div className="config-note">
          <p>提示：您尚未配置大模型 API 密钥，当前使用的是模拟模式。</p>
          <button 
            onClick={() => setShowConfig(true)} 
            className="button small"
          >
            配置大模型
          </button>
        </div>
      )}
      
      {llmConfig.apiKey && (
        <div className="config-status">
          <p>已配置：{LLMService.getPlatforms().find(p => p.value === llmConfig.platform)?.label}</p>
          <button 
            onClick={() => setShowConfig(true)} 
            className="button small"
          >
            修改配置
          </button>
        </div>
      )}
    </div>
  );

  const renderContentTypeSelection = () => (
    <div className="section">
      <h2>🎨 内容类型选择</h2>
      <p>请选择您想要创建的内容类型：</p>
      <div className="options-grid">
        <button
          onClick={() => selectContentType('image')}
          className="option-button"
        >
          <span className="option-label">🖼️</span>
          <span className="option-description">生成图片</span>
        </button>
        <button
          onClick={() => selectContentType('video')}
          className="option-button"
        >
          <span className="option-label">🎬</span>
          <span className="option-description">生成视频</span>
        </button>
      </div>
      <div className="action-buttons">
        <button onClick={resetConversation} className="button secondary">
          重新开始
        </button>
      </div>
    </div>
  );

  const renderVideoDescription = () => (
    <div className="section">
      <h2>{conversationState.contentType === 'image' ? '🖼️ 图片描述' : '🎬 视频描述'}</h2>
      <p>请描述您想要创建的{conversationState.contentType === 'image' ? '图片' : '视频'}内容，越详细越好。例如：</p>
      <div className="example-description">
        <p>{conversationState.contentType === 'image' ? '示例：一张关于太空探索的科幻图片，展示宇航员在火星表面探索的场景，需要有壮观的火星地貌和宇航员的活动。' : '示例：一个关于太空探索的科幻视频，展示宇航员在火星表面探索的场景，需要有壮观的火星地貌和宇航员的活动。'}</p>
      </div>
      <div className="input-section">
        <textarea
          value={inputMessage}
          onChange={(e) => setInputMessage(e.target.value)}
          onKeyPress={handleKeyPress}
          placeholder={`请输入您的${conversationState.contentType === 'image' ? '图片' : '视频'}描述...`}
          className="message-input"
          rows={6}
          disabled={conversationState.isLoading}
        />
        <button
          onClick={handleSendMessage}
          className="send-button"
          disabled={inputMessage.trim() === '' || conversationState.isLoading}
        >
          {conversationState.isLoading ? '分析中...' : '开始分析'}
        </button>
      </div>
      <div className="action-buttons">
        <button onClick={resetConversation} className="button secondary">
          重新开始
        </button>
        <button onClick={() => setShowConfig(true)} className="button small">
          修改大模型配置
        </button>
      </div>
    </div>
  );

  const renderConversation = () => (
    <div className="section conversation-section">
      <div className="messages-container">
        {conversationState.conversationHistory.map((message, index) => (
          <div
            key={index}
            className={`message ${message.role}`}
          >
            <div className="message-content">
              {message.role === 'assistant' && (
                <div className="message-avatar assistant-avatar">
                  🤖
                </div>
              )}
              <div className="message-text">
                {message.content}
              </div>
              {message.role === 'user' && (
                <div className="message-avatar user-avatar">
                  👤
                </div>
              )}
            </div>
            <div className="message-timestamp">
              {new Date(message.timestamp).toLocaleTimeString()}
            </div>
          </div>
        ))}
        {conversationState.isLoading && (
          <div className="message assistant loading-message">
            <div className="message-content">
              <div className="message-avatar assistant-avatar">
                🤖
              </div>
              <div className="message-text loading-text">
                <span className="loading-dot"></span>
                <span className="loading-dot"></span>
                <span className="loading-dot"></span>
              </div>
            </div>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* 信息完整度和预览按钮 */}
      {infoCompleteness >= 50 && (
        <div className="info-completeness">
          <div className="completeness-bar">
            <div 
              className="completeness-fill" 
              style={{ width: `${infoCompleteness}%` }}
            ></div>
          </div>
          <p className="completeness-text">
            信息完整度: {infoCompleteness}% - 点击下方按钮查看概念预览
          </p>
          <button 
            className="preview-button"
            onClick={() => setShowPreview(true)}
          >
            查看概念预览
          </button>
        </div>
      )}

      <div className="input-section">
        <textarea
          value={inputMessage}
          onChange={(e) => setInputMessage(e.target.value)}
          onKeyPress={handleKeyPress}
          placeholder="请输入您的回答..."
          className="message-input"
          rows={3}
          disabled={conversationState.isLoading}
        />
        <button
          onClick={handleSendMessage}
          className="send-button"
          disabled={inputMessage.trim() === '' || conversationState.isLoading}
        >
          {conversationState.isLoading ? '处理中...' : '发送'}
        </button>
      </div>
    </div>
  );

  const renderFinalPrompt = () => {
    const lastAssistantMessage = conversationState.conversationHistory
      .filter(m => m.role === 'assistant')
      .pop();

    const promptContent = lastAssistantMessage?.content || '';

    return (
      <div className="section">
        <h2>{conversationState.contentType === 'image' ? '🖼️ 生成的图片 Prompt' : '🎬 生成的视频 Prompt'}</h2>
        <div className="prompt-output">
          <pre>{promptContent}</pre>
        </div>
        <div className="action-buttons">
          <button onClick={resetConversation} className="button secondary">
            重新开始
          </button>
          <button onClick={() => setShowConfig(true)} className="button small">
            修改大模型配置
          </button>
        </div>
      </div>
    );
  };

  const renderPreview = () => {
    return (
      <div className="section">
        <h2>{conversationState.contentType === 'image' ? '🖼️ 图片效果预览' : '🎬 视频效果预览'}</h2>
        <div className="canvas-preview-container">
          <div className="canvas-wrapper">
            <canvas 
              ref={canvasRef}
              className="preview-canvas-inline"
            />
          </div>
          <div className="preview-info-inline">
            <p className="preview-disclaimer">
              概念示意图，仅用于构图和氛围预览，不代表最终生成效果
            </p>
            <div className="preview-details">
              <h4>当前设置</h4>
              <ul>
                <li><strong>主体:</strong> {previewFields.subject}</li>
                <li><strong>环境:</strong> {previewFields.environment}</li>
                <li><strong>光线:</strong> {previewFields.lighting}</li>
                <li><strong>色调:</strong> {previewFields.colorTone}</li>
                <li><strong>镜头运动:</strong> {previewFields.cameraMovement}</li>
                <li><strong>氛围:</strong> {previewFields.mood}</li>
              </ul>
            </div>
          </div>
        </div>
        <div className="input-section">
          <textarea
            value={inputMessage}
            onChange={(e) => setInputMessage(e.target.value)}
            onKeyPress={handleKeyPress}
            placeholder="请输入您对预览效果的反馈..."
            className="message-input"
            rows={3}
            disabled={conversationState.isLoading}
          />
          <button
            onClick={handleSendMessage}
            className="send-button"
            disabled={inputMessage.trim() === '' || conversationState.isLoading}
          >
            {conversationState.isLoading ? '处理中...' : '提交反馈'}
          </button>
        </div>
      </div>
    );
  };

  return (
    <div className="app">
      <div className="container">
        {showConfig && renderConfigSection()}
        {!showConfig && conversationState.currentStep === 'user_type_selection' && renderUserTypeSelection()}
        {!showConfig && conversationState.currentStep === 'content_type_selection' && renderContentTypeSelection()}
        {!showConfig && conversationState.currentStep === 'video_description' && renderVideoDescription()}
        {!showConfig && conversationState.currentStep === 'conversation' && renderConversation()}
        {!showConfig && conversationState.currentStep === 'preview' && renderPreview()}
        {!showConfig && conversationState.currentStep === 'satisfaction_check' && renderConversation()}
        {!showConfig && conversationState.currentStep === 'prompt_generation' && renderFinalPrompt()}
      </div>
      
      {/* 内容概念预览组件 */}
      <VideoConceptPreview
        subject={previewFields.subject}
        environment={previewFields.environment}
        lighting={previewFields.lighting}
        colorTone={previewFields.colorTone}
        cameraMovement={previewFields.cameraMovement}
        mood={previewFields.mood}
        isVisible={showPreview}
        onClose={() => setShowPreview(false)}
      />
      
      <footer className="footer">
        <p>对话式 AI 内容 Prompt 构建助手 | 版本 2.0.0</p>
        {conversationState.userType && (
          <p className="user-type-indicator">
            当前模式：{conversationState.userType === 'beginner' ? '小白模式' : '专业模式'}
          </p>
        )}
        {conversationState.contentType && (
          <p className="content-type-indicator">
            内容类型：{conversationState.contentType === 'image' ? '图片' : '视频'}
          </p>
        )}
        {llmConfig.apiKey && (
          <p className="llm-platform-indicator">
            LLM 平台：{LLMService.getPlatforms().find(p => p.value === llmConfig.platform)?.label}
          </p>
        )}
      </footer>
    </div>
  )
}

export default App
