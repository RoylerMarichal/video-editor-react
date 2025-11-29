'use client';

import { TextAsset } from '@/types/project';
import { useEditorStore } from '@/store/editorStore';
import { useCallback } from 'react';

interface TextAssetEditorProps {
  asset: TextAsset;
}

export const TextAssetEditor: React.FC<TextAssetEditorProps> = ({ asset }) => {
  const { updateTextAsset, fps } = useEditorStore();

  const updateContent = useCallback((content: string) => {
    updateTextAsset(asset.id, { content });
  }, [asset.id, updateTextAsset]);

  const updateStyle = useCallback((styleUpdates: Partial<TextAsset['style']>) => {
    updateTextAsset(asset.id, {
      style: {
        ...asset.style,
        ...styleUpdates,
      },
    });
  }, [asset.id, asset.style, updateTextAsset]);

  const updateTiming = useCallback((startFrame?: number, endFrame?: number) => {
    updateTextAsset(asset.id, {
      startFrame: startFrame ?? asset.startFrame,
      endFrame: endFrame ?? asset.endFrame,
    });
  }, [asset.id, asset.startFrame, asset.endFrame, updateTextAsset]);

  const updatePosition = useCallback((x?: number, y?: number) => {
    updateTextAsset(asset.id, {
      position: {
        x: x ?? asset.position.x,
        y: y ?? asset.position.y,
      },
    });
  }, [asset.id, asset.position, updateTextAsset]);

  const updateColor = useCallback((color: { r?: number; g?: number; b?: number; a?: number }) => {
    updateStyle({
      color: {
        ...asset.style.color,
        ...color,
      },
    });
  }, [asset.style.color, updateStyle]);

  return (
    <div className="space-y-4">
      {/* Content */}
      <div>
        <label className="block text-sm font-medium text-gray-300 mb-2">
          Contenido del Texto
        </label>
        <textarea
          value={asset.content}
          onChange={(e) => updateContent(e.target.value)}
          className="w-full px-3 py-2 bg-gray-800 border border-gray-700 rounded text-white text-sm focus:outline-none focus:border-blue-500 resize-none"
          rows={3}
          placeholder="Escribe tu texto aquí..."
        />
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

      {/* Font Size */}
      <div>
        <label className="block text-sm font-medium text-gray-300 mb-2">
          Tamaño de Fuente: {asset.style.fontSize}px
        </label>
        <input
          type="range"
          min="12"
          max="200"
          value={asset.style.fontSize}
          onChange={(e) => updateStyle({ fontSize: parseInt(e.target.value) })}
          className="w-full h-2 bg-gray-700 rounded-lg appearance-none cursor-pointer"
        />
      </div>

      {/* Font Weight */}
      <div>
        <label className="block text-sm font-medium text-gray-300 mb-2">
          Peso de Fuente
        </label>
        <select
          value={asset.style.fontWeight}
          onChange={(e) => updateStyle({ fontWeight: e.target.value as TextAsset['style']['fontWeight'] })}
          className="w-full px-3 py-2 bg-gray-800 border border-gray-700 rounded text-white text-sm focus:outline-none focus:border-blue-500"
        >
          <option value="normal">Normal</option>
          <option value="bold">Bold</option>
          <option value="100">100</option>
          <option value="300">300</option>
          <option value="400">400</option>
          <option value="500">500</option>
          <option value="600">600</option>
          <option value="700">700</option>
          <option value="800">800</option>
          <option value="900">900</option>
        </select>
      </div>

      {/* Text Align */}
      <div>
        <label className="block text-sm font-medium text-gray-300 mb-2">
          Alineación
        </label>
        <div className="flex gap-2">
          {(['left', 'center', 'right'] as const).map((align) => (
            <button
              key={align}
              onClick={() => updateStyle({ textAlign: align })}
              className={`flex-1 px-3 py-2 rounded text-sm font-medium transition-colors ${
                asset.style.textAlign === align
                  ? 'bg-blue-600 text-white'
                  : 'bg-gray-800 text-gray-300 hover:bg-gray-700'
              }`}
            >
              {align === 'left' ? '⬅' : align === 'center' ? '⬌' : '➡'}
            </button>
          ))}
        </div>
      </div>

      {/* Color */}
      <div>
        <label className="block text-sm font-medium text-gray-300 mb-2">
          Color del Texto
        </label>
        <div className="flex gap-2 items-center">
          <input
            type="color"
            value={`#${[asset.style.color.r, asset.style.color.g, asset.style.color.b]
              .map((c) => c.toString(16).padStart(2, '0'))
              .join('')}`}
            onChange={(e) => {
              const hex = e.target.value.replace('#', '');
              const r = parseInt(hex.substring(0, 2), 16);
              const g = parseInt(hex.substring(2, 4), 16);
              const b = parseInt(hex.substring(4, 6), 16);
              if (!isNaN(r) && !isNaN(g) && !isNaN(b)) {
                updateColor({ r, g, b });
              }
            }}
            className="w-12 h-10 rounded border border-gray-700 cursor-pointer"
          />
          <input
            type="range"
            min="0"
            max="100"
            step="1"
            value={asset.style.color.a * 100}
            onChange={(e) => updateColor({ a: parseInt(e.target.value) / 100 })}
            className="flex-1 h-2 bg-gray-700 rounded-lg appearance-none cursor-pointer"
          />
          <span className="text-sm text-gray-400 w-12 text-right">
            {Math.round(asset.style.color.a * 100)}%
          </span>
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
    </div>
  );
};

