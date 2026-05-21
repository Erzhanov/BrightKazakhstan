import { supabase } from "@/integrations/supabase/client";

/** Record a moderator action. Best-effort: never throws into UI. */
export async function logModAction(
  moderatorId: string,
  action: string,
  targetType: string,
  targetId: string | null,
  details: Record<string, unknown> = {},
) {
  try {
    await supabase.from("moderation_logs").insert({
      moderator_id: moderatorId,
      action,
      target_type: targetType,
      target_id: targetId,
      details: details as never,
    });
  } catch (e) {
    // eslint-disable-next-line no-console
    console.warn("[modlog] failed", e);
  }
}
