import { useState, useEffect, useCallback, useRef } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { useStreak } from "@/hooks/useStreak";

// SVG circular progress ring
const ProgressRing = ({ fraction }: { fraction: number }) => {
  const radius = 44;
  const stroke = 0.5;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference * (1 - fraction);
  return (
    <svg
      width="120"
      height="120"
      viewBox="0 0 120 120"
      className="absolute inset-0 -rotate-90"
      style={{ top: "50%", left: "50%", transform: "translate(-50%, -50%) rotate(-90deg)", position: "absolute" }}
    >
      {/* Track */}
      <circle
        cx="60" cy="60" r={radius}
        fill="none"
        stroke="currentColor"
        strokeWidth={stroke}
        className="text-foreground/8"
      />
      {/* Progress */}
      <circle
        cx="60" cy="60" r={radius}
        fill="none"
        stroke="currentColor"
        strokeWidth={stroke}
        strokeDasharray={circumference}
        strokeDashoffset={offset}
        strokeLinecap="round"
        className="text-foreground/30 transition-all duration-1000 ease-linear"
      />
    </svg>
  );
};

const MeditationMode = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { completeMeditation } = useStreak();

  const {
    meditationId,
    audioUrl,
    duration: durationMinutes,
    title,
    scriptureReference,
    mainText,
  } = (location.state as any) || {};

  const audioRef = useRef<HTMLAudioElement>(null);
  const [playing, setPlaying] = useState(false);
  const [secondsLeft, setSecondsLeft] = useState<number>(durationMinutes ? durationMinutes * 60 : 600);
  const [started, setStarted] = useState(false);
  const [finished, setFinished] = useState(false);
  const [startTime, setStartTime] = useState<number | null>(null);
  const [showText, setShowText] = useState(false);

  const totalSeconds = durationMinutes ? durationMinutes * 60 : 600;

  const handleStart = useCallback(() => {
    setStarted(true);
    setStartTime(Date.now());
    if (audioRef.current && audioUrl) {
      audioRef.current.play();
      setPlaying(true);
    }
  }, [audioUrl]);

  const handleEnd = useCallback(async () => {
    if (meditationId && startTime) {
      const dur = Math.floor((Date.now() - startTime) / 1000);
      await completeMeditation(meditationId, dur);
    }
    navigate("/today", { replace: true });
  }, [navigate, meditationId, startTime, completeMeditation]);

  const togglePlay = () => {
    if (!audioRef.current) return;
    if (playing) {
      audioRef.current.pause();
    } else {
      audioRef.current.play();
    }
    setPlaying(!playing);
  };

  // Countdown timer — only ticks when not paused (audio playing, or no audio)
  // For audio sessions: timer follows audio play state
  // For silent sessions: timer always runs once started
  const timerRunning = started && !finished && (audioUrl ? playing : true);

  useEffect(() => {
    if (!timerRunning) return;
    if (secondsLeft <= 0) {
      setFinished(true);
      if (audioRef.current) audioRef.current.pause();
      setPlaying(false);
      return;
    }
    const interval = setInterval(() => {
      setSecondsLeft((prev) => prev - 1);
    }, 1000);
    return () => clearInterval(interval);
  }, [timerRunning, secondsLeft, finished]);

  const formatTime = (s: number) => {
    const m = Math.floor(s / 60);
    const sec = s % 60;
    return `${m}:${sec.toString().padStart(2, "0")}`;
  };

  const progressFraction = 1 - secondsLeft / totalSeconds;

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-background px-8 relative overflow-hidden">
      {audioUrl && (
        <audio
          ref={audioRef}
          src={audioUrl}
          preload="auto"
          onEnded={() => setPlaying(false)}
        />
      )}

      {/* Pre-start screen */}
      {!started && (
        <div className="text-center animate-sacred-fade-in">
          <p className="text-[11px] uppercase tracking-[0.3em] text-muted-foreground/50 mb-4">
            {scriptureReference || "Meditación guiada"}
          </p>
          <h1 className="font-serif-display text-2xl font-light text-foreground/70 mb-2">
            {title || "Oración"}
          </h1>
          <p className="text-[15px] font-light text-foreground/40 mb-16">
            {durationMinutes} minutos
          </p>

          <button
            onClick={handleStart}
            className="flex mx-auto h-24 w-24 items-center justify-center rounded-full border border-foreground/15 text-foreground/50 transition-all duration-500 hover:border-foreground/30 hover:text-foreground/70"
            aria-label="Comenzar"
          >
            <svg width="22" height="28" viewBox="0 0 22 28" fill="currentColor">
              <polygon points="0,0 22,14 0,28" />
            </svg>
          </button>
          <p className="mt-6 text-[11px] uppercase tracking-[0.35em] text-foreground/35">
            Comenzar
          </p>

          <button
            onClick={() => navigate("/today", { replace: true })}
            className="mt-16 text-[10px] uppercase tracking-[0.3em] text-muted-foreground/25 transition-colors hover:text-muted-foreground/45"
          >
            Volver
          </button>
        </div>
      )}

      {/* Active meditation */}
      {started && !finished && (
        <div className="text-center animate-very-slow-fade-in">
          {/* Circular timer */}
          <div className="relative flex items-center justify-center mb-16" style={{ width: 120, height: 120, margin: "0 auto 4rem" }}>
            <ProgressRing fraction={progressFraction} />
            <p className="text-[15px] font-extralight tabular-nums text-foreground/30 animate-breathe relative z-10">
              {formatTime(secondsLeft)}
            </p>
          </div>

          {/* Play/Pause */}
          {audioUrl && (
            <button
              onClick={togglePlay}
              className="mx-auto flex h-16 w-16 items-center justify-center rounded-full border border-foreground/10 text-foreground/40 transition-all duration-500 hover:text-foreground/60 mb-16"
              aria-label={playing ? "Pausar" : "Reproducir"}
            >
              {playing ? (
                <svg width="14" height="18" viewBox="0 0 14 18" fill="currentColor">
                  <rect x="0" y="0" width="4" height="18" />
                  <rect x="10" y="0" width="4" height="18" />
                </svg>
              ) : (
                <svg width="14" height="18" viewBox="0 0 14 18" fill="currentColor">
                  <polygon points="0,0 14,9 0,18" />
                </svg>
              )}
            </button>
          )}

          {/* Optional text toggle */}
          {mainText && (
            <>
              <button
                onClick={() => setShowText(!showText)}
                className="text-[10px] uppercase tracking-[0.3em] text-muted-foreground/20 transition-colors hover:text-muted-foreground/40"
              >
                {showText ? "Ocultar texto" : "Ver evangelio"}
              </button>

              {showText && (
                <div className="mt-10 max-w-[300px] mx-auto animate-sacred-fade-in">
                  {mainText.split("\n\n").map((p: string, i: number) => (
                    <p key={i} className="text-[14px] font-light leading-[2.1] text-foreground/35 mb-4">
                      {p}
                    </p>
                  ))}
                </div>
              )}
            </>
          )}

          {/* Exit */}
          <button
            onClick={() => navigate("/today", { replace: true })}
            className="fixed bottom-10 left-1/2 -translate-x-1/2 text-[9px] uppercase tracking-[0.35em] text-muted-foreground/20 transition-colors hover:text-muted-foreground/40"
          >
            Salir
          </button>
        </div>
      )}

      {/* Finished */}
      {finished && (
        <div className="text-center animate-sacred-fade-in">
          <p className="font-serif-display text-xl font-light italic text-foreground/50 mb-4">
            Amén
          </p>
          <p className="text-[14px] font-light text-foreground/35 mb-12">
            Gracias por este momento de oración.
          </p>
          <button
            onClick={handleEnd}
            className="text-[11px] uppercase tracking-[0.3em] text-foreground/40 transition-colors duration-500 hover:text-foreground/60"
          >
            Finalizar
          </button>
        </div>
      )}
    </div>
  );
};

export default MeditationMode;
