import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";

/** Returns today's date as YYYY-MM-DD in the LOCAL timezone (not UTC).
 *  Using UTC was causing the streak to break for users in UTC-6 (Mexico)
 *  when meditating after 6pm, since ISO string would roll to the next day. */
const localToday = (): string => {
  const d = new Date();
  const yyyy = d.getFullYear();
  const mm = String(d.getMonth() + 1).padStart(2, "0");
  const dd = String(d.getDate()).padStart(2, "0");
  return `${yyyy}-${mm}-${dd}`;
};

/** Difference in calendar days between two YYYY-MM-DD strings.
 *  Using noon (T12:00:00) avoids DST edge cases. */
const daysBetween = (a: string, b: string): number => {
  const msA = new Date(a + "T12:00:00").getTime();
  const msB = new Date(b + "T12:00:00").getTime();
  return Math.round(Math.abs(msA - msB) / (1000 * 60 * 60 * 24));
};

export const useStreak = () => {
  const { user, refreshProfile } = useAuth();

  const completeMeditation = async (meditationId: string, durationSeconds: number) => {
    if (!user) return;

    const today = localToday();

    // Fetch profile BEFORE recording to check for duplicate completion
    const { data: profile } = await supabase
      .from("profiles")
      .select("streak_count, last_meditation_date")
      .eq("user_id", user.id)
      .single();

    if (!profile) return;

    const lastDate = profile.last_meditation_date as string | null;

    // Guard: already completed today — skip silently to avoid duplicate records
    if (lastDate === today) return;

    // Record completion
    await supabase.from("meditation_completions").insert({
      user_id: user.id,
      meditation_id: meditationId,
      duration_seconds: durationSeconds,
    } as any);

    // Calculate new streak
    let newStreak = 1;
    if (lastDate) {
      const diff = daysBetween(lastDate, today);
      if (diff === 1) {
        // Consecutive day — extend streak
        newStreak = (profile.streak_count ?? 0) + 1;
      }
      // diff > 1 → streak resets to 1
    }

    await supabase
      .from("profiles")
      .update({
        streak_count: newStreak,
        last_meditation_date: today,
      } as any)
      .eq("user_id", user.id);

    await refreshProfile();
  };

  return { completeMeditation };
};
