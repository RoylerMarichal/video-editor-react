'use client';

interface PlayheadProps {
  currentFrame: number;
  fps: number;
  pixelsPerSecond: number;
  totalHeight: number;
}

export const Playhead: React.FC<PlayheadProps> = ({
  currentFrame,
  fps,
  pixelsPerSecond,
  totalHeight,
}) => {
  const currentTimeInSeconds = currentFrame / fps;
  const leftPosition = currentTimeInSeconds * pixelsPerSecond;

  return (
    <div
      className="absolute top-0 bottom-0 pointer-events-none z-10"
      style={{
        left: `${leftPosition}px`,
        transform: 'translateX(-1px)',
      }}
    >
      {/* Playhead Line */}
      <div
        className="absolute w-0.5 bg-red-500 h-full shadow-lg"
        style={{
          boxShadow: '0 0 4px rgba(239, 68, 68, 0.8)',
        }}
      />
      
      {/* Playhead Handle */}
      <div
        className="absolute top-0 -translate-x-1/2 w-3 h-3 bg-red-500 rounded-full border-2 border-white shadow-lg"
        style={{
          left: '1px',
        }}
      />
    </div>
  );
};

