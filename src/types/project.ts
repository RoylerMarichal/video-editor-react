// Tipos para la estructura del proyecto - Serializable para backend

export interface Position {
  x: number; // 0-1 (0 = left edge, 1 = right edge)
  y: number; // 0-1 (0 = top edge, 1 = bottom edge)
  // NOTE: Position system behavior:
  // - For videos: Full-size videos (1x1) at (0,0) position from top-left corner
  //   All other videos are centered on the position point (0.5, 0.5 = center of canvas)
  // - For text: Always centered on the position point (0.5, 0.5 = center of canvas)
  // RECOMMENDED: Use (0.5, 0.5) for center positioning to avoid issues
}

export interface Size {
  width: number; // 0-1 (0 = 0%, 1 = 100%)
  height: number; // 0-1 (0 = 0%, 1 = 100%)
}

export interface Color {
  r: number; // 0-255
  g: number; // 0-255
  b: number; // 0-255
  a: number; // 0-1
}

export interface TextStyle {
  fontFamily: string;
  fontSize: number; // en pixels
  fontWeight: 'normal' | 'bold' | '100' | '200' | '300' | '400' | '500' | '600' | '700' | '800' | '900';
  fontStyle: 'normal' | 'italic';
  color: Color;
  textAlign: 'left' | 'center' | 'right' | 'justify';
  textShadow?: {
    offsetX: number;
    offsetY: number;
    blur: number;
    color: Color;
  };
}

export interface Animation {
  type: 'fade' | 'slide' | 'none';
  durationInFrames: number; // duración de la animación
  easing?: 'linear' | 'ease-in' | 'ease-out' | 'ease-in-out';
}

export interface TextAsset {
  id: string;
  type: 'text';
  content: string;
  startFrame: number;
  endFrame: number;
  position: Position;
  style: TextStyle;
  animation: Animation;
  zIndex: number; // orden de capas
}

export interface VideoAsset {
  id: string;
  type: 'video';
  src?: string; // URL o path del video
  startFrame: number;
  endFrame: number;
  position: Position;
  size: Size;
  zIndex: number;
}

export type Asset = TextAsset | VideoAsset;

export interface ProjectData {
  id: string;
  name: string;
  durationInFrames: number;
  fps: number;
  width: number;
  height: number;
  assets: Asset[];
  metadata?: {
    createdAt: string;
    updatedAt: string;
    version: string;
  };
}

// Helper para convertir a formato JSON serializable
export const serializeProject = (project: ProjectData): string => {
  return JSON.stringify(project, null, 2);
};

// Helper para deserializar desde JSON
export const deserializeProject = (json: string): ProjectData => {
  return JSON.parse(json);
};

