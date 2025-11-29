'use client';

import { DraggableClip } from './DraggableClip';
import { Asset } from '@/types/project';

interface Clip {
  id: string;
  startTime: number;
  duration: number;
  color: string;
  asset?: Asset; // Reference to the asset object
}

interface Track {
  id: string;
  name: string;
  type: 'video' | 'text' | 'audio';
  clips: Clip[];
}

interface TimelineTrackProps {
  track: Track;
  pixelsPerSecond: number;
  index: number;
  onClipClick?: (assetId: string) => void;
  selectedAssetId?: string | null;
  trackAreaStart: number;
  minStartTime: number;
  maxEndTime: number;
}

export const TimelineTrack: React.FC<TimelineTrackProps> = ({
  track,
  pixelsPerSecond,
  index,
  onClipClick,
  selectedAssetId,
  trackAreaStart,
  minStartTime,
  maxEndTime,
}) => {
  return (
    <div
      className="relative border-b border-gray-700 flex items-center"
      style={{ height: '64px' }}
    >
      {/* Track Label */}
      <div className="w-32 bg-gray-800 border-r border-gray-700 h-full flex items-center px-4 text-sm text-gray-300 font-medium">
        <div className="flex items-center gap-2">
          <div className={`w-2 h-2 rounded ${
            track.type === 'video' ? 'bg-blue-500' : 'bg-green-500'
          }`} />
          {track.name}
        </div>
      </div>

      {/* Track Content Area */}
      <div className="flex-1 relative h-full bg-gray-850 overflow-hidden">
        {track.clips.map((clip) => {
          const isSelected = selectedAssetId === clip.id;
          if (!clip.asset) return null;

          return (
            <DraggableClip
              key={clip.id}
              clipId={clip.id}
              asset={clip.asset}
              startTime={clip.startTime}
              duration={clip.duration}
              pixelsPerSecond={pixelsPerSecond}
              color={clip.color}
              isSelected={isSelected}
              onSelect={(id) => onClipClick?.(id)}
              trackAreaStart={trackAreaStart}
              minStartTime={minStartTime}
              maxEndTime={maxEndTime}
            >
              <span 
                className="truncate px-2" 
                title={track.type === 'text' && clip.asset && clip.asset.type === 'text' ? clip.asset.content : ''}
              >
                {track.type === 'text' && clip.asset && clip.asset.type === 'text' && clip.asset.content
                  ? clip.asset.content.substring(0, 15) + (clip.asset.content.length > 15 ? '...' : '')
                  : `${clip.duration.toFixed(1)}s`}
              </span>
            </DraggableClip>
          );
        })}
      </div>
    </div>
  );
};

