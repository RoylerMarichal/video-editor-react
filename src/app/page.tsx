'use client';

import { VideoPlayer } from '@/components/VideoPlayer';
import { InteractiveTimeline } from '@/components/timeline/InteractiveTimeline';
import { RemotionProvider } from '@/components/RemotionProvider';
import { PropertiesPanel } from '@/components/editor/PropertiesPanel';

export default function Home() {
  return (
    <div className="flex flex-col h-screen bg-gray-950 text-white overflow-hidden">
      <RemotionProvider />
      
      {/* Header */}
      <div className="h-16 bg-gray-900 border-b border-gray-800 flex items-center px-6">
        <h1 className="text-xl font-semibold">Video Editor - POC</h1>
      </div>

      {/* Main Content Area */}
      <div className="flex-1 flex overflow-hidden">
        {/* Left: Player and Timeline */}
        <div className="flex-1 flex flex-col overflow-hidden">
          {/* Player Area */}
          <div className="flex-1 overflow-hidden min-h-0">
            <VideoPlayer />
          </div>

          {/* Timeline Area */}
          <div className="h-64 bg-gray-900 overflow-x-auto">
            <InteractiveTimeline />
          </div>
        </div>

        {/* Right: Properties Panel */}
        <PropertiesPanel />
      </div>
    </div>
  );
}
