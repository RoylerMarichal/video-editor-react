# Video Editor POC - Documentación Técnica

## Estructura del Proyecto

```
src/
├── app/
│   ├── page.tsx              # Página principal que monta el editor
│   ├── layout.tsx            # Layout de Next.js
│   └── globals.css           # Estilos globales
├── remotion/
│   ├── Root.tsx              # Root de Remotion - define las composiciones
│   └── VideoComposition.tsx  # Composición principal del video (9:16)
├── components/
│   ├── VideoPlayer.tsx       # Componente que monta el @remotion/player
│   ├── RemotionProvider.tsx  # Wrapper del Root de Remotion
│   └── timeline/
│       ├── TimelineContainer.tsx    # Contenedor principal de la timeline
│       ├── TimelineTrack.tsx        # Componente de track individual
│       ├── Playhead.tsx             # Indicador de frame actual
│       └── InteractiveTimeline.tsx  # Timeline con interacción (click/drag)
└── store/
    └── editorStore.ts        # Store de Zustand para estado global
```

## Características Principales

### 1. Formato Vertical (9:16)
- Resolución: 1080x1920 (estilo TikTok/Shorts/Reels)
- 10 segundos de duración (300 frames a 30fps)

### 2. Timeline Multi-pista
- **Track 1 (Video)**: Clip de video de fondo
- **Track 2 (Text)**: Capa de texto superpuesta (visible del segundo 2 al 8)
- Playhead visual sincronizado con el reproductor
- Interacción: Click y drag para mover el playhead

### 3. Sincronización Bidireccional
- Cuando el usuario mueve el playhead en la timeline, el Player se actualiza
- Cuando el video se reproduce, el playhead se mueve automáticamente
- El estado está centralizado en Zustand para evitar desincronización

### 4. Estado Global (Zustand)
El store maneja:
- `currentFrame`: Frame actual del video
- `isPlaying`: Estado de reproducción (play/pause)
- `durationInFrames`: Duración total (300 frames)
- `fps`: Frames por segundo (30)

## Tecnologías Utilizadas

- **Next.js 16** (App Router)
- **React 19**
- **TypeScript**
- **Tailwind CSS 4**
- **Remotion** (@remotion/player)
- **Zustand** (State management)

## Datos Hardcoded (POC)

### Video
- Por ahora usa un placeholder con gradiente animado
- Para usar video real, actualiza `videoSrc` en `VideoPlayer.tsx` o `Root.tsx`

### Texto
- Contenido: "Hello Remotion!"
- Aparece: Segundo 2 (frame 60)
- Desaparece: Segundo 8 (frame 240)
- Animación: Fade in/out y movimiento vertical

## Cómo Ejecutar

```bash
cd my-app
pnpm install
pnpm dev
```

Abre [http://localhost:3000](http://localhost:3000) en tu navegador.

## Próximos Pasos (Para Producción)

1. **Subir videos reales**: Implementar sistema de carga de archivos
2. **Drag & Drop**: Permitir arrastrar clips a la timeline
3. **Edición de texto**: UI para modificar contenido y posición del texto
4. **Múltiples clips**: Soporte para múltiples clips en una misma pista
5. **Exportación**: Usar Remotion Studio o Remotion Lambda para renderizar
6. **Zoom de timeline**: Implementar zoom in/out para edición precisa
7. **Marcadores de tiempo**: Mostrar tiempo en formato MM:SS en lugar de solo segundos

## Notas Técnicas

- El Player de Remotion se sincroniza mediante callbacks (`onTimeUpdate`, `onPlay`, `onPause`)
- Se usa un flag `isInternalUpdate` para evitar loops infinitos de sincronización
- La timeline calcula la posición basándose en `pixelsPerSecond` para escalar correctamente
- El formato 9:16 está hardcodeado en la composición, pero puede ser parametrizado

