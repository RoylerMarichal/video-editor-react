'use client';

import { useEditorStore } from '@/store/editorStore';
import { TextAssetEditor } from './TextAssetEditor';
import { VideoAssetEditor } from './VideoAssetEditor';
import { Asset } from '@/types/project';
import { useMemo } from 'react';

export const PropertiesPanel: React.FC = () => {
  const { assets, selectedAssetId, selectAsset, deleteAsset, duplicateAsset } = useEditorStore();

  const selectedAsset = useMemo(() => {
    return assets.find((a) => a.id === selectedAssetId) || null;
  }, [assets, selectedAssetId]);

  const textAssets = useMemo(() => {
    return assets.filter((a) => a.type === 'text');
  }, [assets]);

  const videoAssets = useMemo(() => {
    return assets.filter((a) => a.type === 'video');
  }, [assets]);

  const handleExport = () => {
    import('@/utils/export').then(({ exportProjectAsJSON }) => {
      const json = exportProjectAsJSON();
      
      // Create downloadable file
      const blob = new Blob([json], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `video-project-${Date.now()}.json`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    });
  };

  return (
    <div className="w-80 bg-gray-900 border-l border-gray-800 flex flex-col h-full">
      {/* Header */}
      <div className="h-16 border-b border-gray-800 flex items-center justify-between px-4">
        <h2 className="text-lg font-semibold text-white">Propiedades</h2>
        <button
          onClick={handleExport}
          className="px-3 py-1.5 bg-blue-600 hover:bg-blue-700 text-white text-sm rounded font-medium transition-colors"
        >
          Exportar
        </button>
      </div>

      {/* Assets List */}
      <div className="flex-1 overflow-y-auto">
        <div className="p-4 border-b border-gray-800">
          <h3 className="text-sm font-medium text-gray-400 mb-2">Assets de Texto</h3>
          <div className="space-y-2">
            {textAssets.map((asset) => (
              <div
                key={asset.id}
                onClick={() => selectAsset(asset.id)}
                className={`p-3 rounded cursor-pointer transition-colors ${
                  selectedAssetId === asset.id
                    ? 'bg-blue-600/20 border border-blue-500'
                    : 'bg-gray-800 hover:bg-gray-750 border border-gray-700'
                }`}
              >
                <div className="flex items-start justify-between">
                  <div className="flex-1 min-w-0">
                    <div className="text-sm font-medium text-white truncate">
                      {asset.content || 'Texto vacío'}
                    </div>
                    <div className="text-xs text-gray-400 mt-1">
                      {(asset.startFrame / 30).toFixed(1)}s - {(asset.endFrame / 30).toFixed(1)}s
                    </div>
                  </div>
                  <div className="flex gap-1 ml-2">
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        duplicateAsset(asset.id);
                      }}
                      className="p-1 hover:bg-gray-700 rounded text-gray-400 hover:text-white"
                      title="Duplicar"
                    >
                      📋
                    </button>
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        if (confirm('¿Eliminar este asset?')) {
                          deleteAsset(asset.id);
                        }
                      }}
                      className="p-1 hover:bg-red-600/20 rounded text-gray-400 hover:text-red-400"
                      title="Eliminar"
                    >
                      🗑️
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
          <button
            onClick={() => {
              const { addAsset } = useEditorStore.getState();
              addAsset({
                id: `text-${Date.now()}`,
                type: 'text',
                content: 'Nuevo texto',
                startFrame: 0,
                endFrame: 300,
                position: { x: 0.5, y: 0.5 },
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
                zIndex: textAssets.length + 1,
              });
            }}
            className="w-full mt-3 px-3 py-2 bg-gray-800 hover:bg-gray-700 text-gray-300 text-sm rounded font-medium transition-colors border border-gray-700"
          >
            + Agregar Texto
          </button>
        </div>

        {/* Video Assets List */}
        <div className="p-4 border-b border-gray-800">
          <h3 className="text-sm font-medium text-gray-400 mb-2">Assets de Video</h3>
          <div className="space-y-2">
            {videoAssets.map((asset) => (
              <div
                key={asset.id}
                onClick={() => selectAsset(asset.id)}
                className={`p-3 rounded cursor-pointer transition-colors ${
                  selectedAssetId === asset.id
                    ? 'bg-blue-600/20 border border-blue-500'
                    : 'bg-gray-800 hover:bg-gray-750 border border-gray-700'
                }`}
              >
                <div className="flex items-start justify-between">
                  <div className="flex-1 min-w-0">
                    <div className="text-sm font-medium text-white truncate">
                      {asset.src ? 'Video' : 'Video (sin fuente)'}
                    </div>
                    <div className="text-xs text-gray-400 mt-1">
                      {(asset.startFrame / 30).toFixed(1)}s - {(asset.endFrame / 30).toFixed(1)}s
                    </div>
                  </div>
                  <div className="flex gap-1 ml-2">
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        duplicateAsset(asset.id);
                      }}
                      className="p-1 hover:bg-gray-700 rounded text-gray-400 hover:text-white"
                      title="Duplicar"
                    >
                      📋
                    </button>
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        if (confirm('¿Eliminar este asset?')) {
                          deleteAsset(asset.id);
                        }
                      }}
                      className="p-1 hover:bg-red-600/20 rounded text-gray-400 hover:text-red-400"
                      title="Eliminar"
                    >
                      🗑️
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
          <button
            onClick={() => {
              const { addAsset, durationInFrames } = useEditorStore.getState();
              addAsset({
                id: `video-${Date.now()}`,
                type: 'video',
                src: undefined,
                startFrame: 0,
                endFrame: durationInFrames,
                position: { x: 0.5, y: 0.5 }, // Center position - works correctly
                size: { width: 1, height: 1 },
                zIndex: 0,
              });
            }}
            className="w-full mt-3 px-3 py-2 bg-gray-800 hover:bg-gray-700 text-gray-300 text-sm rounded font-medium transition-colors border border-gray-700"
          >
            + Agregar Video
          </button>
        </div>

        {/* Selected Asset Editor */}
        {selectedAsset && selectedAsset.type === 'text' && (
          <div className="p-4 border-t border-gray-800">
            <h3 className="text-sm font-medium text-gray-400 mb-4">Editar Texto</h3>
            <TextAssetEditor asset={selectedAsset} />
          </div>
        )}

        {selectedAsset && selectedAsset.type === 'video' && (
          <div className="p-4 border-t border-gray-800">
            <h3 className="text-sm font-medium text-gray-400 mb-4">Editar Video</h3>
            <VideoAssetEditor asset={selectedAsset} />
          </div>
        )}
      </div>
    </div>
  );
};

