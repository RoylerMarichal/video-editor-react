// Type definitions for Remotion in Next.js
declare module '@remotion/player' {
  export interface PlayerRef {
    play: () => void;
    pause: () => void;
    seekTo: (frame: number) => void;
    getCurrentFrame: () => number;
  }
  
  export interface PlayerProps {
    component: React.ComponentType<any>;
    durationInFrames: number;
    fps: number;
    compositionWidth: number;
    compositionHeight: number;
    controls?: boolean;
    style?: React.CSSProperties;
    inputProps?: any;
    clickToPlay?: boolean;
    ref?: React.Ref<PlayerRef>;
    onTimeUpdate?: (e: { frame: number }) => void;
    onPlay?: () => void;
    onPause?: () => void;
  }
  
  export const Player: React.FC<PlayerProps>;
}

