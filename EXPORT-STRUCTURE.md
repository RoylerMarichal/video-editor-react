# Estructura de Exportación para Backend

Este documento describe la estructura de datos que se envía al backend para procesar y exportar el video.

## Formato de Datos (JSON)

El proyecto se exporta como un objeto `ProjectData` con la siguiente estructura:

```typescript
interface ProjectData {
  id: string;                    // ID único del proyecto
  name: string;                  // Nombre del proyecto
  durationInFrames: number;      // Duración total en frames
  fps: number;                   // Frames por segundo (normalmente 30)
  width: number;                 // Ancho del video en pixels (1080)
  height: number;                // Alto del video en pixels (1920)
  assets: Asset[];               // Array de assets (video, texto, etc.)
  metadata?: {                   // Metadatos opcionales
    createdAt: string;           // ISO 8601 timestamp
    updatedAt: string;           // ISO 8601 timestamp
    version: string;             // Versión del formato
  };
}
```

## Tipos de Assets

### TextAsset

```typescript
{
  id: string;                    // ID único del asset
  type: "text";                  // Tipo de asset
  content: string;               // Contenido del texto
  startFrame: number;            // Frame de inicio (0-based)
  endFrame: number;              // Frame de fin (inclusive)
  position: {                    // Posición en el canvas (0-1)
    x: number;                   // 0 = izquierda, 1 = derecha
    y: number;                   // 0 = arriba, 1 = abajo
  };
  style: {
    fontFamily: string;          // Familia de fuente
    fontSize: number;            // Tamaño en pixels
    fontWeight: string;          // "normal", "bold", "100"-"900"
    fontStyle: string;           // "normal", "italic"
    color: {
      r: number;                 // 0-255
      g: number;                 // 0-255
      b: number;                 // 0-255
      a: number;                 // 0-1 (opacidad)
    };
    textAlign: string;           // "left", "center", "right", "justify"
    textShadow?: {               // Opcional
      offsetX: number;
      offsetY: number;
      blur: number;
      color: { r, g, b, a };
    };
  };
  animation: {
    type: string;                // "fade", "slide", "none"
    durationInFrames: number;    // Duración de animación
    easing?: string;             // "linear", "ease-in", etc.
  };
  zIndex: number;                // Orden de capas (mayor = arriba)
}
```

### VideoAsset

```typescript
{
  id: string;
  type: "video";
  src?: string;                  // URL o path del video (opcional)
  startFrame: number;
  endFrame: number;
  position: { x: number; y: number };
  size: {                        // Tamaño relativo (0-1)
    width: number;               // 0 = 0%, 1 = 100%
    height: number;
  };
  zIndex: number;
}
```

## Ejemplo de Exportación

```json
{
  "id": "project-1234567890",
  "name": "My Video Project",
  "durationInFrames": 300,
  "fps": 30,
  "width": 1080,
  "height": 1920,
  "assets": [
    {
      "id": "video-1",
      "type": "video",
      "src": "https://example.com/video.mp4",
      "startFrame": 0,
      "endFrame": 300,
      "position": { "x": 0, "y": 0 },
      "size": { "width": 1, "height": 1 },
      "zIndex": 0
    },
    {
      "id": "text-1",
      "type": "text",
      "content": "Hello Remotion!",
      "startFrame": 60,
      "endFrame": 240,
      "position": { "x": 0.5, "y": 0.5 },
      "style": {
        "fontFamily": "Arial, sans-serif",
        "fontSize": 96,
        "fontWeight": "bold",
        "fontStyle": "normal",
        "color": { "r": 255, "g": 255, "b": 255, "a": 1 },
        "textAlign": "center",
        "textShadow": {
          "offsetX": 4,
          "offsetY": 4,
          "blur": 8,
          "color": { "r": 0, "g": 0, "b": 0, "a": 0.8 }
        }
      },
      "animation": {
        "type": "fade",
        "durationInFrames": 15,
        "easing": "ease-in-out"
      },
      "zIndex": 1
    }
  ],
  "metadata": {
    "createdAt": "2024-01-01T00:00:00.000Z",
    "updatedAt": "2024-01-01T00:00:00.000Z",
    "version": "1.0.0"
  }
}
```

## Uso en el Backend

### Exportar desde el Frontend

```typescript
import { exportProjectAsJSON, sendProjectToBackend } from '@/utils/export';

// Opción 1: Obtener JSON string
const json = exportProjectAsJSON();

// Opción 2: Enviar directamente al backend
const response = await sendProjectToBackend('/api/video/export', projectData);
```

### Procesar en el Backend

El backend debería:

1. **Validar la estructura** del JSON recibido
2. **Cargar videos** desde las URLs en `VideoAsset.src`
3. **Renderizar cada frame** según los assets y sus propiedades
4. **Aplicar animaciones** según la configuración de cada asset
5. **Componer capas** según el `zIndex`
6. **Exportar el video final** en el formato deseado

### Consideraciones para el Backend

- **Frames vs Tiempo**: Usar `fps` y `durationInFrames` para calcular tiempos exactos
- **Posiciones**: Convertir coordenadas relativas (0-1) a píxeles absolutos según `width` y `height`
- **Orden de renderizado**: Ordenar assets por `zIndex` antes de renderizar
- **Animaciones**: Aplicar interpolaciones según el `animation.type` y `easing`
- **Textos**: Renderizar usando las propiedades de `style` (font, color, shadow, etc.)

## Archivos de Referencia

- Tipos TypeScript: `src/types/project.ts`
- Funciones de exportación: `src/utils/export.ts`
- Store con datos: `src/store/editorStore.ts`

