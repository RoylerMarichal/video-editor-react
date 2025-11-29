'use client';

import { Player, PlayerRef } from '@remotion/player';
import { VideoComposition } from '@/remotion/VideoComposition';
import { useEditorStore } from '@/store/editorStore';
import { useEffect, useRef, useCallback } from 'react';

export const VideoPlayer: React.FC = () => {
  const playerRef = useRef<PlayerRef>(null);
  const isInternalUpdate = useRef(false);
  const {
    currentFrame,
    isPlaying,
    durationInFrames,
    fps,
    assets,
    setCurrentFrame,
    setIsPlaying,
  } = useEditorStore();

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

  // Pass assets from store to composition
  const compositionProps = {
    assets,
  };

  return (
    <div className="w-full bg-black flex items-center justify-center p-8">
      <div className="relative" style={{ width: '540px', height: '960px' }}>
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

