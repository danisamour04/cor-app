import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useTodayMeditation } from "@/hooks/useTodayMeditation";
import { useAuth } from "@/contexts/AuthContext";
import HamburgerMenu from "@/components/HamburgerMenu";

const DURATION_OPTIONS = [10, 20, 30];

const formatDate = () => {
  const now = new Date();
  return now.toLocaleDateString("es-ES", {
    weekday: "long",
    day: "numeric",
    month: "long",
  });
};

const HomeScreen = () => {
  const navigate = useNavigate();
  const { meditation, audioVariants, loading, error } = useTodayMeditation();
  const { profile } = useAuth();
  const [selectedDuration, setSelectedDuration] = useState<number>(10);

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-background">
        <p className="font-serif-display text-sm text-foreground/25 animate-breathe">COR</p>
      </div>
    );
  }

  if (!meditation) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-background px-8">
        <HamburgerMenu />
        <p className="font-serif-display text-xl font-light text-foreground/50 animate-sacred-fade-in">
          {error ? "No se pudo cargar la meditación" : "Hoy descansa en el silencio"}
        </p>
        <p className="mt-6 text-[15px] font-light leading-[1.9] text-foreground/35 animate-sacred-fade-in text-center" style={{ animationDelay: "0.3s", opacity: 0 }}>
          {error
            ? "Verifica tu conexión e intenta de nuevo."
            : "No hay meditación publicada para hoy.\nVuelve mañana."}
        </p>
        {error && (
          <button
            onClick={() => window.location.reload()}
            className="mt-10 text-[10px] uppercase tracking-[0.3em] text-foreground/40 transition-colors hover:text-foreground/60"
          >
            Reintentar
          </button>
        )}
      </div>
    );
  }

  // Find audio for selected duration, fallback to any available
  const selectedAudio = audioVariants.find((a) => a.variant_minutes === selectedDuration)
    || audioVariants[0]
    || null;

  const availableDurations = DURATION_OPTIONS.filter((d) =>
    audioVariants.some((a) => a.variant_minutes === d)
  );

  return (
    <div className="flex min-h-screen flex-col bg-background px-8 pb-16 pt-20">
      <HamburgerMenu />
      {/* Date */}
      <header className="animate-sacred-fade-in">
        <p className="text-[11px] uppercase tracking-[0.3em] text-muted-foreground">
          {formatDate()}
        </p>
      </header>

      {/* Gospel reference */}
      {meditation.scripture_reference && (
        <section
          className="mt-8 animate-sacred-fade-in"
          style={{ animationDelay: "0.2s", opacity: 0 }}
        >
          <p className="text-[11px] uppercase tracking-[0.2em] text-muted-foreground/50">
            {meditation.scripture_reference}
          </p>
        </section>
      )}

      {/* Title: Audio-first emphasis */}
      <section
        className="mt-10 animate-sacred-fade-in"
        style={{ animationDelay: "0.3s", opacity: 0 }}
      >
        <h1 className="font-serif-display text-2xl font-light tracking-wide text-foreground/80">
          Meditación guiada de hoy
        </h1>
      </section>

      {/* Highlighted phrase */}
      {meditation.highlighted_phrase && (
        <section
          className="mt-10 animate-sacred-fade-in"
          style={{ animationDelay: "0.5s", opacity: 0 }}
        >
          <p className="max-w-[300px] font-serif-display text-[20px] font-light italic leading-[1.8] text-foreground/60">
            «{meditation.highlighted_phrase}»
          </p>
        </section>
      )}

      {/* Short intro text */}
      <section
        className="mt-10 animate-sacred-fade-in"
        style={{ animationDelay: "0.6s", opacity: 0 }}
      >
        <p className="max-w-[320px] text-[15px] font-light leading-[2] text-foreground/50">
          {meditation.main_text.split("\n\n")[0]}
        </p>
      </section>

      {/* Separator */}
      <div
        className="mx-auto my-14 h-px w-10 bg-foreground/10 animate-sacred-fade-in"
        style={{ animationDelay: "0.7s", opacity: 0 }}
      />

      {/* Duration selector */}
      <section
        className="flex flex-col items-center animate-sacred-fade-in"
        style={{ animationDelay: "0.8s", opacity: 0 }}
      >
        <p className="text-[11px] uppercase tracking-[0.3em] text-muted-foreground/50 mb-6">
          Duración
        </p>
        <div className="flex gap-8">
          {DURATION_OPTIONS.map((min) => {
            const available = availableDurations.includes(min) || availableDurations.length === 0;
            return (
              <button
                key={min}
                onClick={() => setSelectedDuration(min)}
                className={`flex h-14 w-14 items-center justify-center border font-serif-display text-lg transition-all duration-500 ${
                  selectedDuration === min
                    ? "border-foreground/25 text-foreground/70"
                    : available
                    ? "border-foreground/8 text-foreground/35 hover:border-foreground/18 hover:text-foreground/55"
                    : "border-foreground/5 text-foreground/15 cursor-default"
                }`}
              >
                {min}
              </button>
            );
          })}
        </div>
        <p className="mt-3 text-[10px] tracking-[0.25em] text-muted-foreground/35">
          minutos
        </p>
      </section>

      {/* Main CTA: Play meditation */}
      <section
        className="mt-14 flex flex-col items-center animate-sacred-fade-in"
        style={{ animationDelay: "1s", opacity: 0 }}
      >
        <button
          onClick={() =>
            navigate("/meditation", {
              state: {
                meditationId: meditation.id,
                audioUrl: selectedAudio?.file_url || null,
                duration: selectedDuration,
                title: meditation.title,
                scriptureReference: meditation.scripture_reference,
                mainText: meditation.main_text,
              },
            })
          }
          className="flex h-24 w-24 items-center justify-center rounded-full border border-foreground/15 text-foreground/50 transition-all duration-500 hover:border-foreground/30 hover:text-foreground/75 hover:shadow-[0_0_40px_-10px_hsl(35_12%_74%/0.15)]"
          aria-label="Comenzar meditación"
        >
          <svg width="22" height="28" viewBox="0 0 22 28" fill="currentColor">
            <polygon points="0,0 22,14 0,28" />
          </svg>
        </button>
        <p className="mt-6 text-[11px] uppercase tracking-[0.35em] text-foreground/40">
          Comenzar oración
        </p>
      </section>

      {/* Footer spacer */}
      <div className="mt-auto pt-16" />
    </div>
  );
};

export default HomeScreen;
