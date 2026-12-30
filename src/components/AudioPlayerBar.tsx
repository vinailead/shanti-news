import React, { useEffect, useState } from 'react';
import { Volume2, VolumeX, Play, Pause, Square, FastForward } from 'lucide-react';
import { speechService } from '../services/speech.js';

interface AudioPlayerBarProps {
  currentTitle: string;
  onStop: () => void;
  speed: 0.75 | 1 | 1.25 | 1.5;
  onChangeSpeed: (newSpeed: 0.75 | 1 | 1.25 | 1.5) => void;
}

export const AudioPlayerBar: React.FC<AudioPlayerBarProps> = ({
  currentTitle,
  onStop,
  speed,
  onChangeSpeed,
}) => {
  const [speechState, setSpeechState] = useState(speechService.getState());

  useEffect(() => {
    const unsubscribe = speechService.subscribe(() => {
      setSpeechState(speechService.getState());
    });
    return unsubscribe;
  }, []);

  const handleTogglePlay = () => {
    if (speechState.isPaused) {
      speechService.resume();
    } else if (speechState.isSpeaking) {
      speechService.pause();
    }
  };

  const handleCycleSpeed = () => {
    const speeds: (0.75 | 1 | 1.25 | 1.5)[] = [0.75, 1, 1.25, 1.5];
    const currentIndex = speeds.indexOf(speed);
    const nextIndex = (currentIndex + 1) % speeds.length;
    onChangeSpeed(speeds[nextIndex]);
  };

  if (!speechState.isSpeaking && !speechState.isPaused) {
    return null;
  }

  return (
    <aside
      aria-label="Audio Read-Aloud Player"
      className="fixed bottom-3 left-1/2 -translate-x-1/2 z-40 w-full max-w-2xl px-4 animate-in slide-in-from-bottom-3 duration-200"
    >
      <div className="bg-[#141A24] text-[#FAF9F5] rounded-xl px-4 py-3 shadow-2xl border border-[#2D3748] flex items-center justify-between gap-3">
        {/* Left: Speaker icon & Headline info */}
        <div className="flex items-center gap-3 min-w-0 flex-1">
          <div className="w-8 h-8 rounded-full bg-[#B5651D] flex items-center justify-center shrink-0">
            <Volume2 className="w-4 h-4 text-white animate-pulse" />
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <span className="text-[10px] uppercase font-bold tracking-widest text-[#D6D0C2] bg-[#2A3342] px-1.5 py-0.5 rounded">
                Audio Reader
              </span>
              <span className="text-[11px] text-[#A0AEC0] hidden sm:inline">
                {speechState.isPaused ? 'Paused' : 'Reading aloud...'}
              </span>
            </div>
            <p className="text-xs font-serif font-medium truncate text-white mt-0.5" title={currentTitle}>
              {currentTitle || 'Reading story digest...'}
            </p>
          </div>
        </div>

        {/* Center/Right: Controls */}
        <div className="flex items-center gap-2 shrink-0">
          {/* Speed Toggle */}
          <button
            onClick={handleCycleSpeed}
            className="px-2 py-1 rounded text-xs font-semibold bg-[#2A3342] hover:bg-[#3B4658] text-[#E2E8F0] transition-colors flex items-center gap-1"
            title="Adjust voice narration speed"
            aria-label={`Playback speed: ${speed}x. Click to change.`}
          >
            <FastForward className="w-3 h-3 text-[#B5651D]" />
            <span>{speed}x</span>
          </button>

          {/* Play/Pause */}
          <button
            onClick={handleTogglePlay}
            className="w-8 h-8 rounded-full bg-white text-[#141A24] hover:bg-[#E2DFD2] flex items-center justify-center transition-transform active:scale-95 shadow-xs"
            title={speechState.isPaused ? 'Resume reading' : 'Pause reading'}
            aria-label={speechState.isPaused ? 'Resume reading' : 'Pause reading'}
          >
            {speechState.isPaused ? (
              <Play className="w-4 h-4 ml-0.5 text-[#141A24]" />
            ) : (
              <Pause className="w-4 h-4 text-[#141A24]" />
            )}
          </button>

          {/* Stop / Dismiss */}
          <button
            onClick={() => {
              speechService.stop();
              onStop();
            }}
            className="p-1.5 rounded-full hover:bg-[#2A3342] text-[#A0AEC0] hover:text-white transition-colors"
            title="Stop narration (Esc)"
            aria-label="Stop narration"
          >
            <Square className="w-4 h-4 fill-current" />
          </button>
        </div>
      </div>
    </aside>
  );
};
