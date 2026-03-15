import { useState, useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";
import type { Meditation, Audio } from "@/types/database";

export const useTodayMeditation = () => {
  const [meditation, setMeditation] = useState<Meditation | null>(null);
  const [audioVariants, setAudioVariants] = useState<Audio[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchToday = async () => {
      try {
        const today = new Date().toLocaleDateString("sv-SE"); // YYYY-MM-DD in local timezone

        const { data, error: dbError } = await supabase
          .from("meditations")
          .select("*")
          .eq("publish_date", today)
          .eq("active", true)
          .limit(1)
          .maybeSingle(); // maybeSingle() returns null instead of throwing when no row found

        if (dbError) {
          setError(dbError.message);
          setLoading(false);
          return;
        }

        if (data) {
          setMeditation(data as any);

          const { data: audios, error: audioError } = await supabase
            .from("audios")
            .select("*")
            .eq("meditation_id", data.id)
            .order("variant_minutes", { ascending: true });

          if (!audioError && audios) {
            setAudioVariants(audios as any);
          }
        }
      } catch (e) {
        setError("Error de conexión");
      } finally {
        setLoading(false);
      }
    };

    fetchToday();
  }, []);

  return { meditation, audioVariants, loading, error };
};
