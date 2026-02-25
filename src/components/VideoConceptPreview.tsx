import { useRef, useEffect, useState } from 'react';

interface VideoConceptPreviewProps {
  subject?: string;
  environment?: string;
  lighting?: string;
  colorTone?: string;
  cameraMovement?: string;
  mood?: string;
  isVisible: boolean;
  onClose: () => void;
}

const VideoConceptPreview: React.FC<VideoConceptPreviewProps> = ({
  subject = 'abstract',
  environment = 'outdoor',
  lighting = 'natural',
  colorTone = 'neutral',
  cameraMovement = 'static',
  mood = 'calm',
  isVisible,
  onClose
}) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const animationRef = useRef<number | undefined>(undefined);
  const [time, setTime] = useState(0);

  // 字段映射逻辑
  const getBackgroundSpeed = () => {
    switch (mood) {
      case 'fast':
      case 'energetic':
        return 0.03;
      case 'slow':
      case 'calm':
        return 0.005;
      default:
        return 0.01;
    }
  };

  const getLightingIntensity = () => {
    switch (lighting) {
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

  const getBackgroundColor = () => {
    switch (colorTone) {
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

  const getSubjectShape = () => {
    switch (subject) {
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
    switch (environment) {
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

  // 渲染函数
  const renderScene = (ctx: CanvasRenderingContext2D, width: number, height: number, currentTime: number) => {
    // 清空画布
    ctx.clearRect(0, 0, width, height);

    // 绘制背景
    const bgColor = getBackgroundColor();
    const lightingIntensity = getLightingIntensity();
    ctx.fillStyle = `rgba(${bgColor.r * lightingIntensity}, ${bgColor.g * lightingIntensity}, ${bgColor.b * lightingIntensity}, 1)`;
    ctx.fillRect(0, 0, width, height);

    // 计算相机位置
    let cameraX = 0;
    let cameraY = 0;
    let cameraZoom = 1;

    switch (cameraMovement) {
      case 'pan':
        cameraX = Math.sin(currentTime * 0.001) * width * 0.2;
        break;
      case 'dolly':
        cameraZoom = 1 + Math.sin(currentTime * 0.0005) * 0.3;
        break;
      case 'orbit':
        cameraX = Math.cos(currentTime * 0.001) * width * 0.1;
        cameraY = Math.sin(currentTime * 0.001) * height * 0.1;
        break;
      case 'static':
      default:
        break;
    }

    // 绘制环境
    const environmentType = getEnvironmentType();
    drawEnvironment(ctx, width, height, environmentType, currentTime);

    // 绘制主体
    const subjectShape = getSubjectShape();
    ctx.save();
    ctx.translate(width / 2 + cameraX, height / 2 + cameraY);
    ctx.scale(cameraZoom, cameraZoom);
    drawSubject(ctx, 100, 100, subjectShape);
    ctx.restore();

    // 绘制光线效果
    drawLightingEffects(ctx, width, height, lighting, currentTime);
  };

  // 绘制环境
  const drawEnvironment = (ctx: CanvasRenderingContext2D, width: number, height: number, type: string, time: number) => {
    switch (type) {
      case 'room':
        // 绘制简单的房间
        ctx.fillStyle = 'rgba(200, 200, 200, 0.5)';
        ctx.fillRect(50, height - 200, width - 100, 150);
        ctx.fillRect(50, height - 200, 20, height);
        ctx.fillRect(width - 70, height - 200, 20, height);
        break;
      case 'field':
        // 绘制简单的田野
        ctx.fillStyle = 'rgba(100, 150, 100, 0.3)';
        ctx.fillRect(0, height - 100, width, 100);
        // 绘制远处的山丘
        ctx.fillStyle = 'rgba(120, 100, 80, 0.5)';
        ctx.beginPath();
        ctx.moveTo(0, height - 150);
        ctx.quadraticCurveTo(width / 2, height - 250, width, height - 150);
        ctx.fill();
        break;
      case 'space':
        // 绘制简单的太空背景
        ctx.fillStyle = 'rgba(10, 10, 30, 1)';
        ctx.fillRect(0, 0, width, height);
        // 绘制星星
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
        // 绘制简单的古代场景
        ctx.fillStyle = 'rgba(180, 150, 100, 0.3)';
        ctx.fillRect(0, height - 100, width, 100);
        // 绘制金字塔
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

  // 绘制主体
  const drawSubject = (ctx: CanvasRenderingContext2D, width: number, height: number, shape: string) => {
    switch (shape) {
      case 'human':
        // 绘制简单的人形
        ctx.fillStyle = 'rgba(100, 150, 200, 0.8)';
        // 头部
        ctx.beginPath();
        ctx.arc(width / 2, height / 4, 15, 0, Math.PI * 2);
        ctx.fill();
        // 身体
        ctx.fillRect(width / 2 - 10, height / 4 + 15, 20, 40);
        // 四肢
        ctx.fillRect(width / 2 - 15, height / 4 + 20, 10, 30);
        ctx.fillRect(width / 2 + 5, height / 4 + 20, 10, 30);
        ctx.fillRect(width / 2 - 10, height / 4 + 55, 10, 20);
        ctx.fillRect(width / 2 + 0, height / 4 + 55, 10, 20);
        break;
      case 'tree':
        // 绘制简单的树
        // 树干
        ctx.fillStyle = 'rgba(100, 60, 30, 0.8)';
        ctx.fillRect(width / 2 - 10, height / 2, 20, 40);
        // 树冠
        ctx.fillStyle = 'rgba(60, 120, 60, 0.8)';
        ctx.beginPath();
        ctx.arc(width / 2, height / 2, 30, 0, Math.PI * 2);
        ctx.fill();
        break;
      case 'building':
        // 绘制简单的建筑
        ctx.fillStyle = 'rgba(150, 150, 150, 0.8)';
        ctx.fillRect(width / 2 - 25, height / 2 - 40, 50, 80);
        // 窗户
        ctx.fillStyle = 'rgba(200, 200, 255, 0.6)';
        for (let i = 0; i < 3; i++) {
          for (let j = 0; j < 2; j++) {
            ctx.fillRect(width / 2 - 20 + j * 25, height / 2 - 30 + i * 20, 10, 10);
          }
        }
        break;
      case 'circle':
      default:
        // 绘制简单的圆形
        ctx.fillStyle = 'rgba(100, 100, 200, 0.8)';
        ctx.beginPath();
        ctx.arc(width / 2, height / 2, 30, 0, Math.PI * 2);
        ctx.fill();
        break;
    }
  };

  // 绘制光线效果
  const drawLightingEffects = (ctx: CanvasRenderingContext2D, width: number, height: number, lighting: string, time: number) => {
    switch (lighting) {
      case 'bright':
      case 'high-key':
        // 绘制明亮的光线效果
        ctx.fillStyle = 'rgba(255, 255, 255, 0.1)';
        ctx.beginPath();
        ctx.arc(width * 0.7, height * 0.3, 200, 0, Math.PI * 2);
        ctx.fill();
        break;
      case 'dim':
      case 'low-key':
        // 绘制昏暗的光线效果
        ctx.fillStyle = 'rgba(0, 0, 0, 0.3)';
        ctx.fillRect(0, 0, width * 0.3, height);
        ctx.fillRect(width * 0.7, 0, width * 0.3, height);
        break;
      case 'natural':
        // 绘制自然的光线效果
        ctx.fillStyle = 'rgba(255, 255, 220, 0.05)';
        ctx.beginPath();
        ctx.arc(width * 0.8, height * 0.2, 150, 0, Math.PI * 2);
        ctx.fill();
        break;
      default:
        break;
    }
  };

  // 动画循环
  useEffect(() => {
    if (!isVisible || !canvasRef.current) return;

    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // 设置画布尺寸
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
        renderScene(ctx, canvas.width, canvas.height, timestamp);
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
  }, [isVisible, subject, environment, lighting, colorTone, cameraMovement, mood]);

  if (!isVisible) return null;

  return (
    <div className="preview-overlay">
      <div className="preview-container">
        <div className="preview-header">
          <h3>🎨 视频概念预览</h3>
          <button className="preview-close-button" onClick={onClose}>×</button>
        </div>
        
        <div className="preview-content">
          <div className="canvas-container">
            <canvas ref={canvasRef} className="preview-canvas" />
          </div>
          
          <div className="preview-info">
            <p className="preview-disclaimer">
              概念示意图，仅用于构图和氛围预览，不代表最终生成效果
            </p>
            
            <div className="preview-details">
              <h4>当前设置</h4>
              <ul>
                <li><strong>主体:</strong> {subject}</li>
                <li><strong>环境:</strong> {environment}</li>
                <li><strong>光线:</strong> {lighting}</li>
                <li><strong>色调:</strong> {colorTone}</li>
                <li><strong>镜头运动:</strong> {cameraMovement}</li>
                <li><strong>氛围:</strong> {mood}</li>
              </ul>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default VideoConceptPreview;