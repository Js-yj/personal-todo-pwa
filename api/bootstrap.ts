import type { VercelRequest, VercelResponse } from "./_lib/vercel";
import { createDefaultSections } from "../src/domain/todo";
import { handleApiError, methodNotAllowed, sendNoContent } from "./_lib/handlers";
import { requireSyncCode } from "./_lib/config";
import { createSupabaseAdmin } from "./_lib/supabase";

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method !== "POST") {
    methodNotAllowed(res);
    return;
  }

  try {
    const config = requireSyncCode(req);
    const supabase = createSupabaseAdmin(config);
    const { data: existing, error: selectError } = await supabase
      .from("sections")
      .select("id")
      .eq("workspace_id", config.workspaceId)
      .is("deleted_at", null)
      .limit(1);

    if (selectError) throw selectError;
    if (!existing?.length) {
      const now = new Date().toISOString();
      const rows = createDefaultSections(now).map((section) => ({
        workspace_id: config.workspaceId,
        name: section.name,
        color: section.color,
        position: section.position
      }));
      const { error } = await supabase.from("sections").insert(rows);
      if (error) throw error;
    }

    sendNoContent(res);
  } catch (error) {
    handleApiError(res, error);
  }
}
