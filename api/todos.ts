import type { VercelRequest, VercelResponse } from "./_lib/vercel";
import type { Todo } from "../src/types";
import { requireSyncCode } from "./_lib/config";
import { handleApiError, methodNotAllowed, readJson, readQueryString, sendJson, sendNoContent } from "./_lib/handlers";
import { createSupabaseAdmin } from "./_lib/supabase";

interface TodoRow {
  id: string;
  section_id: string;
  title: string;
  notes: string;
  due_date: string | null;
  is_important: boolean;
  is_urgent: boolean;
  is_pinned: boolean;
  is_completed: boolean;
  completed_at: string | null;
  position: number;
  deleted_at: string | null;
  created_at: string;
  updated_at: string;
}

export default async function handler(req: VercelRequest, res: VercelResponse) {
  try {
    const config = requireSyncCode(req);
    const supabase = createSupabaseAdmin(config);

    if (req.method === "GET") {
      let query = supabase.from("todos").select("*").eq("workspace_id", config.workspaceId).order("position", { ascending: true });
      if (readQueryString(req, "includeDeleted") !== "1") query = query.is("deleted_at", null);
      const { data, error } = await query;
      if (error) throw error;
      sendJson(res, 200, (data ?? []).map(todoFromRow));
      return;
    }

    if (req.method === "POST") {
      const body = readJson<Record<string, unknown>>(req);
      const { count, error: countError } = await supabase
        .from("todos")
        .select("id", { count: "exact", head: true })
        .eq("workspace_id", config.workspaceId);
      if (countError) throw countError;
      const { data, error } = await supabase
        .from("todos")
        .insert({
          workspace_id: config.workspaceId,
          section_id: body.sectionId,
          title: String(body.title ?? "").trim(),
          notes: String(body.notes ?? "").trim(),
          due_date: body.dueDate || null,
          is_important: Boolean(body.isImportant),
          is_urgent: Boolean(body.isUrgent),
          is_pinned: Boolean(body.isPinned),
          position: count ?? 0
        })
        .select("*")
        .single();
      if (error) throw error;
      sendJson(res, 201, todoFromRow(data));
      return;
    }

    if (req.method === "PATCH") {
      const body = readJson<Record<string, unknown> & { id?: string }>(req);
      const isCompleted = typeof body.isCompleted === "boolean" ? body.isCompleted : undefined;
      const patch = {
        section_id: body.sectionId,
        title: typeof body.title === "string" ? body.title.trim() : undefined,
        notes: typeof body.notes === "string" ? body.notes.trim() : undefined,
        due_date: body.dueDate === undefined ? undefined : body.dueDate || null,
        is_important: body.isImportant,
        is_urgent: body.isUrgent,
        is_pinned: body.isPinned,
        is_completed: isCompleted,
        completed_at: isCompleted === undefined ? body.completedAt : isCompleted ? body.completedAt ?? new Date().toISOString() : null,
        position: body.position,
        deleted_at: body.deletedAt === undefined ? undefined : body.deletedAt
      };
      const { data, error } = await supabase
        .from("todos")
        .update(removeUndefined(patch))
        .eq("workspace_id", config.workspaceId)
        .eq("id", body.id)
        .select("*")
        .single();
      if (error) throw error;
      sendJson(res, 200, todoFromRow(data));
      return;
    }

    if (req.method === "DELETE") {
      const id = readQueryString(req, "id");
      const { error } = await supabase
        .from("todos")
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

function todoFromRow(row: TodoRow): Todo {
  return {
    id: row.id,
    sectionId: row.section_id,
    title: row.title,
    notes: row.notes,
    dueDate: row.due_date,
    isImportant: row.is_important,
    isUrgent: row.is_urgent,
    isPinned: row.is_pinned,
    isCompleted: row.is_completed,
    completedAt: row.completed_at,
    position: row.position,
    deletedAt: row.deleted_at,
    createdAt: row.created_at,
    updatedAt: row.updated_at
  };
}

function removeUndefined<T extends Record<string, unknown>>(value: T): T {
  return Object.fromEntries(Object.entries(value).filter(([, entry]) => entry !== undefined)) as T;
}
