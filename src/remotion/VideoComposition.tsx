import { useVideoConfig, useCurrentFrame, interpolate, AbsoluteFill, Video } from 'remotion';
import { useEffect, useState, useMemo } from 'react';
import { Asset, TextAsset } from '@/types/project';

interface VideoCompositionProps {
  assets: Asset[];
}

export const VideoComposition: React.FC<VideoCompositionProps> = ({ assets }) => {
  const { fps, durationInFrames } = useVideoConfig();
  const frame = useCurrentFrame();
  const [hasVideo, setHasVideo] = useState(false);

  // Separate assets by type
  const videoAssets = useMemo(() => {
    return assets.filter((a) => a.type === 'video') as Extract<Asset, { type: 'video' }>[];
  }, [assets]);

  const textAssets = useMemo(() => {
    return assets
      .filter((a) => a.type === 'text')
      .sort((a, b) => (a as TextAsset).zIndex - (b as TextAsset).zIndex) as TextAsset[];
  }, [assets]);

  // Check if any video is available
  const videoSrc = videoAssets[0]?.src;

  useEffect(() => {
    if (videoSrc) {
      const video = document.createElement('video');
      video.src = videoSrc;
      video.addEventListener('loadeddata', () => setHasVideo(true));
      video.addEventListener('error', () => setHasVideo(false));
    } else {
      setHasVideo(false);
    }
  }, [videoSrc]);

  // Background gradient animation based on frame
  const backgroundHue = interpolate(
    frame,
    [0, durationInFrames],
    [200, 300],
    {
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp',
    }
  );

  const renderTextAsset = (asset: TextAsset) => {
    const isVisible = frame >= asset.startFrame && frame <= asset.endFrame;
    if (!isVisible) return null;

    // Calculate animation values
    let opacity = 1;
    let translateY = 0;
    let translateX = 0;

    if (asset.animation.type === 'fade') {
      const fadeInEnd = asset.startFrame + asset.animation.durationInFrames;
      const fadeOutStart = asset.endFrame - asset.animation.durationInFrames;
      
      if (frame < fadeInEnd) {
        opacity = interpolate(
          frame,
          [asset.startFrame, fadeInEnd],
          [0, 1],
          { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }
        );
      } else if (frame > fadeOutStart) {
        opacity = interpolate(
          frame,
          [fadeOutStart, asset.endFrame],
          [1, 0],
          { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }
        );
      }

      // Slide animation
      if (frame < fadeInEnd) {
        translateY = interpolate(
          frame,
          [asset.startFrame, fadeInEnd],
          [50, 0],
          { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }
        );
      }
    }

    // Convert position from 0-1 to pixels
    const x = asset.position.x * 100; // percentage
    const y = asset.position.y * 100; // percentage

    // Build text shadow CSS
    const textShadow = asset.style.textShadow
      ? `${asset.style.textShadow.offsetX}px ${asset.style.textShadow.offsetY}px ${asset.style.textShadow.blur}px rgba(${asset.style.textShadow.color.r}, ${asset.style.textShadow.color.g}, ${asset.style.textShadow.color.b}, ${asset.style.textShadow.color.a})`
      : 'none';

    return (
      <AbsoluteFill
        key={asset.id}
        className="flex items-center justify-center"
        style={{
          opacity,
          transform: `translate(${translateX}px, ${translateY}px)`,
          zIndex: asset.zIndex,
        }}
      >
        <div
          style={{
            position: 'absolute',
            left: `${x}%`,
            top: `${y}%`,
            transform: 'translate(-50%, -50%)',
            color: `rgba(${asset.style.color.r}, ${asset.style.color.g}, ${asset.style.color.b}, ${asset.style.color.a})`,
            fontFamily: asset.style.fontFamily,
            fontSize: asset.style.fontSize,
            fontWeight: asset.style.fontWeight,
            fontStyle: asset.style.fontStyle,
            textAlign: asset.style.textAlign,
            textShadow,
            maxWidth: '90%',
            wordWrap: 'break-word',
            whiteSpace: 'pre-wrap',
          }}
        >
          {asset.content}
        </div>
      </AbsoluteFill>
    );
  };

  return (
    <AbsoluteFill className="bg-black">
      {/* Video Layer - Background */}
      {videoAssets.map((videoAsset) => {
        const isVisible = frame >= videoAsset.startFrame && frame <= videoAsset.endFrame;
        if (!isVisible) return null;

        const x = videoAsset.position.x * 100;
        const y = videoAsset.position.y * 100;
        const width = videoAsset.size.width * 100;
        const height = videoAsset.size.height * 100;

        return (
          <AbsoluteFill
            key={videoAsset.id}
            style={{
              left: `${x}%`,
              top: `${y}%`,
              width: `${width}%`,
              height: `${height}%`,
              transform: 'translate(-50%, -50%)',
              zIndex: videoAsset.zIndex,
            }}
          >
            {hasVideo && videoAsset.src ? (
              <Video
                src={videoAsset.src}
                startFrom={videoAsset.startFrame}
                endAt={videoAsset.endFrame}
                className="w-full h-full object-cover"
              />
            ) : (
              <div
                className="w-full h-full flex items-center justify-center"
                style={{
                  background: `linear-gradient(135deg, hsl(${backgroundHue}, 70%, 20%) 0%, hsl(${backgroundHue + 60}, 70%, 10%) 100%)`,
                }}
              >
                <div className="text-white/20 text-4xl font-light">
                  {Math.floor(frame / fps).toFixed(1)}s
                </div>
              </div>
            )}
          </AbsoluteFill>
        );
      })}

      {/* Text Layers */}
      {textAssets.map((asset) => renderTextAsset(asset))}
    </AbsoluteFill>
  );
};
