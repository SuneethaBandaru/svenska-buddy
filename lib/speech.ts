"use client";

import { text, type Lang } from "@/lib/i18n/text";
import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from "react";

const noSubscribe = () => () => {};


function useBrowserSupport(check: () => boolean) {
  return useSyncExternalStore(noSubscribe, check, () => false);
}

const hasSpeechSynthesis = () => "speechSynthesis" in window;


export function pickSwedishVoice(voices: SpeechSynthesisVoice[]) {
  const swedish = voices.filter((v) => v.lang.toLowerCase().replace("_", "-").startsWith("sv"));
  if (swedish.length === 0) return null;
  const score = (v: SpeechSynthesisVoice) =>
    (/natural/i.test(v.name) ? 4 : 0) +
    (/online|google/i.test(v.name) ? 2 : 0) +
    (v.lang.toLowerCase().replace("_", "-") === "sv-se" ? 1 : 0);
  return [...swedish].sort((a, b) => score(b) - score(a))[0];
}

export function useSpeak() {
  const supported = useBrowserSupport(hasSpeechSynthesis);
  const [speakingId, setSpeakingId] = useState<number | null>(null);
  const [noSwedishVoice, setNoSwedishVoice] = useState(false);
  const voiceRef = useRef<SpeechSynthesisVoice | null>(null);

  useEffect(() => {
    if (!supported) return;
    const load = () => {
      const voices = window.speechSynthesis.getVoices();
      voiceRef.current = pickSwedishVoice(voices);
      setNoSwedishVoice(voices.length > 0 && !voiceRef.current);
    };
    const timer = setTimeout(load, 0);
    window.speechSynthesis.addEventListener("voiceschanged", load);
    return () => {
      clearTimeout(timer);
      window.speechSynthesis.removeEventListener("voiceschanged", load);
      window.speechSynthesis.cancel();
    };
  }, [supported]);

  const stop = useCallback(() => {
    if (!supported) return;
    window.speechSynthesis.cancel();
    setSpeakingId(null);
  }, [supported]);

  const speak = useCallback(
    (text: string, id: number) => {
      if (!supported) return;
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.lang = "sv-SE";
      utterance.rate = 0.9;
      if (voiceRef.current) utterance.voice = voiceRef.current;
      utterance.onend = () => setSpeakingId((cur) => (cur === id ? null : cur));
      utterance.onerror = () => setSpeakingId((cur) => (cur === id ? null : cur));
      setSpeakingId(id);
      window.speechSynthesis.speak(utterance);
    },
    [supported]
  );

  return { supported, noSwedishVoice, speak, stop, speakingId };
}

type RecognitionResult = { isFinal: boolean; 0: { transcript: string } };
type RecognitionEvent = { resultIndex: number; results: ArrayLike<RecognitionResult> };
type Recognition = {
  lang: string;
  interimResults: boolean;
  continuous: boolean;
  start: () => void;
  stop: () => void;
  abort: () => void;
  onresult: ((e: RecognitionEvent) => void) | null;
  onerror: ((e: { error: string }) => void) | null;
  onend: (() => void) | null;
};
type RecognitionConstructor = new () => Recognition;

function getRecognition(): RecognitionConstructor | null {
  if (typeof window === "undefined") return null;
  const w = window as unknown as { SpeechRecognition?: RecognitionConstructor; webkitSpeechRecognition?: RecognitionConstructor };
  return w.SpeechRecognition ?? w.webkitSpeechRecognition ?? null;
}

export function voiceErrorMessage(code: string, lang: Lang = "en") {
  const t = text[lang].voice;
  if (code === "not-allowed" || code === "service-not-allowed")
    return t.blocked;
  if (code === "no-speech") return t.nothingHeard;
  if (code === "audio-capture") return t.noMicrophone;
  return t.failed;
}

export function useVoiceInput(onText: (text: string) => void, lang: Lang = "en") {
  const supported = useBrowserSupport(() => !!getRecognition());
  const [listening, setListening] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const recRef = useRef<Recognition | null>(null);
  const onTextRef = useRef(onText);

  useEffect(() => {
    onTextRef.current = onText;
  });

  useEffect(() => () => recRef.current?.abort(), []);

  const start = useCallback(() => {
    const Rec = getRecognition();
    if (!Rec) return;
    setError(null);
    const rec = new Rec();
    rec.lang = "sv-SE";
    rec.interimResults = true;
    rec.continuous = false;
    rec.onresult = (e) => {
      let text = "";
      for (let i = 0; i < e.results.length; i++) text += e.results[i][0].transcript;
      onTextRef.current(text.trim());
    };
    rec.onerror = (e) => {
      if (e.error !== "aborted") setError(voiceErrorMessage(e.error, lang));
    };
    rec.onend = () => setListening(false);
    recRef.current = rec;
    setListening(true);
    rec.start();
  }, [lang]);

  const stop = useCallback(() => {
    recRef.current?.stop();
  }, []);

  return { supported, listening, error, start, stop };
}
