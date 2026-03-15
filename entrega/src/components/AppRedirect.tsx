import { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";
import { supabase } from "@/integrations/supabase/client";

const AppRedirect = () => {
  const navigate = useNavigate();
  const { profile, loading, user } = useAuth();

  useEffect(() => {
    if (loading) return;

    // If loading finished but there's no user at all, go to login
    if (!user) {
      navigate("/login", { replace: true });
      return;
    }

    // If user exists but profile hasn't loaded yet, wait a tick
    if (!profile) return;

    const redirect = async () => {
      if (!profile.onboarded) {
        navigate("/onboarding", { replace: true });
        return;
      }

      const { data: threshold } = await supabase
        .from("app_settings")
        .select("value")
        .eq("key", "welcome_back_days_threshold")
        .single();

      const days = parseInt(threshold?.value ?? "7");
      const lastLogin = profile.last_login ? new Date(profile.last_login) : null;
      const now = new Date();

      if (lastLogin) {
        const diffDays = Math.floor((now.getTime() - lastLogin.getTime()) / (1000 * 60 * 60 * 24));
        if (diffDays >= days) {
          navigate("/welcome-back", { replace: true });
          return;
        }
      }

      navigate("/today", { replace: true });
    };

    redirect();
  }, [profile, loading, user, navigate]);

  return (
    <div className="flex min-h-screen items-center justify-center bg-background">
      <p className="font-serif-display text-sm text-foreground/25 animate-breathe">COR</p>
    </div>
  );
};

export default AppRedirect;
