'use client';

import { useEditorStore } from '@/store/editorStore';
import { TimelineTrack } from './TimelineTrack';
import { Playhead } from './Playhead';
import { useMemo } from 'react';

export const TimelineContainer: React.FC = () => {
  const { durationInFrames, fps, currentFrame, assets, selectedAssetId, selectAsset } = useEditorStore();
  
  const durationInSeconds = durationInFrames / fps;
  const totalWidth = 1200; // Timeline width in pixels
  const pixelsPerSecond = totalWidth / durationInSeconds;

  // Build tracks from assets
  const tracks = useMemo(() => {
    const videoAssets = assets.filter((a) => a.type === 'video');
    const textAssets = assets.filter((a) => a.type === 'text').sort((a, b) => a.zIndex - b.zIndex);

    const trackList = [];

    // Video track
    if (videoAssets.length > 0) {
      trackList.push({
        id: 'video',
        name: 'Video',
        type: 'video' as const,
        clips: videoAssets.map((asset) => ({
          id: asset.id,
          startTime: asset.startFrame / fps,
          duration: (asset.endFrame - asset.startFrame) / fps,
          color: 'bg-blue-600',
          asset,
        })),
      });
    }

    // Text tracks (one per text asset)
    textAssets.forEach((asset, index) => {
      trackList.push({
        id: `text-${asset.id}`,
        name: `Text ${index + 1}`,
        type: 'text' as const,
        clips: [
          {
            id: asset.id,
            startTime: asset.startFrame / fps,
            duration: (asset.endFrame - asset.startFrame) / fps,
            color: 'bg-green-600',
            asset,
          },
        ],
      });
    });

    return trackList;
  }, [assets, fps]);

  return (
    <div className="w-full bg-gray-900 border-t border-gray-700">
      {/* Timeline Header */}
      <div className="h-8 bg-gray-800 border-b border-gray-700 flex items-center px-4 text-xs text-gray-400">
        <div className="w-32 font-medium">Tracks</div>
        <div className="flex-1 relative">
          {/* Time markers */}
          {Array.from({ length: Math.ceil(durationInSeconds) + 1 }).map((_, i) => (
            <div
              key={i}
              className="absolute border-l border-gray-700 text-gray-500 text-xs"
              style={{ left: `${(i * pixelsPerSecond)}px`, paddingLeft: '4px' }}
            >
              {i}s
            </div>
          ))}
        </div>
      </div>

      {/* Timeline Tracks */}
      <div className="relative" style={{ height: `${tracks.length * 64 + 2}px` }}>
        {/* Playhead */}
        <Playhead 
          currentFrame={currentFrame}
          fps={fps}
          pixelsPerSecond={pixelsPerSecond}
          totalHeight={tracks.length * 64}
        />

        {/* Tracks */}
        <div className="relative" data-timeline-container>
          {tracks.map((track, index) => (
            <TimelineTrack
              key={track.id}
              track={track}
              pixelsPerSecond={pixelsPerSecond}
              index={index}
              onClipClick={(assetId) => selectAsset(assetId)}
              selectedAssetId={selectedAssetId}
              trackAreaStart={128}
              minStartTime={0}
              maxEndTime={durationInSeconds}
            />
          ))}
        </div>
      </div>
    </div>
  );
};

