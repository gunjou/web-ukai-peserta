"use client";

import {
  Gauge,
  Loader2,
  Maximize,
  Minimize,
  Pause,
  Play,
  RotateCcw,
  RotateCw,
  Volume1,
  Volume2,
  VolumeX,
} from "lucide-react";
import { ReactNode, useCallback, useEffect, useRef, useState } from "react";

interface Props {
  src: string;
  // Overlay (watermark, logo) dirender di dalam container agar tetap tampil saat fullscreen.
  children?: ReactNode;
}

const SPEEDS = [0.5, 0.75, 1, 1.25, 1.5, 2];
const SKIP = 10;
const HIDE_DELAY = 2500;

// Presigned URL berubah tiap dimuat; path tanpa query = key R2 yang stabil untuk simpan posisi.
const resumeKey = (src: string) => `video-pos:${src.split("?")[0]}`;

export function formatTime(sec: number) {
  if (!Number.isFinite(sec) || sec < 0) sec = 0;
  const h = Math.floor(sec / 3600);
  const m = Math.floor((sec % 3600) / 60);
  const s = Math.floor(sec % 60);
  const mm = h ? String(m).padStart(2, "0") : String(m);
  return `${h ? `${h}:` : ""}${mm}:${String(s).padStart(2, "0")}`;
}

export default function VideoPlayer({ src, children }: Props) {
  const containerRef = useRef<HTMLDivElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const hideTimer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const lastTap = useRef(0);

  const [playing, setPlaying] = useState(false);
  const [waiting, setWaiting] = useState(true);
  const [current, setCurrent] = useState(0);
  const [duration, setDuration] = useState(0);
  const [buffered, setBuffered] = useState(0);
  const [volume, setVolume] = useState(1);
  const [muted, setMuted] = useState(false);
  const [speed, setSpeed] = useState(1);
  const [speedOpen, setSpeedOpen] = useState(false);
  const [fullscreen, setFullscreen] = useState(false);
  const [showControls, setShowControls] = useState(true);
  const [error, setError] = useState(false);
  const [flash, setFlash] = useState<string | null>(null);
  const [resumeAt, setResumeAt] = useState<number | null>(null);

  const v = () => videoRef.current;

  const poke = useCallback(() => {
    setShowControls(true);
    clearTimeout(hideTimer.current);
    hideTimer.current = setTimeout(() => {
      if (!videoRef.current?.paused) setShowControls(false);
    }, HIDE_DELAY);
  }, []);

  const showFlash = (text: string) => {
    setFlash(text);
    setTimeout(() => setFlash(null), 600);
  };

  const togglePlay = useCallback(() => {
    const el = v();
    if (!el) return;
    if (el.paused) el.play().catch(() => {});
    else el.pause();
  }, []);

  const skip = useCallback((delta: number) => {
    const el = v();
    if (!el) return;
    el.currentTime = Math.min(Math.max(el.currentTime + delta, 0), el.duration || 0);
    showFlash(delta > 0 ? `+${delta}s` : `${delta}s`);
  }, []);

  const toggleMute = useCallback(() => {
    const el = v();
    if (el) el.muted = !el.muted;
  }, []);

  const toggleFullscreen = useCallback(() => {
    const box = containerRef.current;
    if (!box) return;
    if (document.fullscreenElement) document.exitFullscreen();
    else if (box.requestFullscreen) box.requestFullscreen();
    // iOS Safari tidak mendukung fullscreen elemen biasa; pakai fullscreen native video.
    else (v() as HTMLVideoElement & { webkitEnterFullscreen?: () => void })?.webkitEnterFullscreen?.();
  }, []);

  const changeSpeed = (s: number) => {
    const el = v();
    if (el) el.playbackRate = s;
    setSpeed(s);
    setSpeedOpen(false);
  };

  // Simpan posisi tonton tiap 5 detik & saat pause.
  const savePos = useCallback(() => {
    const el = v();
    if (!el || !el.duration) return;
    const key = resumeKey(src);
    // Hampir selesai → hapus agar dibuka lagi mulai dari awal.
    if (el.currentTime > el.duration - 15) localStorage.removeItem(key);
    else if (el.currentTime > 5) localStorage.setItem(key, String(Math.floor(el.currentTime)));
  }, [src]);

  useEffect(() => {
    const onFs = () => setFullscreen(!!document.fullscreenElement);
    document.addEventListener("fullscreenchange", onFs);
    return () => document.removeEventListener("fullscreenchange", onFs);
  }, []);

  useEffect(() => {
    const t = setInterval(() => !v()?.paused && savePos(), 5000);
    return () => {
      clearInterval(t);
      savePos();
      clearTimeout(hideTimer.current);
    };
  }, [savePos]);

  // Pintasan keyboard (abaikan saat mengetik di input).
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement)?.tagName;
      if (tag === "INPUT" || tag === "TEXTAREA" || e.ctrlKey || e.metaKey || e.altKey) return;
      const k = e.key.toLowerCase();
      const actions: Record<string, () => void> = {
        " ": togglePlay,
        k: togglePlay,
        j: () => skip(-SKIP),
        arrowleft: () => skip(-SKIP),
        l: () => skip(SKIP),
        arrowright: () => skip(SKIP),
        m: toggleMute,
        f: toggleFullscreen,
      };
      if (actions[k]) {
        e.preventDefault();
        actions[k]();
        poke();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [togglePlay, skip, toggleMute, toggleFullscreen, poke]);

  const onLoadedMetadata = () => {
    const el = v();
    if (!el) return;
    setDuration(el.duration);
    const saved = Number(localStorage.getItem(resumeKey(src)));
    if (saved > 5 && saved < el.duration - 15) {
      el.currentTime = saved;
      setResumeAt(saved);
      setTimeout(() => setResumeAt(null), 4000);
    }
  };

  const onProgress = () => {
    const el = v();
    if (el && el.buffered.length && el.duration) {
      setBuffered(el.buffered.end(el.buffered.length - 1) / el.duration);
    }
  };

  // Ketuk dua kali di sisi kiri/kanan = mundur/maju (HP); ketuk sekali = play/pause.
  const onSurfaceClick = (e: React.MouseEvent<HTMLDivElement>) => {
    const now = Date.now();
    const rect = e.currentTarget.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width;
    if (now - lastTap.current < 300 && (x < 0.35 || x > 0.65)) {
      skip(x < 0.35 ? -SKIP : SKIP);
      lastTap.current = 0;
      return;
    }
    lastTap.current = now;
    togglePlay();
    poke();
  };

  const restart = () => {
    const el = v();
    if (!el) return;
    el.currentTime = 0;
    localStorage.removeItem(resumeKey(src));
    setResumeAt(null);
  };

  const pct = duration ? (current / duration) * 100 : 0;
  const VolumeIcon = muted || volume === 0 ? VolumeX : volume < 0.5 ? Volume1 : Volume2;
  const btn = "p-2 rounded-full hover:bg-white/15 transition focus:outline-none focus-visible:ring-2 focus-visible:ring-primary";

  return (
    <div
      ref={containerRef}
      onMouseMove={poke}
      onMouseLeave={() => playing && setShowControls(false)}
      className={`relative w-full h-full bg-black select-none overflow-hidden group ${
        showControls ? "" : "cursor-none"
      }`}
    >
      <video
        ref={videoRef}
        src={src}
        autoPlay
        playsInline
        preload="metadata"
        controlsList="nodownload"
        disablePictureInPicture
        onContextMenu={(e) => e.preventDefault()}
        onPlay={() => {
          setPlaying(true);
          poke();
        }}
        onPause={() => {
          setPlaying(false);
          setShowControls(true);
          savePos();
        }}
        onWaiting={() => setWaiting(true)}
        onPlaying={() => setWaiting(false)}
        onCanPlay={() => setWaiting(false)}
        onTimeUpdate={() => setCurrent(v()?.currentTime || 0)}
        onLoadedMetadata={onLoadedMetadata}
        onDurationChange={() => setDuration(v()?.duration || 0)}
        onProgress={onProgress}
        onVolumeChange={() => {
          setVolume(v()?.volume ?? 1);
          setMuted(!!v()?.muted);
        }}
        onEnded={() => localStorage.removeItem(resumeKey(src))}
        onError={() => {
          setError(true);
          setWaiting(false);
        }}
        className="w-full h-full object-contain"
      />

      {/* Permukaan klik (play/pause, ketuk dua kali untuk skip) */}
      <div className="absolute inset-0 z-[5]" onClick={onSurfaceClick} />

      {children}

      {/* Loading */}
      {waiting && !error && (
        <div className="absolute inset-0 z-[220] flex items-center justify-center pointer-events-none">
          <Loader2 className="w-12 h-12 text-white/90 animate-spin" />
        </div>
      )}

      {/* Error (biasanya link kedaluwarsa) */}
      {error && (
        <div className="absolute inset-0 z-[230] flex flex-col items-center justify-center gap-2 bg-black/80 text-white text-center px-6">
          <p className="font-semibold">Video tidak dapat diputar.</p>
          <p className="text-sm text-white/70">Link video mungkin sudah kedaluwarsa. Tutup lalu muat ulang halaman.</p>
        </div>
      )}

      {/* Tombol play besar saat jeda */}
      {!playing && !waiting && !error && (
        <button
          onClick={togglePlay}
          aria-label="Putar"
          className="absolute z-[220] top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-20 h-20 rounded-full bg-primary/90 hover:bg-primary hover:scale-105 shadow-2xl flex items-center justify-center transition"
        >
          <Play className="w-9 h-9 text-white fill-white ml-1" />
        </button>
      )}

      {/* Flash skip */}
      {flash && (
        <div className="absolute z-[220] top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 px-4 py-2 rounded-full bg-black/60 text-white font-semibold pointer-events-none">
          {flash}
        </div>
      )}

      {/* Toast lanjut tonton */}
      {resumeAt !== null && (
        <div className="absolute z-[225] left-4 bottom-24 flex items-center gap-3 rounded-xl bg-black/75 backdrop-blur px-4 py-2 text-sm text-white">
          <span>Melanjutkan dari {formatTime(resumeAt)}</span>
          <button onClick={restart} className="font-semibold text-primary hover:underline">
            Mulai dari awal
          </button>
        </div>
      )}

      {/* Kontrol */}
      <div
        className={`absolute inset-x-0 bottom-0 z-[220] px-3 md:px-5 pb-3 pt-12 bg-gradient-to-t from-black/90 via-black/50 to-transparent text-white transition-opacity duration-300 ${
          showControls ? "opacity-100" : "opacity-0 pointer-events-none"
        }`}
      >
        {/* Seek bar */}
        <div className="relative h-4 flex items-center group/seek">
          <div className="absolute inset-x-0 h-1 group-hover/seek:h-1.5 transition-all rounded-full bg-white/25 overflow-hidden">
            <div className="absolute inset-y-0 left-0 bg-white/40" style={{ width: `${buffered * 100}%` }} />
            <div className="absolute inset-y-0 left-0 bg-primary" style={{ width: `${pct}%` }} />
          </div>
          <div
            className="absolute w-3.5 h-3.5 rounded-full bg-primary shadow scale-0 group-hover/seek:scale-100 transition-transform pointer-events-none"
            style={{ left: `calc(${pct}% - 7px)` }}
          />
          <input
            type="range"
            min={0}
            max={duration || 0}
            step={0.1}
            value={current}
            onChange={(e) => {
              const el = v();
              if (el) el.currentTime = Number(e.target.value);
            }}
            aria-label="Posisi video"
            className="absolute inset-0 w-full opacity-0 cursor-pointer"
          />
        </div>

        <div className="mt-1 flex items-center gap-1 md:gap-2">
          <button onClick={togglePlay} className={btn} aria-label={playing ? "Jeda" : "Putar"}>
            {playing ? <Pause className="w-5 h-5 fill-white" /> : <Play className="w-5 h-5 fill-white" />}
          </button>
          <button onClick={() => skip(-SKIP)} className={btn} aria-label="Mundur 10 detik">
            <RotateCcw className="w-5 h-5" />
          </button>
          <button onClick={() => skip(SKIP)} className={btn} aria-label="Maju 10 detik">
            <RotateCw className="w-5 h-5" />
          </button>

          {/* Volume */}
          <div className="flex items-center group/vol">
            <button onClick={toggleMute} className={btn} aria-label={muted ? "Bunyikan" : "Bisukan"}>
              <VolumeIcon className="w-5 h-5" />
            </button>
            <input
              type="range"
              min={0}
              max={1}
              step={0.05}
              value={muted ? 0 : volume}
              onChange={(e) => {
                const el = v();
                if (!el) return;
                el.volume = Number(e.target.value);
                el.muted = el.volume === 0;
              }}
              aria-label="Volume"
              className="hidden md:block w-0 opacity-0 group-hover/vol:w-20 group-hover/vol:opacity-100 focus:w-20 focus:opacity-100 transition-all accent-[var(--primary)] cursor-pointer"
            />
          </div>

          <span className="text-xs md:text-sm tabular-nums text-white/90 ml-1">
            {formatTime(current)} / {formatTime(duration)}
          </span>

          <div className="ml-auto flex items-center gap-1">
            {/* Kecepatan */}
            <div className="relative">
              <button
                onClick={() => setSpeedOpen((o) => !o)}
                className={`${btn} flex items-center gap-1 text-xs font-semibold`}
                aria-label="Kecepatan putar"
              >
                <Gauge className="w-5 h-5" />
                {speed}x
              </button>
              {speedOpen && (
                <div className="absolute bottom-12 right-0 min-w-24 rounded-xl bg-black/90 backdrop-blur border border-white/10 py-1 shadow-xl">
                  {SPEEDS.map((s) => (
                    <button
                      key={s}
                      onClick={() => changeSpeed(s)}
                      className={`block w-full px-4 py-1.5 text-left text-sm hover:bg-white/10 ${
                        s === speed ? "text-primary font-semibold" : ""
                      }`}
                    >
                      {s === 1 ? "Normal" : `${s}x`}
                    </button>
                  ))}
                </div>
              )}
            </div>

            <button onClick={toggleFullscreen} className={btn} aria-label={fullscreen ? "Keluar layar penuh" : "Layar penuh"}>
              {fullscreen ? <Minimize className="w-5 h-5" /> : <Maximize className="w-5 h-5" />}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
