'use client';

import { useState, useRef, useCallback, useEffect } from 'react';
import { useEditorStore } from '@/store/editorStore';
import { Asset } from '@/types/project';

interface DraggableClipProps {
  clipId: string;
  asset: Asset;
  startTime: number; // in seconds
  duration: number; // in seconds
  pixelsPerSecond: number;
  color: string;
  isSelected: boolean;
  onSelect: (id: string) => void;
  trackAreaStart: number; // Offset for track label width
  minStartTime: number;
  maxEndTime: number;
  children: React.ReactNode;
}

type ResizeHandle = 'left' | 'right' | null;

export const DraggableClip: React.FC<DraggableClipProps> = ({
  clipId,
  asset,
  startTime,
  duration,
  pixelsPerSecond,
  color,
  isSelected,
  onSelect,
  trackAreaStart,
  minStartTime,
  maxEndTime,
  children,
}) => {
  const [isDragging, setIsDragging] = useState(false);
  const [isResizing, setIsResizing] = useState<ResizeHandle>(null);
  const [dragOffset, setDragOffset] = useState(0);
  const clipRef = useRef<HTMLDivElement>(null);
  const { updateAsset, fps } = useEditorStore();
  
  const MIN_DURATION = 0.1; // Minimum duration in seconds (3 frames at 30fps)

  const handleMouseDown = useCallback((e: React.MouseEvent) => {
    e.stopPropagation(); // Prevent timeline drag
    
    if (!clipRef.current) return;
    
    // Check if clicking on a resize handle (check target and its parent)
    const target = e.target as HTMLElement;
    const resizeHandle = target.closest('[data-resize-handle]') as HTMLElement;
    if (resizeHandle) {
      const handle = resizeHandle.getAttribute('data-resize-handle') as ResizeHandle;
      e.preventDefault(); // Prevent default behavior
      setIsResizing(handle);
      onSelect(clipId);
      return;
    }
    
    // Get the timeline container
    const timelineContainer = clipRef.current.closest('[data-timeline-container]');
    if (!timelineContainer) return;
    
    const timelineRect = timelineContainer.getBoundingClientRect();
    const clipRect = clipRef.current.getBoundingClientRect();
    
    // Calculate offset from mouse position to the clip's left edge
    const mouseX = e.clientX - timelineRect.left;
    const clipStartX = clipRect.left - timelineRect.left;
    const offset = mouseX - clipStartX;
    
    setDragOffset(offset);
    setIsDragging(true);
    onSelect(clipId);
  }, [clipId, onSelect]);

  const handleMouseMove = useCallback((e: MouseEvent) => {
    if (!clipRef.current) return;

    const timelineContainer = clipRef.current.closest('[data-timeline-container]');
    if (!timelineContainer) return;

    const timelineRect = timelineContainer.getBoundingClientRect();
    const mouseX = e.clientX - timelineRect.left;
    const relativeX = mouseX - trackAreaStart;
    const mouseTime = relativeX / pixelsPerSecond;

    // Handle resizing
    if (isResizing) {
      if (isResizing === 'left') {
        // Resize from left edge
        const newStartTime = Math.max(
          minStartTime,
          Math.min(mouseTime, startTime + duration - MIN_DURATION)
        );
        const newDuration = startTime + duration - newStartTime;
        const newStartFrame = Math.floor(newStartTime * fps);
        const newEndFrame = Math.floor((newStartTime + newDuration) * fps);
        
        updateAsset(clipId, {
          startFrame: newStartFrame,
          endFrame: newEndFrame,
        });
      } else if (isResizing === 'right') {
        // Resize from right edge
        const newEndTime = Math.min(
          maxEndTime,
          Math.max(mouseTime, startTime + MIN_DURATION)
        );
        const newDuration = newEndTime - startTime;
        const newStartFrame = Math.floor(startTime * fps);
        const newEndFrame = Math.floor(newEndTime * fps);
        
        updateAsset(clipId, {
          startFrame: newStartFrame,
          endFrame: newEndFrame,
        });
      }
      return;
    }

    // Handle dragging
    if (!isDragging) return;
    
    // Calculate new start time
    const newStartTime = mouseTime - (dragOffset / pixelsPerSecond);
    
    // Clamp to valid range
    const clampedStartTime = Math.max(
      minStartTime,
      Math.min(newStartTime, maxEndTime - duration)
    );
    
    // Calculate new frames
    const newStartFrame = Math.floor(clampedStartTime * fps);
    const newEndFrame = Math.floor((clampedStartTime + duration) * fps);
    
    // Update asset
    updateAsset(clipId, {
      startFrame: newStartFrame,
      endFrame: newEndFrame,
    });
  }, [isDragging, isResizing, dragOffset, pixelsPerSecond, fps, duration, startTime, clipId, updateAsset, trackAreaStart, minStartTime, maxEndTime, MIN_DURATION]);

  const handleMouseUp = useCallback(() => {
    setIsDragging(false);
    setIsResizing(null);
    setDragOffset(0);
  }, []);

  useEffect(() => {
    if (isDragging || isResizing) {
      window.addEventListener('mousemove', handleMouseMove);
      window.addEventListener('mouseup', handleMouseUp);
      return () => {
        window.removeEventListener('mousemove', handleMouseMove);
        window.removeEventListener('mouseup', handleMouseUp);
      };
    }
  }, [isDragging, isResizing, handleMouseMove, handleMouseUp]);

  const leftPosition = startTime * pixelsPerSecond;

  return (
    <div
      ref={clipRef}
      data-draggable-clip
      onMouseDown={handleMouseDown}
      className={`absolute ${color} rounded border h-12 top-1/2 -translate-y-1/2 flex items-center justify-center text-white text-xs font-medium shadow-lg hover:opacity-90 transition-opacity ${
        isSelected ? 'border-yellow-400 ring-2 ring-yellow-400 z-20' : 'border-gray-600 z-10'
      } ${isDragging || isResizing ? 'opacity-80' : ''}`}
      style={{
        left: `${leftPosition}px`,
        width: `${duration * pixelsPerSecond}px`,
        minWidth: '40px',
      }}
    >
      {/* Resize Handles - only show when selected */}
      {isSelected && (
        <>
          {/* Left resize handle */}
          <div
            data-resize-handle="left"
            onMouseDown={(e) => {
              e.stopPropagation();
              setIsResizing('left');
              onSelect(clipId);
            }}
            className="absolute left-0 top-0 bottom-0 w-3 cursor-ew-resize hover:bg-white/40 transition-colors z-30 group pointer-events-auto"
            style={{ borderTopLeftRadius: '0.25rem', borderBottomLeftRadius: '0.25rem' }}
            title="Redimensionar inicio"
          >
            <div className="absolute left-0.5 top-1/2 -translate-y-1/2 w-1 h-6 bg-white/60 rounded group-hover:bg-white/90 transition-colors pointer-events-none" />
          </div>
          
          {/* Right resize handle */}
          <div
            data-resize-handle="right"
            onMouseDown={(e) => {
              e.stopPropagation();
              setIsResizing('right');
              onSelect(clipId);
            }}
            className="absolute right-0 top-0 bottom-0 w-3 cursor-ew-resize hover:bg-white/40 transition-colors z-30 group pointer-events-auto"
            style={{ borderTopRightRadius: '0.25rem', borderBottomRightRadius: '0.25rem' }}
            title="Redimensionar fin"
          >
            <div className="absolute right-0.5 top-1/2 -translate-y-1/2 w-1 h-6 bg-white/60 rounded group-hover:bg-white/90 transition-colors pointer-events-none" />
          </div>
        </>
      )}
      
      {/* Content - only show cursor-move when not resizing */}
      <div className={`flex-1 flex items-center justify-center ${isResizing ? '' : 'cursor-move'}`}>
        {children}
      </div>
    </div>
  );
};

