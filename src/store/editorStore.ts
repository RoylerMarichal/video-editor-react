import { create } from 'zustand';
import { Asset, TextAsset, VideoAsset, ProjectData } from '@/types/project';

export interface EditorState {
  // Playback state
  currentFrame: number;
  isPlaying: boolean;
  durationInFrames: number;
  fps: number;
  
  // Project data
  assets: Asset[];
  selectedAssetId: string | null;
  
  // Playback actions
  setCurrentFrame: (frame: number) => void;
  setIsPlaying: (playing: boolean) => void;
  togglePlayPause: () => void;
  setDurationInFrames: (duration: number) => void;
  
  // Asset actions
  addAsset: (asset: Asset) => void;
  updateAsset: (id: string, updates: Partial<Asset>) => void;
  deleteAsset: (id: string) => void;
  selectAsset: (id: string | null) => void;
  duplicateAsset: (id: string) => void;
  
  // Text asset specific
  updateTextAsset: (id: string, updates: Partial<TextAsset>) => void;
  
  // Project actions
  loadProject: (project: ProjectData) => void;
  exportProject: () => ProjectData;
}

const defaultTextAsset: TextAsset = {
  id: 'text-1',
  type: 'text',
  content: 'Hello Remotion!',
  startFrame: 60, // 2 seconds at 30fps
  endFrame: 240, // 8 seconds at 30fps
  position: { x: 0.5, y: 0.5 }, // center
  style: {
    fontFamily: 'Arial, sans-serif',
    fontSize: 96,
    fontWeight: 'bold',
    fontStyle: 'normal',
    color: { r: 255, g: 255, b: 255, a: 1 },
    textAlign: 'center',
    textShadow: {
      offsetX: 4,
      offsetY: 4,
      blur: 8,
      color: { r: 0, g: 0, b: 0, a: 0.8 },
    },
  },
  animation: {
    type: 'fade',
    durationInFrames: 15,
    easing: 'ease-in-out',
  },
  zIndex: 1,
};

const defaultVideoAsset: VideoAsset = {
  id: 'video-1',
  type: 'video',
  src: undefined,
  startFrame: 0,
  endFrame: 300,
  position: { x: 0.5, y: 0.5 }, // Center position - works correctly with current rendering system
  size: { width: 1, height: 1 },
  zIndex: 0,
};

export const useEditorStore = create<EditorState>((set, get) => ({
  // Initial state
  currentFrame: 0,
  isPlaying: false,
  durationInFrames: 300, // 10 seconds at 30fps
  fps: 30,
  assets: [defaultVideoAsset, defaultTextAsset],
  selectedAssetId: null,
  
  // Playback actions
  setCurrentFrame: (frame) => set({ currentFrame: frame }),
  setIsPlaying: (playing) => set({ isPlaying: playing }),
  togglePlayPause: () => set((state) => ({ isPlaying: !state.isPlaying })),
  setDurationInFrames: (duration) => set({ durationInFrames: duration }),
  
  // Asset actions
  addAsset: (asset) => set((state) => ({ 
    assets: [...state.assets, asset],
    selectedAssetId: asset.id,
  })),
  
  updateAsset: (id, updates) => set((state) => ({
    assets: state.assets.map((asset) =>
      asset.id === id ? { ...asset, ...updates } : asset
    ),
  })),
  
  deleteAsset: (id) => set((state) => ({
    assets: state.assets.filter((asset) => asset.id !== id),
    selectedAssetId: state.selectedAssetId === id ? null : state.selectedAssetId,
  })),
  
  selectAsset: (id) => set({ selectedAssetId: id }),
  
  duplicateAsset: (id) => {
    const state = get();
    const asset = state.assets.find((a) => a.id === id);
    if (!asset) return;
    
    const duplicated = {
      ...asset,
      id: `${asset.id}-copy-${Date.now()}`,
    };
    
    set((s) => ({
      assets: [...s.assets, duplicated],
      selectedAssetId: duplicated.id,
    }));
  },
  
  // Text asset specific
  updateTextAsset: (id, updates) => {
    const state = get();
    const asset = state.assets.find((a) => a.id === id && a.type === 'text');
    if (!asset || asset.type !== 'text') return;
    
    const updated = {
      ...asset,
      ...updates,
      style: {
        ...asset.style,
        ...(updates.style || {}),
      },
      animation: {
        ...asset.animation,
        ...(updates.animation || {}),
      },
    } as TextAsset;
    
    set((s) => ({
      assets: s.assets.map((a) => (a.id === id ? updated : a)),
    }));
  },
  
  // Project actions
  loadProject: (project) => set({
    durationInFrames: project.durationInFrames,
    fps: project.fps,
    assets: project.assets,
    selectedAssetId: null,
  }),
  
  exportProject: () => {
    const state = get();
    return {
      id: `project-${Date.now()}`,
      name: 'My Video Project',
      durationInFrames: state.durationInFrames,
      fps: state.fps,
      width: 1080,
      height: 1920,
      assets: state.assets,
      metadata: {
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        version: '1.0.0',
      },
    };
  },
}));
