'use client';

import { Player, PlayerRef } from '@remotion/player';
import { VideoComposition } from '@/remotion/VideoComposition';
import { useEditorStore } from '@/store/editorStore';
import { useEffect, useRef, useCallback, useState } from 'react';

export const VideoPlayer: React.FC = () => {
  const playerRef = useRef<PlayerRef>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const isInternalUpdate = useRef(false);
  const [playerSize, setPlayerSize] = useState({ width: 540, height: 960 });
  
  const {
    currentFrame,
    isPlaying,
    durationInFrames,
    fps,
    assets,
    setCurrentFrame,
    setIsPlaying,
  } = useEditorStore();

  // Calculate optimal player size based on available space
  useEffect(() => {
    const updateSize = () => {
      if (!containerRef.current) return;
      
      const container = containerRef.current;
      // Use all available space, minimal padding
      const containerWidth = container.clientWidth - 8;
      const containerHeight = container.clientHeight - 8;
      
      if (containerWidth <= 0 || containerHeight <= 0) return;
      
      // Aspect ratio 9:16 (portrait)
      const aspectRatio = 9 / 16;
      
      // Calculate optimal size that fits the container maintaining aspect ratio
      // We need to determine which dimension (width or height) is the limiting factor
      
      // Option 1: Use full width and calculate height
      const widthOption = {
        width: containerWidth,
        height: containerWidth / aspectRatio,
      };
      
      // Option 2: Use full height and calculate width
      const heightOption = {
        width: containerHeight * aspectRatio,
        height: containerHeight,
      };
      
      // Choose the option that fits both dimensions
      let width: number;
      let height: number;
      
      if (widthOption.height <= containerHeight) {
        // Width-based fits, use it
        width = widthOption.width;
        height = widthOption.height;
      } else {
        // Width-based doesn't fit, use height-based
        width = heightOption.width;
        height = heightOption.height;
      }
      
      // Double-check: ensure both dimensions fit
      if (width > containerWidth) {
        width = containerWidth;
        height = width / aspectRatio;
      }
      if (height > containerHeight) {
        height = containerHeight;
        width = height * aspectRatio;
      }
      
      // Final validation: ensure we have valid dimensions
      width = Math.max(1, Math.min(width, containerWidth));
      height = Math.max(1, Math.min(height, containerHeight));
      
      setPlayerSize({ width: Math.round(width), height: Math.round(height) });
    };
    
    // Initial update after a brief delay to ensure DOM is ready
    const timeoutId = setTimeout(updateSize, 10);
    
    // Update on window resize
    window.addEventListener('resize', updateSize);
    
    // Also use ResizeObserver for container size changes
    const container = containerRef.current;
    let resizeObserver: ResizeObserver | null = null;
    if (container) {
      resizeObserver = new ResizeObserver(updateSize);
      resizeObserver.observe(container);
    }
    
    return () => {
      clearTimeout(timeoutId);
      window.removeEventListener('resize', updateSize);
      if (resizeObserver && container) {
        resizeObserver.unobserve(container);
      }
    };
  }, []);

  // Sync Remotion Player with store (when timeline is clicked)
  useEffect(() => {
    if (playerRef.current && !isInternalUpdate.current) {
      const currentPlayerFrame = playerRef.current.getCurrentFrame();
      // Only seek if there's a significant difference (avoid micro-updates)
      if (Math.abs(currentPlayerFrame - currentFrame) > 2) {
        playerRef.current.seekTo(currentFrame);
      }
    }
    isInternalUpdate.current = false;
  }, [currentFrame]);

  // Sync play/pause state
  useEffect(() => {
    if (playerRef.current) {
      if (isPlaying) {
        playerRef.current.play();
      } else {
        playerRef.current.pause();
      }
    }
  }, [isPlaying]);

  // Handler for player time updates - sync store with player
  const handleTimeUpdate = useCallback((e: { frame: number }) => {
    isInternalUpdate.current = true;
    setCurrentFrame(e.frame);
  }, [setCurrentFrame]);

  // Poll player frame when playing to ensure smooth timeline sync
  useEffect(() => {
    if (!isPlaying || !playerRef.current) return;

    const interval = setInterval(() => {
      if (playerRef.current && isPlaying) {
        const frame = playerRef.current.getCurrentFrame();
        isInternalUpdate.current = true;
        setCurrentFrame(frame);
      }
    }, 1000 / fps / 2); // Update twice per frame for smoothness (every ~16ms at 30fps)

    return () => clearInterval(interval);
  }, [isPlaying, fps, setCurrentFrame]);

  // Pass assets from store to composition
  const compositionProps = {
    assets,
  };

  return (
    <div 
      ref={containerRef}
      className="w-full h-full bg-black flex items-center justify-center min-h-0 min-w-0"
      style={{ padding: '8px' }}
    >
      {/* Contenedor que usa todo el espacio disponible manteniendo aspecto 9:16 */}
      <div 
        className="relative"
        style={{
          width: `${playerSize.width}px`,
          height: `${playerSize.height}px`,
          flexShrink: 0,
        }}
      >
        <Player
          ref={playerRef}
          component={VideoComposition}
          durationInFrames={durationInFrames}
          fps={fps}
          compositionWidth={1080}
          compositionHeight={1920}
          controls
          style={{
            width: '100%',
            height: '100%',
            display: 'block',
          }}
          inputProps={compositionProps}
          clickToPlay={false}
          onTimeUpdate={handleTimeUpdate}
          onPlay={() => {
            isInternalUpdate.current = true;
            setIsPlaying(true);
          }}
          onPause={() => {
            isInternalUpdate.current = true;
            setIsPlaying(false);
          }}
        />
      </div>
    </div>
  );
};

