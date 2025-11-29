'use client';

import { VideoAsset } from '@/types/project';
import { useEditorStore } from '@/store/editorStore';
import { useCallback, useRef, useState } from 'react';

interface VideoAssetEditorProps {
  asset: VideoAsset;
}

export const VideoAssetEditor: React.FC<VideoAssetEditorProps> = ({ asset }) => {
  const { updateAsset, fps } = useEditorStore();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [isUploading, setIsUploading] = useState(false);

  const updateVideoSrc = useCallback((src: string) => {
    updateAsset(asset.id, { src });
  }, [asset.id, updateAsset]);

  const handleFileSelect = useCallback(async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Validate file type
    if (!file.type.startsWith('video/')) {
      alert('Por favor selecciona un archivo de video válido');
      return;
    }

    setIsUploading(true);
    
    try {
      // Create object URL for local preview
      const objectUrl = URL.createObjectURL(file);
      updateVideoSrc(objectUrl);
      
      // In a real app, you would upload to a server here
      // For now, we'll use the object URL for local preview
    } catch (error) {
      console.error('Error loading video:', error);
      alert('Error al cargar el video');
    } finally {
      setIsUploading(false);
      // Reset input so same file can be selected again
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    }
  }, [updateVideoSrc]);

  const updateTiming = useCallback((startFrame?: number, endFrame?: number) => {
    updateAsset(asset.id, {
      startFrame: startFrame ?? asset.startFrame,
      endFrame: endFrame ?? asset.endFrame,
    });
  }, [asset.id, asset.startFrame, asset.endFrame, updateAsset]);

  const updatePosition = useCallback((x?: number, y?: number) => {
    updateAsset(asset.id, {
      position: {
        x: x ?? asset.position.x,
        y: y ?? asset.position.y,
      },
    });
  }, [asset.id, asset.position, updateAsset]);

  const updateSize = useCallback((width?: number, height?: number) => {
    updateAsset(asset.id, {
      size: {
        width: width ?? asset.size.width,
        height: height ?? asset.size.height,
      },
    });
  }, [asset.id, asset.size, updateAsset]);

  return (
    <div className="space-y-4">
      {/* Video Source */}
      <div>
        <label className="block text-sm font-medium text-gray-300 mb-2">
          Fuente del Video
        </label>
        
        {/* File Upload */}
        <div className="mb-3">
          <input
            ref={fileInputRef}
            type="file"
            accept="video/*"
            onChange={handleFileSelect}
            className="hidden"
            disabled={isUploading}
          />
          <button
            onClick={() => fileInputRef.current?.click()}
            disabled={isUploading}
            className="w-full px-3 py-2 bg-blue-600 hover:bg-blue-700 disabled:bg-blue-800 disabled:opacity-50 text-white text-sm rounded font-medium transition-colors"
          >
            {isUploading ? 'Cargando...' : '📁 Cargar Video Local'}
          </button>
        </div>

        {/* URL Input */}
        <input
          type="url"
          value={asset.src || ''}
          onChange={(e) => updateVideoSrc(e.target.value)}
          placeholder="O ingresa una URL de video..."
          className="w-full px-3 py-2 bg-gray-800 border border-gray-700 rounded text-white text-sm focus:outline-none focus:border-blue-500"
        />
        
        {asset.src && (
          <div className="mt-2 p-2 bg-gray-800 rounded text-xs text-gray-400 break-all">
            {asset.src.length > 50 ? asset.src.substring(0, 50) + '...' : asset.src}
          </div>
        )}
      </div>

      {/* Timing */}
      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium text-gray-300 mb-2">
            Inicio (s)
          </label>
          <input
            type="number"
            step="0.1"
            value={(asset.startFrame / fps).toFixed(2)}
            onChange={(e) => {
              const seconds = parseFloat(e.target.value);
              if (!isNaN(seconds)) {
                updateTiming(Math.floor(seconds * fps), undefined);
              }
            }}
            className="w-full px-3 py-2 bg-gray-800 border border-gray-700 rounded text-white text-sm focus:outline-none focus:border-blue-500"
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-300 mb-2">
            Fin (s)
          </label>
          <input
            type="number"
            step="0.1"
            value={(asset.endFrame / fps).toFixed(2)}
            onChange={(e) => {
              const seconds = parseFloat(e.target.value);
              if (!isNaN(seconds)) {
                updateTiming(undefined, Math.floor(seconds * fps));
              }
            }}
            className="w-full px-3 py-2 bg-gray-800 border border-gray-700 rounded text-white text-sm focus:outline-none focus:border-blue-500"
          />
        </div>
      </div>

      {/* Position */}
      <div>
        <label className="block text-sm font-medium text-gray-300 mb-2">
          Posición
        </label>
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-xs text-gray-400 mb-1">X: {Math.round(asset.position.x * 100)}%</label>
            <input
              type="range"
              min="0"
              max="100"
              step="1"
              value={asset.position.x * 100}
              onChange={(e) => updatePosition(parseInt(e.target.value) / 100, undefined)}
              className="w-full h-2 bg-gray-700 rounded-lg appearance-none cursor-pointer"
            />
          </div>
          <div>
            <label className="block text-xs text-gray-400 mb-1">Y: {Math.round(asset.position.y * 100)}%</label>
            <input
              type="range"
              min="0"
              max="100"
              step="1"
              value={asset.position.y * 100}
              onChange={(e) => updatePosition(undefined, parseInt(e.target.value) / 100)}
              className="w-full h-2 bg-gray-700 rounded-lg appearance-none cursor-pointer"
            />
          </div>
        </div>
      </div>

      {/* Size */}
      <div>
        <label className="block text-sm font-medium text-gray-300 mb-2">
          Tamaño
        </label>
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-xs text-gray-400 mb-1">Ancho: {Math.round(asset.size.width * 100)}%</label>
            <input
              type="range"
              min="10"
              max="100"
              step="1"
              value={asset.size.width * 100}
              onChange={(e) => updateSize(parseInt(e.target.value) / 100, undefined)}
              className="w-full h-2 bg-gray-700 rounded-lg appearance-none cursor-pointer"
            />
          </div>
          <div>
            <label className="block text-xs text-gray-400 mb-1">Alto: {Math.round(asset.size.height * 100)}%</label>
            <input
              type="range"
              min="10"
              max="100"
              step="1"
              value={asset.size.height * 100}
              onChange={(e) => updateSize(undefined, parseInt(e.target.value) / 100)}
              className="w-full h-2 bg-gray-700 rounded-lg appearance-none cursor-pointer"
            />
          </div>
        </div>
      </div>

      {/* Video Preview */}
      {asset.src && (
        <div>
          <label className="block text-sm font-medium text-gray-300 mb-2">
            Preview
          </label>
          <video
            src={asset.src}
            controls
            className="w-full rounded border border-gray-700 max-h-48"
            preload="metadata"
          />
        </div>
      )}
    </div>
  );
};

