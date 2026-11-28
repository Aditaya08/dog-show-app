import { useEffect, useRef, useState } from 'react';

const projectId = 'XKLxCQ3y3LfFNxcjfY7v';
const sdkUrl = 'https://cdn.jsdelivr.net/gh/hiunicornstudio/unicornstudio.js@v2.6.1/dist/unicornStudio.umd.js';
const playbackKey = 'cynora:home-entrance:v2';

interface UnicornStudioRuntime {
  init: () => Promise<unknown[]>;
  destroy: () => void;
}

declare global {
  interface Window {
    UnicornStudio?: UnicornStudioRuntime;
  }
}

let sdkPromise: Promise<UnicornStudioRuntime> | undefined;

function loadSdk(): Promise<UnicornStudioRuntime> {
  if (window.UnicornStudio) return Promise.resolve(window.UnicornStudio);
  if (sdkPromise) return sdkPromise;

  const loadingPromise = new Promise<UnicornStudioRuntime>((resolve, reject) => {
    const script = document.createElement('script');
    script.src = sdkUrl;
    script.async = true;
    script.dataset.cynoraUnicornSdk = 'true';
    script.onload = () => window.UnicornStudio
      ? resolve(window.UnicornStudio)
      : reject(new Error('Unicorn Studio SDK loaded without its runtime API'));
    script.onerror = () => {
      script.remove();
      reject(new Error('Unicorn Studio SDK could not be loaded'));
    };
    document.head.append(script);
  }).catch((error: unknown) => {
    sdkPromise = undefined;
    throw error;
  });
  sdkPromise = loadingPromise;
  return loadingPromise;
}

function hasPlayed() {
  try {
    return window.sessionStorage.getItem(playbackKey) === '1';
  } catch {
    return false;
  }
}

function rememberPlayback() {
  try {
    window.sessionStorage.setItem(playbackKey, '1');
  } catch {
    return;
  }
}

export default function HomeEntrance() {
  const containerRef = useRef<HTMLDivElement>(null);
  const runtimeRef = useRef<UnicornStudioRuntime | null>(null);
  const [play, setPlay] = useState(false);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
    const updatePlayback = () => setPlay(!reducedMotion.matches && !hasPlayed());
    updatePlayback();
    reducedMotion.addEventListener('change', updatePlayback);
    return () => reducedMotion.removeEventListener('change', updatePlayback);
  }, []);

  useEffect(() => {
    if (!play || !containerRef.current) return undefined;
    let cancelled = false;
    let timer: number | undefined;

    void loadSdk().then(async (runtime) => {
      if (cancelled || !containerRef.current) return;
      runtimeRef.current = runtime;
      await runtime.init();
      if (cancelled) return;
      rememberPlayback();
      timer = window.setTimeout(() => setPlay(false), 4200);
    }).catch(() => {
      runtimeRef.current?.destroy();
      runtimeRef.current = null;
      if (!cancelled) setFailed(true);
    });

    return () => {
      cancelled = true;
      if (timer !== undefined) window.clearTimeout(timer);
      runtimeRef.current?.destroy();
      runtimeRef.current = null;
    };
  }, [play]);

  return (
    <figure className="w-full max-w-md justify-self-end overflow-hidden" aria-hidden="true">
      {play && !failed ? (
        <div
          ref={containerRef}
          className="aspect-[8/5] w-full bg-[var(--color-text-primary)]"
          data-us-project={projectId}
          data-us-scale="0.8"
          data-us-alttext="Cynora — The art of canine competition"
          data-us-arialabel="Cynora opening effect"
        />
      ) : (
        <div className="flex aspect-[8/5] w-full flex-col items-center justify-center border-y-2 border-[var(--color-warning)] bg-[var(--color-text-primary)] px-4 text-center text-[var(--color-background-surface)]">
          <span className="font-[family-name:var(--font-family-heading)] text-3xl font-semibold tracking-tight sm:text-4xl">Cynora.</span>
          <span className="mt-2 font-[family-name:var(--font-family-body)] text-xs tracking-[0.14em] sm:text-sm">The art of canine competition</span>
        </div>
      )}
    </figure>
  );
}
