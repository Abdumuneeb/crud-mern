"use client";

import { useCallback, useEffect, useRef, useState } from "react";

export const notificationSoundOptions = [
  { id: "classic", label: "Classic Chime", description: "Bright two-note alert" },
  { id: "glass", label: "Glass Bell", description: "Clear and elegant" },
  { id: "pop", label: "Quick Pop", description: "Short and modern" },
  { id: "calm", label: "Calm Tone", description: "Soft and unobtrusive" },
  { id: "digital", label: "Digital Ping", description: "Clean electronic alert" },
  { id: "droplet", label: "Water Droplet", description: "Smooth descending drop" },
  { id: "marimba", label: "Marimba", description: "Warm wooden melody" },
  { id: "sparkle", label: "Sparkle", description: "Light ascending shimmer" },
  { id: "pulse", label: "Double Pulse", description: "Two compact beats" },
  { id: "echo", label: "Soft Echo", description: "Gentle repeating note" },
  { id: "success", label: "Success", description: "Positive three-note rise" },
  { id: "doorbell", label: "Doorbell", description: "Familiar ding-dong" },
  { id: "minimal", label: "Minimal", description: "One subtle ping" },
  { id: "bright", label: "Bright Alert", description: "Crisp high notes" },
  { id: "deep", label: "Deep Tone", description: "Low and rounded" },
  { id: "retro", label: "Retro", description: "Playful arcade style" },
  { id: "aurora", label: "Aurora", description: "Airy ambient rise" },
  { id: "crystal", label: "Crystal", description: "Delicate high bell" },
  { id: "bubble", label: "Bubble", description: "Friendly bouncing pop" },
  { id: "ripple", label: "Ripple", description: "Soft fading sequence" },
] as const;

export type NotificationSoundId = (typeof notificationSoundOptions)[number]["id"];

const storageKey = "luxecart-notification-sound";

type Tone = {
  frequency: number;
  endFrequency?: number;
  offset: number;
  duration: number;
  volume: number;
  type?: OscillatorType;
};

const soundTones: Record<NotificationSoundId, Tone[]> = {
  classic: [
    { frequency: 659.25, offset: 0, duration: 0.24, volume: 0.075 },
    { frequency: 987.77, offset: 0.11, duration: 0.34, volume: 0.065 },
  ],
  glass: [
    { frequency: 1046.5, offset: 0, duration: 0.42, volume: 0.055 },
    { frequency: 2093, offset: 0, duration: 0.3, volume: 0.018 },
    { frequency: 1318.51, offset: 0.1, duration: 0.38, volume: 0.04 },
  ],
  pop: [
    {
      frequency: 480,
      endFrequency: 760,
      offset: 0,
      duration: 0.16,
      volume: 0.085,
      type: "sine",
    },
  ],
  calm: [
    { frequency: 523.25, offset: 0, duration: 0.38, volume: 0.045, type: "sine" },
    { frequency: 659.25, offset: 0.14, duration: 0.48, volume: 0.04, type: "sine" },
  ],
  digital: [
    { frequency: 880, offset: 0, duration: 0.12, volume: 0.04, type: "square" },
    { frequency: 1318.51, offset: 0.1, duration: 0.18, volume: 0.035, type: "square" },
  ],
  droplet: [
    {
      frequency: 1100,
      endFrequency: 520,
      offset: 0,
      duration: 0.3,
      volume: 0.07,
    },
  ],
  marimba: [
    { frequency: 440, offset: 0, duration: 0.2, volume: 0.06, type: "triangle" },
    { frequency: 554.37, offset: 0.09, duration: 0.2, volume: 0.055, type: "triangle" },
    { frequency: 659.25, offset: 0.18, duration: 0.24, volume: 0.05, type: "triangle" },
  ],
  sparkle: [
    { frequency: 1046.5, offset: 0, duration: 0.22, volume: 0.04 },
    { frequency: 1318.51, offset: 0.07, duration: 0.25, volume: 0.035 },
    { frequency: 1567.98, offset: 0.14, duration: 0.3, volume: 0.03 },
  ],
  pulse: [
    { frequency: 392, offset: 0, duration: 0.13, volume: 0.07, type: "triangle" },
    { frequency: 392, offset: 0.17, duration: 0.13, volume: 0.055, type: "triangle" },
  ],
  echo: [
    { frequency: 698.46, offset: 0, duration: 0.25, volume: 0.055 },
    { frequency: 698.46, offset: 0.2, duration: 0.24, volume: 0.032 },
    { frequency: 698.46, offset: 0.38, duration: 0.22, volume: 0.018 },
  ],
  success: [
    { frequency: 523.25, offset: 0, duration: 0.2, volume: 0.05 },
    { frequency: 659.25, offset: 0.1, duration: 0.22, volume: 0.05 },
    { frequency: 783.99, offset: 0.2, duration: 0.32, volume: 0.055 },
  ],
  doorbell: [
    { frequency: 659.25, offset: 0, duration: 0.38, volume: 0.065 },
    { frequency: 493.88, offset: 0.28, duration: 0.48, volume: 0.06 },
  ],
  minimal: [{ frequency: 880, offset: 0, duration: 0.18, volume: 0.045 }],
  bright: [
    { frequency: 783.99, offset: 0, duration: 0.2, volume: 0.055 },
    { frequency: 1174.66, offset: 0.08, duration: 0.3, volume: 0.05 },
  ],
  deep: [
    { frequency: 220, offset: 0, duration: 0.3, volume: 0.07, type: "triangle" },
    { frequency: 329.63, offset: 0.12, duration: 0.36, volume: 0.055, type: "triangle" },
  ],
  retro: [
    { frequency: 440, offset: 0, duration: 0.11, volume: 0.035, type: "square" },
    { frequency: 659.25, offset: 0.09, duration: 0.11, volume: 0.035, type: "square" },
    { frequency: 880, offset: 0.18, duration: 0.18, volume: 0.03, type: "square" },
  ],
  aurora: [
    { frequency: 392, offset: 0, duration: 0.5, volume: 0.032 },
    { frequency: 587.33, offset: 0.12, duration: 0.55, volume: 0.03 },
    { frequency: 783.99, offset: 0.24, duration: 0.6, volume: 0.026 },
  ],
  crystal: [
    { frequency: 1396.91, offset: 0, duration: 0.38, volume: 0.035 },
    { frequency: 1760, offset: 0.1, duration: 0.42, volume: 0.026 },
  ],
  bubble: [
    {
      frequency: 560,
      endFrequency: 900,
      offset: 0,
      duration: 0.17,
      volume: 0.065,
    },
    {
      frequency: 650,
      endFrequency: 1050,
      offset: 0.13,
      duration: 0.2,
      volume: 0.05,
    },
  ],
  ripple: [
    { frequency: 523.25, offset: 0, duration: 0.28, volume: 0.045 },
    { frequency: 587.33, offset: 0.15, duration: 0.3, volume: 0.034 },
    { frequency: 659.25, offset: 0.3, duration: 0.34, volume: 0.024 },
  ],
};

function isNotificationSound(value: string | null): value is NotificationSoundId {
  return notificationSoundOptions.some((option) => option.id === value);
}

function getSavedSound(): NotificationSoundId {
  if (typeof window === "undefined") return "classic";
  const savedSound = window.localStorage.getItem(storageKey);
  return isNotificationSound(savedSound) ? savedSound : "classic";
}

function playSound(context: AudioContext, sound: NotificationSoundId) {
  const startAt = context.currentTime + 0.02;

  soundTones[sound].forEach(
    ({ frequency, endFrequency, offset, duration, volume, type = "sine" }) => {
      const oscillator = context.createOscillator();
      const gain = context.createGain();
      const noteStart = startAt + offset;
      const noteEnd = noteStart + duration;

      oscillator.type = type;
      oscillator.frequency.setValueAtTime(frequency, noteStart);
      if (endFrequency) {
        oscillator.frequency.exponentialRampToValueAtTime(endFrequency, noteEnd);
      }

      gain.gain.setValueAtTime(0.0001, noteStart);
      gain.gain.exponentialRampToValueAtTime(volume, noteStart + 0.025);
      gain.gain.exponentialRampToValueAtTime(0.0001, noteEnd);

      oscillator.connect(gain);
      gain.connect(context.destination);
      oscillator.start(noteStart);
      oscillator.stop(noteEnd);
      oscillator.addEventListener("ended", () => {
        oscillator.disconnect();
        gain.disconnect();
      });
    },
  );
}

export function useNotificationSound() {
  const contextRef = useRef<AudioContext | null>(null);
  const [isEnabled, setIsEnabled] = useState(false);
  const [isSupported, setIsSupported] = useState(true);
  const [selectedSound, setSelectedSound] = useState<NotificationSoundId>(getSavedSound);

  const getContext = useCallback(() => {
    if (typeof window === "undefined" || !("AudioContext" in window)) {
      setIsSupported(false);
      return null;
    }

    if (!contextRef.current) contextRef.current = new AudioContext();
    return contextRef.current;
  }, []);

  const prepareContext = useCallback(async () => {
    const context = getContext();
    if (!context) return null;

    if (context.state === "suspended") {
      await context.resume().catch(() => undefined);
    }

    const enabled = context.state === "running";
    setIsEnabled(enabled);
    return enabled ? context : null;
  }, [getContext]);

  const preview = useCallback(
    async (sound: NotificationSoundId = selectedSound) => {
      const context = await prepareContext();
      if (!context) return false;
      playSound(context, sound);
      return true;
    },
    [prepareContext, selectedSound],
  );

  const enable = useCallback(
    async (playPreview = false) => {
      if (playPreview) return preview();
      return Boolean(await prepareContext());
    },
    [prepareContext, preview],
  );

  const selectSound = useCallback(
    (sound: NotificationSoundId) => {
      setSelectedSound(sound);
      window.localStorage.setItem(storageKey, sound);
      void preview(sound);
    },
    [preview],
  );

  useEffect(() => {
    if (isEnabled) return;
    const unlockAudio = () => void enable();

    window.addEventListener("pointerdown", unlockAudio, { passive: true });
    window.addEventListener("keydown", unlockAudio);
    return () => {
      window.removeEventListener("pointerdown", unlockAudio);
      window.removeEventListener("keydown", unlockAudio);
    };
  }, [enable, isEnabled]);

  useEffect(
    () => () => {
      void contextRef.current?.close();
      contextRef.current = null;
    },
    [],
  );

  const play = useCallback(() => {
    void prepareContext().then((context) => {
      if (context) playSound(context, selectedSound);
    });
  }, [prepareContext, selectedSound]);

  return {
    enable,
    isEnabled,
    isSupported,
    play,
    preview,
    selectedSound,
    selectSound,
  };
}
