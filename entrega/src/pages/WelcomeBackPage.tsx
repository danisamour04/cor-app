import { useNavigate } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";

const WelcomeBackPage = () => {
  const navigate = useNavigate();
  const { profile } = useAuth();

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-background px-8">
      <div className="max-w-[280px] text-center animate-sacred-fade-in">
        <p className="font-serif-display text-xl font-light text-foreground/60">
          Bienvenido de vuelta
          {profile?.name ? `, ${profile.name}` : ""}
        </p>
        <p className="mt-8 text-[13px] font-light leading-[2] text-foreground/35">
          Te hemos echado de menos. El silencio te estaba esperando.
        </p>
      </div>

      {/* Navigate to /today directly — going to /home would re-trigger AppRedirect
          and could loop back here if last_login hasn't been updated yet */}
      <button
        onClick={() => navigate("/today", { replace: true })}
        className="mt-16 text-[10px] uppercase tracking-[0.3em] text-foreground/40 transition-colors duration-500 hover:text-foreground/60 animate-sacred-fade-in"
        style={{ animationDelay: "0.5s", opacity: 0 }}
      >
        Continuar
      </button>
    </div>
  );
};

export default WelcomeBackPage;
