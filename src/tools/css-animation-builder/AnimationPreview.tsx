import React, { useState, useId } from 'react';
import { Play, Pause, RotateCcw, Box, Circle, Sparkles } from 'lucide-react';
import { KeyframePoint, AnimationConfig } from './types';
import { generateKeyframesCss } from './animationLogic';

interface AnimationPreviewProps {
  config: AnimationConfig;
  keyframes: KeyframePoint[];
}

export const AnimationPreview: React.FC<AnimationPreviewProps> = ({ config, keyframes }) => {
  const [isPlaying, setIsPlaying] = useState<boolean>(true);
  const [speedMultiplier, setSpeedMultiplier] = useState<number>(1);
  const [shape, setShape] = useState<'card' | 'circle' | 'badge'>('card');
  const [animKey, setAnimKey] = useState<number>(0);
  const styleId = useId();

  const effectiveDuration = Math.max(0.1, config.duration / speedMultiplier);
  const timing =
    config.timingFunction === 'cubic-bezier' && config.cubicBezier
      ? `cubic-bezier(${config.cubicBezier})`
      : config.timingFunction;

  const keyframesCss = generateKeyframesCss(config.name, keyframes);

  const handleRestart = () => {
    setIsPlaying(false);
    setAnimKey((prev) => prev + 1);
    setTimeout(() => setIsPlaying(true), 30);
  };

  return (
    <div className="space-y-4 rounded-2xl border border-outline-variant bg-surface-container-low p-4">
      <style>{`
        ${keyframesCss}
        .anim-preview-${styleId} {
          animation-name: ${config.name};
          animation-duration: ${effectiveDuration}s;
          animation-timing-function: ${timing};
          animation-iteration-count: ${config.iterationCount};
          animation-direction: ${config.direction};
          animation-fill-mode: ${config.fillMode};
          animation-play-state: ${isPlaying ? 'running' : 'paused'};
        }
      `}</style>

      {/* Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => setIsPlaying(!isPlaying)}
            className="flex cursor-pointer items-center gap-1.5 rounded-lg bg-primary px-3 py-1.5 text-xs font-semibold text-on-primary shadow-xs transition-opacity hover:opacity-90"
          >
            {isPlaying ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
            <span>{isPlaying ? 'Pause' : 'Play'}</span>
          </button>
          <button
            type="button"
            onClick={handleRestart}
            className="cursor-pointer rounded-lg p-1.5 text-outline transition-colors hover:bg-surface-container hover:text-on-surface"
            title="Restart Animation"
          >
            <RotateCcw className="h-3.5 w-3.5" />
          </button>
        </div>

        {/* Speed Controls */}
        <div className="flex items-center gap-1 text-xs">
          <span className="mr-1 font-medium text-outline">Speed:</span>
          {[0.5, 1, 2].map((s) => (
            <button
              key={s}
              type="button"
              onClick={() => setSpeedMultiplier(s)}
              className={`cursor-pointer rounded px-2 py-0.5 text-[11px] font-semibold transition-colors ${
                speedMultiplier === s
                  ? 'bg-primary-container text-on-primary-container'
                  : 'text-outline hover:text-on-surface'
              }`}
            >
              {s}x
            </button>
          ))}
        </div>

        {/* Shape Switcher */}
        <div className="flex items-center gap-1 rounded-lg border border-outline-variant/60 bg-surface p-1 text-xs">
          <button
            type="button"
            onClick={() => setShape('card')}
            className={`cursor-pointer rounded p-1 ${shape === 'card' ? 'bg-surface-container text-primary' : 'text-outline'}`}
            title="Card"
          >
            <Box className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            onClick={() => setShape('circle')}
            className={`cursor-pointer rounded p-1 ${shape === 'circle' ? 'bg-surface-container text-primary' : 'text-outline'}`}
            title="Circle"
          >
            <Circle className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            onClick={() => setShape('badge')}
            className={`cursor-pointer rounded p-1 ${shape === 'badge' ? 'bg-surface-container text-primary' : 'text-outline'}`}
            title="Badge"
          >
            <Sparkles className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>

      {/* Stage */}
      <div className="relative flex h-64 w-full items-center justify-center overflow-hidden rounded-xl border border-outline-variant/60 bg-surface-container-lowest">
        <div
          key={animKey}
          className={`anim-preview-${styleId} flex items-center justify-center shadow-lg transition-colors will-change-transform select-none ${
            shape === 'card'
              ? 'h-28 w-36 rounded-2xl bg-gradient-to-tr from-primary to-indigo-500 p-3 text-center text-xs font-semibold text-white'
              : shape === 'circle'
                ? 'h-24 w-24 rounded-full bg-gradient-to-br from-primary via-purple-500 to-pink-500 text-xs font-bold text-white'
                : 'flex items-center gap-1.5 rounded-full bg-primary px-4 py-2 text-xs font-bold text-on-primary'
          }`}
        >
          {shape === 'card' && 'CSS Keyframe Stage'}
          {shape === 'circle' && 'Preview'}
          {shape === 'badge' && 'Active Tag'}
        </div>
      </div>
    </div>
  );
};
