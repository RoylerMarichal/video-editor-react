'use client';

import { useRef, useCallback, useState, useEffect } from 'react';
import { useEditorStore } from '@/store/editorStore';
import { TimelineContainer } from './TimelineContainer';

export const InteractiveTimeline: React.FC = () => {
  const timelineRef = useRef<HTMLDivElement>(null);
  const [isDragging, setIsDragging] = useState(false);
  const { setCurrentFrame, fps, durationInFrames, setIsPlaying } = useEditorStore();

  const calculateFrameFromX = useCallback((clientX: number): number => {
    if (!timelineRef.current) return 0;

    const rect = timelineRef.current.getBoundingClientRect();
    const clickX = clientX - rect.left;
    
    // Calculate which track area was clicked (excluding the label area)
    const trackAreaStart = 128; // Width of track label
    if (clickX < trackAreaStart) return -1;

    const relativeX = clickX - trackAreaStart;
    const durationInSeconds = durationInFrames / fps;
    const totalWidth = 1200; // Timeline width in pixels
    const pixelsPerSecond = totalWidth / durationInSeconds;
    
    const clickedTime = relativeX / pixelsPerSecond;
    const clickedFrame = Math.floor(clickedTime * fps);
    
    // Clamp to valid range
    return Math.max(0, Math.min(clickedFrame, durationInFrames - 1));
  }, [fps, durationInFrames]);

  const handleMouseDown = useCallback((e: React.MouseEvent<HTMLDivElement>) => {
    // Check if the click is on a clip (don't interfere with clip dragging)
    const target = e.target as HTMLElement;
    if (target.closest('[data-draggable-clip]')) {
      return; // Let the clip handle it
    }
    
    const frame = calculateFrameFromX(e.clientX);
    if (frame >= 0) {
      setIsDragging(true);
      setCurrentFrame(frame);
      setIsPlaying(false);
    }
  }, [calculateFrameFromX, setCurrentFrame, setIsPlaying]);

  const handleMouseMove = useCallback((e: MouseEvent) => {
    if (isDragging) {
      const frame = calculateFrameFromX(e.clientX);
      if (frame >= 0) {
        setCurrentFrame(frame);
      }
    }
  }, [isDragging, calculateFrameFromX, setCurrentFrame]);

  const handleMouseUp = useCallback(() => {
    setIsDragging(false);
  }, []);

  useEffect(() => {
    if (isDragging) {
      window.addEventListener('mousemove', handleMouseMove);
      window.addEventListener('mouseup', handleMouseUp);
      return () => {
        window.removeEventListener('mousemove', handleMouseMove);
        window.removeEventListener('mouseup', handleMouseUp);
      };
    }
  }, [isDragging, handleMouseMove, handleMouseUp]);

  const handleClick = useCallback((e: React.MouseEvent<HTMLDivElement>) => {
    // Check if the click is on a clip (don't interfere with clip selection)
    const target = e.target as HTMLElement;
    if (target.closest('[data-draggable-clip]')) {
      return; // Let the clip handle it
    }
    
    // Only handle click if not dragging (to avoid double updates)
    if (!isDragging) {
      const frame = calculateFrameFromX(e.clientX);
      if (frame >= 0) {
        setCurrentFrame(frame);
        setIsPlaying(false);
      }
    }
  }, [isDragging, calculateFrameFromX, setCurrentFrame, setIsPlaying]);

  return (
    <div
      ref={timelineRef}
      onMouseDown={handleMouseDown}
      onClick={handleClick}
      className={`${isDragging ? 'cursor-grabbing' : 'cursor-pointer'} select-none`}
    >
      <TimelineContainer />
    </div>
  );
};

