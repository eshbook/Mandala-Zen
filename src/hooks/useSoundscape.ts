import { useRef, useState, useCallback, useEffect } from "react";

export function useSoundscape() {
  const [isPlaying, setIsPlaying] = useState(false);
  const audioCtxRef = useRef<AudioContext | null>(null);
  const noiseNodeRef = useRef<AudioBufferSourceNode | null>(null);
  const filterNodeRef = useRef<BiquadFilterNode | null>(null);
  const gainNodeRef = useRef<GainNode | null>(null);

  const lfoRef = useRef<OscillatorNode | null>(null);
  const lfoGainRef = useRef<GainNode | null>(null);

  const initAudio = useCallback(() => {
    if (!audioCtxRef.current) {
      const AudioContext =
        window.AudioContext || (window as any).webkitAudioContext;
      audioCtxRef.current = new AudioContext();
    }
    return audioCtxRef.current;
  }, []);

  const playWaveSound = useCallback(async () => {
    const ctx = initAudio();
    if (ctx.state === "suspended") {
      await ctx.resume();
    }

    const bufferSize = ctx.sampleRate * 2;
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const output = buffer.getChannelData(0);

    // Generate brown noise for a deeper, ocean-like sound
    let lastOut = 0;
    for (let i = 0; i < bufferSize; i++) {
      const white = Math.random() * 2 - 1;
      const outputVal = (lastOut + 0.02 * white) / 1.02;
      lastOut = outputVal;
      output[i] = outputVal * 3.5;
    }

    const noise = ctx.createBufferSource();
    noise.buffer = buffer;
    noise.loop = true;

    // Filter to shape the noise into waves
    const filter = ctx.createBiquadFilter();
    filter.type = "lowpass";
    filter.frequency.value = 800;

    // LFO to modulate the volume (creating the crashing wave effect)
    const lfo = ctx.createOscillator();
    lfo.type = "sine";
    lfo.frequency.value = 0.12; // about 8 seconds per wave cycle

    const lfoGain = ctx.createGain();
    lfoGain.gain.value = 0.4; // Modulation depth

    // Gain to control overall volume and receive modulation
    const gain = ctx.createGain();
    gain.gain.value = 0; // Start at 0, fade in

    lfo.connect(lfoGain);
    lfoGain.connect(gain.gain);

    noise.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);

    noise.start();
    lfo.start();

    // Fade in base volume to 0.5
    gain.gain.linearRampToValueAtTime(0.5, ctx.currentTime + 3);

    noiseNodeRef.current = noise;
    filterNodeRef.current = filter;
    gainNodeRef.current = gain;
    lfoRef.current = lfo;
    lfoGainRef.current = lfoGain;

    setIsPlaying(true);
  }, [initAudio]);

  const stopSound = useCallback(() => {
    if (gainNodeRef.current && audioCtxRef.current) {
      // Disconnect LFO from gain to prevent it from overriding our fade out
      if (lfoGainRef.current) {
        lfoGainRef.current.disconnect();
      }

      // Fade out
      gainNodeRef.current.gain.cancelScheduledValues(
        audioCtxRef.current.currentTime,
      );
      gainNodeRef.current.gain.setValueAtTime(
        gainNodeRef.current.gain.value,
        audioCtxRef.current.currentTime,
      );
      gainNodeRef.current.gain.linearRampToValueAtTime(
        0,
        audioCtxRef.current.currentTime + 1.5,
      );

      setTimeout(() => {
        if (noiseNodeRef.current) {
          noiseNodeRef.current.stop();
          noiseNodeRef.current.disconnect();
        }
        if (lfoRef.current) {
          lfoRef.current.stop();
          lfoRef.current.disconnect();
        }
        if (filterNodeRef.current) filterNodeRef.current.disconnect();
        if (gainNodeRef.current) gainNodeRef.current.disconnect();
      }, 1600);
    }
    setIsPlaying(false);
  }, []);

  const toggleSound = useCallback(() => {
    if (isPlaying) {
      stopSound();
    } else {
      playWaveSound();
    }
  }, [isPlaying, playWaveSound, stopSound]);

  useEffect(() => {
    return () => {
      stopSound();
      if (audioCtxRef.current && audioCtxRef.current.state !== "closed") {
        audioCtxRef.current.close();
      }
    };
  }, [stopSound]);

  return { isPlaying, toggleSound };
}
