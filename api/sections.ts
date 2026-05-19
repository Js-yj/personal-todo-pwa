import type { VercelRequest, VercelResponse } from "./_lib/vercel";
import type { Section } from "../src/types";
import { requireSyncCode } from "./_lib/config";
import { handleApiError, methodNotAllowed, readJson, readQueryString, sendJson, sendNoContent } from "./_lib/handlers";
import { createSupabaseAdmin } from "./_lib/supabase";

interface SectionRow {
  id: string;
  name: string;
  color: string;
  position: number;
  created_at: string;
  updated_at: string;
}

export default async function handler(req: VercelRequest, res: VercelResponse) {
  try {
    const config = requireSyncCode(req);
    const supabase = createSupabaseAdmin(config);

    if (req.method === "GET") {
      const { data, error } = await supabase
        .from("sections")
        .select("id,name,color,position,created_at,updated_at")
        .eq("workspace_id", config.workspaceId)
        .is("deleted_at", null)
        .order("position", { ascending: true });
      if (error) throw error;
      sendJson(res, 200, (data ?? []).map(sectionFromRow));
      return;
    }

    if (req.method === "POST") {
      const body = readJson<{ name?: string; color?: string }>(req);
      const { count, error: countError } = await supabase
        .from("sections")
        .select("id", { count: "exact", head: true })
        .eq("workspace_id", config.workspaceId);
      if (countError) throw countError;
      const { data, error } = await supabase
        .from("sections")
        .insert({
          workspace_id: config.workspaceId,
          name: String(body.name ?? "").trim(),
          color: String(body.color ?? "#0f766e"),
          position: count ?? 0
        })
        .select("id,name,color,position,created_at,updated_at")
        .single();
      if (error) throw error;
      sendJson(res, 201, sectionFromRow(data));
      return;
    }

    if (req.method === "PATCH") {
      const body = readJson<{ id?: string; name?: string; color?: string; position?: number }>(req);
      const { data, error } = await supabase
        .from("sections")
        .update({
          name: body.name?.trim(),
          color: body.color,
          position: body.position
        })
        .eq("workspace_id", config.workspaceId)
        .eq("id", body.id)
        .select("id,name,color,position,created_at,updated_at")
        .single();
      if (error) throw error;
      sendJson(res, 200, sectionFromRow(data));
      return;
    }

    if (req.method === "DELETE") {
      const id = readQueryString(req, "id");
      const { data: fallback } = await supabase
        .from("sections")
        .select("id")
        .eq("workspace_id", config.workspaceId)
        .is("deleted_at", null)
        .neq("id", id)
        .order("position", { ascending: true })
        .limit(1)
        .maybeSingle();
      if (fallback?.id) {
        await supabase.from("todos").update({ section_id: fallback.id }).eq("workspace_id", config.workspaceId).eq("section_id", id);
      }
      const { error } = await supabase
        .from("sections")
        .update({ deleted_at: new Date().toISOString() })
        .eq("workspace_id", config.workspaceId)
        .eq("id", id);
      if (error) throw error;
      sendNoContent(res);
      return;
    }

    methodNotAllowed(res);
  } catch (error) {
    handleApiError(res, error);
  }
}

function sectionFromRow(row: SectionRow): Section {
  return {
    id: row.id,
    name: row.name,
    color: row.color,
    position: row.position,
    createdAt: row.created_at,
    updatedAt: row.updated_at
  };
}
