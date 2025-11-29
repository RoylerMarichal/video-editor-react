import { Composition } from 'remotion';
import { VideoComposition } from './VideoComposition';
import { Asset } from '@/types/project';

interface RemotionRootProps {
  defaultAssets?: Asset[];
}

export const RemotionRoot: React.FC<RemotionRootProps> = ({ defaultAssets = [] }) => {
  return (
    <>
      <Composition
        id="VideoComposition"
        component={VideoComposition}
        durationInFrames={300} // 10 seconds at 30fps
        fps={30}
        width={1080}
        height={1920}
        defaultProps={{
          assets: defaultAssets,
        }}
      />
    </>
  );
};

