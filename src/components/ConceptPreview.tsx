import React, { useRef, useEffect, useState } from 'react';
import type { VideoPromptState } from '../types';

interface ConceptPreviewProps {
  promptState: VideoPromptState;
  isVisible: boolean;
}

const ConceptPreview: React.FC<ConceptPreviewProps> = ({ promptState, isVisible }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [animationId, setAnimationId] = useState<number | null>(null);

  const getColorFromTone = (colorTone: string | null): string => {
    switch (colorTone) {
      case '鲜艳多彩':
      case 'Vibrant and colorful':
        return '#FF6B6B';
      case '柔和淡雅':
      case 'Soft and subtle':
        return '#4ECDC4';
      case '黑白对比':
      case 'Black and white':
        return '#333333';
      case '单色调':
      case 'Monochromatic':
        return '#95A5A6';
      default:
        return '#3498DB';
    }
  };

  const getLightingIntensity = (lighting: string | null): number => {
    switch (lighting) {
      case '自然光':
      case 'Natural lighting':
        return 0.7;
      case '暖色调':
      case 'Warm tones':
        return 0.8;
      case '冷色调':
      case 'Cool tones':
        return 0.6;
      case '高对比度':
      case 'High contrast':
        return 0.9;
      default:
        return 0.7;
    }
  };

  const getAnimationSpeed = (mood: string | null): number => {
    switch (mood) {
      case '积极乐观':
      case 'Uplifting and positive':
        return 0.02;
      case '神秘悬疑':
      case 'Mysterious and suspenseful':
        return 0.005;
      case '温馨感人':
      case 'Warm and heartfelt':
        return 0.01;
      case '紧张刺激':
      case 'Tense and exciting':
        return 0.03;
      default:
        return 0.015;
    }
  };

  const getCameraMovementType = (cameraMovement: string | null): string => {
    switch (cameraMovement) {
      case '固定不动':
      case 'Static shot':
        return 'static';
      case '慢慢向前推进':
      case 'Slow dolly in':
        return 'dolly';
      case '快速移动':
      case 'Quick pan':
        return 'pan';
      case '环绕旋转':
      case 'Circular tracking':
        return 'orbit';
      default:
        return 'static';
    }
  };

  const getSubjectShape = (subject: string | null): string => {
    switch (subject) {
      case '人物故事':
      case 'Character-driven narrative':
        return 'human';
      case '自然风光':
      case 'Nature landscape':
        return 'nature';
      case '城市景观':
      case 'Urban scenery':
        return 'city';
      case '抽象概念':
      case 'Abstract concept':
        return 'abstract';
      default:
        return 'abstract';
    }
  };

  const getEnvironmentType = (environment: string | null): string => {
    switch (environment) {
      case '室内':
      case 'Indoor':
        return 'indoor';
      case '户外':
      case 'Outdoor':
        return 'outdoor';
      case '未来科幻':
      case 'Sci-fi future':
        return 'scifi';
      case '历史复古':
      case 'Historical period':
        return 'historical';
      default:
        return 'outdoor';
    }
  };

  const renderConcept = (ctx: CanvasRenderingContext2D, canvas: HTMLCanvasElement, time: number) => {
    const width = canvas.width;
    const height = canvas.height;

    // 清除画布
    ctx.clearRect(0, 0, width, height);

    // 获取参数
    const colorTone = getColorFromTone(promptState.color_tone);
    const lightingIntensity = getLightingIntensity(promptState.lighting);
    const animationSpeed = getAnimationSpeed(promptState.mood);
    const cameraMovement = getCameraMovementType(promptState.camera_movement);
    const subjectShape = getSubjectShape(promptState.subject);
    const environmentType = getEnvironmentType(promptState.environment);

    // 绘制背景
    const gradient = ctx.createLinearGradient(0, 0, width, height);
    gradient.addColorStop(0, colorTone + '40');
    gradient.addColorStop(1, colorTone + '10');
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, width, height);

    // 相机变换
    ctx.save();
    if (cameraMovement === 'pan') {
      const offset = Math.sin(time * animationSpeed) * 50;
      ctx.translate(offset, 0);
    } else if (cameraMovement === 'dolly') {
      const scale = 1 + Math.sin(time * animationSpeed) * 0.1;
      ctx.scale(scale, scale);
      ctx.translate(width * (1 - scale) / 2, height * (1 - scale) / 2);
    } else if (cameraMovement === 'orbit') {
      const angle = time * animationSpeed;
      ctx.translate(width / 2, height / 2);
      ctx.rotate(angle);
      ctx.translate(-width / 2, -height / 2);
    }

    // 绘制环境元素
    ctx.globalAlpha = lightingIntensity * 0.6;
    if (environmentType === 'indoor') {
      // 绘制室内环境
      ctx.fillStyle = '#333333';
      ctx.fillRect(50, 100, width - 100, height - 200);
      ctx.fillStyle = '#666666';
      ctx.fillRect(100, 150, width - 200, height - 300);
    } else if (environmentType === 'outdoor') {
      // 绘制户外环境
      ctx.fillStyle = '#27AE60';
      ctx.fillRect(0, height * 0.7, width, height * 0.3);
      ctx.fillStyle = '#F39C12';
      ctx.beginPath();
      ctx.arc(width * 0.8, height * 0.3, 50, 0, Math.PI * 2);
      ctx.fill();
    } else if (environmentType === 'scifi') {
      // 绘制科幻环境
      ctx.fillStyle = '#1E88E5';
      ctx.fillRect(0, 0, width, height);
      ctx.fillStyle = '#FFEB3B';
      for (let i = 0; i < 20; i++) {
        const x = Math.random() * width;
        const y = Math.random() * height;
        ctx.fillRect(x, y, 2, 2);
      }
    } else if (environmentType === 'historical') {
      // 绘制历史环境
      ctx.fillStyle = '#8B4513';
      ctx.fillRect(0, height * 0.7, width, height * 0.3);
      ctx.fillStyle = '#D7CCC8';
      ctx.fillRect(width * 0.3, height * 0.4, width * 0.4, height * 0.3);
    }

    // 绘制主体
    ctx.globalAlpha = lightingIntensity;
    ctx.fillStyle = colorTone;
    if (subjectShape === 'human') {
      // 绘制人物占位符
      ctx.beginPath();
      ctx.arc(width / 2, height / 2 - 30, 20, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillRect(width / 2 - 15, height / 2 - 10, 30, 60);
      ctx.fillRect(width / 2 - 25, height / 2 + 20, 20, 40);
      ctx.fillRect(width / 2 + 5, height / 2 + 20, 20, 40);
    } else if (subjectShape === 'nature') {
      // 绘制自然占位符
      ctx.beginPath();
      ctx.moveTo(width / 2, height / 2 - 50);
      ctx.lineTo(width / 2 - 50, height / 2 + 50);
      ctx.lineTo(width / 2 + 50, height / 2 + 50);
      ctx.closePath();
      ctx.fill();
    } else if (subjectShape === 'city') {
      // 绘制城市占位符
      ctx.fillRect(width / 2 - 60, height / 2 - 80, 20, 80);
      ctx.fillRect(width / 2 - 30, height / 2 - 100, 20, 100);
      ctx.fillRect(width / 2, height / 2 - 70, 20, 70);
      ctx.fillRect(width / 2 + 30, height / 2 - 90, 20, 90);
      ctx.fillRect(width / 2 + 60, height / 2 - 60, 20, 60);
    } else if (subjectShape === 'abstract') {
      // 绘制抽象占位符
      ctx.beginPath();
      ctx.arc(width / 2, height / 2, 40, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#FFFFFF';
      ctx.beginPath();
      ctx.arc(width / 2, height / 2, 20, 0, Math.PI * 2);
      ctx.fill();
    }

    // 绘制光线效果
    ctx.globalAlpha = lightingIntensity * 0.3;
    ctx.fillStyle = '#FFFFFF';
    ctx.beginPath();
    ctx.arc(width * 0.2, height * 0.2, 100, 0, Math.PI * 2);
    ctx.fill();

    // 恢复状态
    ctx.restore();
  };

  useEffect(() => {
    if (!isVisible || !canvasRef.current) return;

    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // 设置Canvas尺寸
    const resizeCanvas = () => {
      canvas.width = canvas.offsetWidth;
      canvas.height = canvas.offsetHeight;
    };

    resizeCanvas();
    window.addEventListener('resize', resizeCanvas);

    // 动画循环
    let startTime = Date.now();
    const animate = () => {
      const currentTime = Date.now();
      const elapsedTime = currentTime - startTime;
      renderConcept(ctx, canvas, elapsedTime);
      const id = requestAnimationFrame(animate);
      setAnimationId(id);
    };

    const id = requestAnimationFrame(animate);
    setAnimationId(id);

    return () => {
      window.removeEventListener('resize', resizeCanvas);
      if (animationId) {
        cancelAnimationFrame(animationId);
      }
      cancelAnimationFrame(id);
    };
  }, [isVisible, promptState, animationId]);

  if (!isVisible) return null;

  return (
    <div className="concept-preview">
      <div className="concept-preview-header">
        <h3>🎨 概念预览</h3>
        <p className="concept-preview-warning">概念示意图，仅用于构图和氛围预览，不代表最终生成效果</p>
      </div>
      <div className="concept-preview-canvas-container">
        <canvas ref={canvasRef} className="concept-preview-canvas"></canvas>
      </div>
      <div className="concept-preview-info">
        <p>基于当前收集的信息生成的视觉预览</p>
        <p>您可以继续调整参数以获得不同的视觉效果</p>
      </div>
    </div>
  );
};

export default ConceptPreview;
