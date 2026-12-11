// ======================================
// =========Code ส่วนของ Import & Track Playlist ===============
// ======================================
import { useState, useRef, useEffect, useCallback } from 'react';
import type { LofiTrack } from '../types/dashboard.types';

export const LOFI_PLAYLIST: LofiTrack[] = [
  {
    title: 'midnight deploy.wav',
    artist: 'lofi.sys • chillhop beats',
    duration: 154,
    freqs: [174.61, 220.0, 261.63, 329.63],
  },
  {
    title: 'rain on server rack',
    artist: 'homelab fm • ambient',
    duration: 188,
    freqs: [196.0, 246.94, 293.66, 369.99],
  },
  {
    title: '2am docker compose',
    artist: 'null_pointer • jazzhop',
    duration: 142,
    freqs: [164.81, 196.0, 246.94, 293.66],
  },
];

// ======================================
// =========Code ส่วนของ Web Audio Synth Hook ===============
// ======================================
export const useLofiSynth = () => {
  const [currentTrackIdx, setCurrentTrackIdx] = useState<number>(0);
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [elapsedSeconds, setElapsedSeconds] = useState<number>(52);

  const audioCtxRef = useRef<AudioContext | null>(null);
  const activeNodesRef = useRef<AudioScheduledSourceNode[]>([]);

  const stopAudioEngine = useCallback(() => {
    activeNodesRef.current.forEach((node) => {
      try {
        node.stop();
      } catch {
        // Ignore already stopped nodes
      }
    });
    activeNodesRef.current = [];

    if (audioCtxRef.current) {
      try {
        audioCtxRef.current.close();
      } catch {
        // Ignore close error
      }
      audioCtxRef.current = null;
    }
  }, []);

  const startAudioEngine = useCallback(
    (trackIndex: number) => {
      stopAudioEngine();
      try {
        const AudioCtx =
          window.AudioContext ||
          (window as unknown as { webkitAudioContext: typeof AudioContext })
            .webkitAudioContext;
        const ctx = new AudioCtx();
        audioCtxRef.current = ctx;

        // Soft Vinyl / Rain Noise Texture
        const bufferSize = 2 * ctx.sampleRate;
        const noiseBuffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
        const output = noiseBuffer.getChannelData(0);
        let lastOut = 0.0;
        for (let i = 0; i < bufferSize; i++) {
          const white = Math.random() * 2 - 1;
          output[i] = (lastOut + 0.02 * white) / 1.02;
          lastOut = output[i];
          output[i] *= 0.085;
        }

        const whiteNoise = ctx.createBufferSource();
        whiteNoise.buffer = noiseBuffer;
        whiteNoise.loop = true;

        const lowpass = ctx.createBiquadFilter();
        lowpass.type = 'lowpass';
        lowpass.frequency.value = 900;

        whiteNoise.connect(lowpass);
        lowpass.connect(ctx.destination);
        whiteNoise.start(0);
        activeNodesRef.current.push(whiteNoise);

        // Warm Lofi Sine Chord
        const freqs = LOFI_PLAYLIST[trackIndex].freqs;
        freqs.forEach((freq) => {
          const osc = ctx.createOscillator();
          const gain = ctx.createGain();
          osc.type = 'sine';
          osc.frequency.value = freq;
          gain.gain.value = 0.015;
          osc.connect(gain);
          gain.connect(ctx.destination);
          osc.start();
          activeNodesRef.current.push(osc);
        });
      } catch {
        // Browser autoplay blocked or unsupported
      }
    },
    [stopAudioEngine]
  );

  // ======================================
  // =========Code ส่วนของ Playback Controls & Progress Timer ===============
  // ======================================
  const setPlaybackState = useCallback(
    (play: boolean) => {
      setIsPlaying(play);
      if (play) {
        startAudioEngine(currentTrackIdx);
      } else {
        stopAudioEngine();
      }
    },
    [currentTrackIdx, startAudioEngine, stopAudioEngine]
  );

  const togglePlay = useCallback(() => {
    setPlaybackState(!isPlaying);
  }, [isPlaying, setPlaybackState]);

  const changeTrack = useCallback(
    (direction: 1 | -1) => {
      const nextIdx =
        (currentTrackIdx + direction + LOFI_PLAYLIST.length) %
        LOFI_PLAYLIST.length;
      setCurrentTrackIdx(nextIdx);
      setElapsedSeconds(0);
      if (isPlaying) {
        startAudioEngine(nextIdx);
      }
      return LOFI_PLAYLIST[nextIdx];
    },
    [currentTrackIdx, isPlaying, startAudioEngine]
  );

  const scrubToRatio = useCallback(
    (ratio: number) => {
      const clamped = Math.max(0, Math.min(1, ratio));
      const targetSec = Math.floor(
        clamped * LOFI_PLAYLIST[currentTrackIdx].duration
      );
      setElapsedSeconds(targetSec);
    },
    [currentTrackIdx]
  );

  useEffect(() => {
    if (!isPlaying) return;
    const timer = window.setInterval(() => {
      setElapsedSeconds((prev) => {
        const duration = LOFI_PLAYLIST[currentTrackIdx].duration;
        if (prev + 1 >= duration) {
          const nextIdx = (currentTrackIdx + 1) % LOFI_PLAYLIST.length;
          setCurrentTrackIdx(nextIdx);
          startAudioEngine(nextIdx);
          return 0;
        }
        return prev + 1;
      });
    }, 1000);

    return () => window.clearInterval(timer);
  }, [isPlaying, currentTrackIdx, startAudioEngine]);

  useEffect(() => {
    return () => stopAudioEngine();
  }, [stopAudioEngine]);

  return {
    currentTrack: LOFI_PLAYLIST[currentTrackIdx],
    isPlaying,
    elapsedSeconds,
    togglePlay,
    setPlaybackState,
    changeTrack,
    scrubToRatio,
  };
};
