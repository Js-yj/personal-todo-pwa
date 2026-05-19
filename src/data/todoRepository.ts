import { createDefaultSections } from "../domain/todo";
import type { Section, SectionInput, SectionUpdate, Todo, TodoInput, TodoUpdate } from "../types";
import { createClient } from "@supabase/supabase-js";
import type { DirectSupabaseConfig } from "../lib/env";

export interface TodoRepository {
  listSections(): Promise<Section[]>;
  createSection(input: SectionInput): Promise<Section>;
  updateSection(id: string, patch: SectionUpdate): Promise<Section>;
  deleteSection(id: string): Promise<void>;
  listTodos(options?: { includeDeleted?: boolean }): Promise<Todo[]>;
  createTodo(input: TodoInput): Promise<Todo>;
  updateTodo(id: string, patch: TodoUpdate): Promise<Todo>;
  deleteTodo(id: string): Promise<void>;
  restoreTodo(id: string): Promise<Todo>;
  bootstrap?(): Promise<void>;
}

export function createLocalTodoRepository(fixedNow?: string): TodoRepository {
  let sections = createDefaultSections(now());
  let todos: Todo[] = [
    {
      id: "todo-demo-1",
      sectionId: "work",
      title: "整理今天最重要的三件事",
      notes: "这是本地演示数据；配置同步后会使用云端数据。",
      dueDate: todayDate(now()),
      isImportant: true,
      isUrgent: true,
      isPinned: true,
      isCompleted: false,
      completedAt: null,
      position: 0,
      deletedAt: null,
      createdAt: now(),
      updatedAt: now()
    },
    {
      id: "todo-demo-2",
      sectionId: "life",
      title: "给家里买水果",
      notes: "",
      dueDate: null,
      isImportant: false,
      isUrgent: false,
      isPinned: false,
      isCompleted: false,
      completedAt: null,
      position: 1,
      deletedAt: null,
      createdAt: now(),
      updatedAt: now()
    }
  ];
  let nextTodo = 1;
  let nextSection = 1;

  function now(): string {
    return fixedNow ?? new Date().toISOString();
  }

  return {
    async listSections() {
      return clone(sections).sort((a, b) => a.position - b.position);
    },
    async createSection(input) {
      const section: Section = {
        id: `section-${nextSection++}`,
        name: input.name.trim(),
        color: input.color,
        position: sections.length,
        createdAt: now(),
        updatedAt: now()
      };
      sections = [...sections, section];
      return clone(section);
    },
    async updateSection(id, patch) {
      const index = sections.findIndex((section) => section.id === id);
      if (index === -1) throw new Error("Section not found");
      const updated = {
        ...sections[index],
        ...patch,
        name: patch.name?.trim() ?? sections[index].name,
        updatedAt: now()
      };
      sections = replaceAt(sections, index, updated);
      return clone(updated);
    },
    async deleteSection(id) {
      sections = sections.filter((section) => section.id !== id);
      const fallback = sections[0]?.id ?? "work";
      todos = todos.map((todo) => (todo.sectionId === id ? { ...todo, sectionId: fallback, updatedAt: now() } : todo));
    },
    async listTodos(options = {}) {
      const visible = options.includeDeleted ? todos : todos.filter((todo) => !todo.deletedAt);
      return clone(visible).sort((a, b) => a.position - b.position || a.createdAt.localeCompare(b.createdAt));
    },
    async createTodo(input) {
      const timestamp = now();
      const todo: Todo = {
        id: `todo-${nextTodo++}`,
        sectionId: input.sectionId,
        title: input.title.trim(),
        notes: input.notes?.trim() ?? "",
        dueDate: input.dueDate ?? null,
        isImportant: input.isImportant ?? false,
        isUrgent: input.isUrgent ?? false,
        isPinned: input.isPinned ?? false,
        isCompleted: false,
        completedAt: null,
        position: todos.length,
        deletedAt: null,
        createdAt: timestamp,
        updatedAt: timestamp
      };
      todos = [...todos, todo];
      return clone(todo);
    },
    async updateTodo(id, patch) {
      const index = todos.findIndex((todo) => todo.id === id);
      if (index === -1) throw new Error("Todo not found");
      const current = todos[index];
      const isCompleted = patch.isCompleted ?? current.isCompleted;
      const updated: Todo = {
        ...current,
        ...patch,
        title: patch.title?.trim() ?? current.title,
        notes: patch.notes?.trim() ?? current.notes,
        dueDate: patch.dueDate === undefined ? current.dueDate : patch.dueDate,
        isCompleted,
        completedAt: isCompleted ? patch.completedAt ?? current.completedAt ?? now() : null,
        updatedAt: now()
      };
      todos = replaceAt(todos, index, updated);
      return clone(updated);
    },
    async deleteTodo(id) {
      await this.updateTodo(id, { completedAt: undefined });
      const index = todos.findIndex((todo) => todo.id === id);
      if (index === -1) throw new Error("Todo not found");
      todos = replaceAt(todos, index, { ...todos[index], deletedAt: now(), updatedAt: now() });
    },
    async restoreTodo(id) {
      const index = todos.findIndex((todo) => todo.id === id);
      if (index === -1) throw new Error("Todo not found");
      const updated = { ...todos[index], deletedAt: null, updatedAt: now() };
      todos = replaceAt(todos, index, updated);
      return clone(updated);
    },
    async bootstrap() {
      return undefined;
    }
  };
}

export function createApiTodoRepository(options: { baseUrl: string; syncCode: string }): TodoRepository {
  const request = async <T>(path: string, init: RequestInit = {}): Promise<T> => {
    const response = await fetch(`${options.baseUrl}${path}`, {
      ...init,
      headers: {
        "content-type": "application/json",
        "x-sync-code": options.syncCode,
        ...init.headers
      }
    });

    if (!response.ok) {
      const error = await response.json().catch(() => ({ error: "请求失败" }));
      throw new Error(error.error ?? "请求失败");
    }

    if (response.status === 204) return undefined as T;
    return response.json() as Promise<T>;
  };

  return {
    listSections: () => request<Section[]>("/api/sections"),
    createSection: (input) => request<Section>("/api/sections", { method: "POST", body: JSON.stringify(input) }),
    updateSection: (id, patch) => request<Section>("/api/sections", { method: "PATCH", body: JSON.stringify({ id, ...patch }) }),
    deleteSection: (id) => request<void>(`/api/sections?id=${encodeURIComponent(id)}`, { method: "DELETE" }),
    listTodos: (options = {}) => request<Todo[]>(`/api/todos${options.includeDeleted ? "?includeDeleted=1" : ""}`),
    createTodo: (input) => request<Todo>("/api/todos", { method: "POST", body: JSON.stringify(input) }),
    updateTodo: (id, patch) => request<Todo>("/api/todos", { method: "PATCH", body: JSON.stringify({ id, ...patch }) }),
    deleteTodo: (id) => request<void>(`/api/todos?id=${encodeURIComponent(id)}`, { method: "DELETE" }),
    restoreTodo: (id) => request<Todo>("/api/todos", { method: "PATCH", body: JSON.stringify({ id, deletedAt: null }) }),
    bootstrap: () => request<void>("/api/bootstrap", { method: "POST" })
  };
}

export function createLockedTodoRepository(message = "同步码不正确"): TodoRepository {
  const reject = async () => {
    throw new Error(message);
  };
  return {
    listSections: reject,
    createSection: reject,
    updateSection: reject,
    deleteSection: reject,
    listTodos: reject,
    createTodo: reject,
    updateTodo: reject,
    deleteTodo: reject,
    restoreTodo: reject,
    bootstrap: reject
  };
}

export function createDirectSupabaseTodoRepository(config: DirectSupabaseConfig): TodoRepository {
  const supabase = createClient(config.url, config.serviceRoleKey, {
    auth: {
      persistSession: false,
      autoRefreshToken: false
    }
  });

  return {
    async bootstrap() {
      const { data, error } = await supabase
        .from("sections")
        .select("id")
        .eq("workspace_id", config.workspaceId)
        .is("deleted_at", null)
        .limit(1);
      if (error) throw error;
      if (data?.length) return;
      const rows = createDefaultSections(new Date().toISOString()).map((section) => ({
        workspace_id: config.workspaceId,
        name: section.name,
        color: section.color,
        position: section.position
      }));
      const { error: insertError } = await supabase.from("sections").insert(rows);
      if (insertError) throw insertError;
    },
    async listSections() {
      const { data, error } = await supabase
        .from("sections")
        .select("id,name,color,position,created_at,updated_at")
        .eq("workspace_id", config.workspaceId)
        .is("deleted_at", null)
        .order("position", { ascending: true });
      if (error) throw error;
      return (data ?? []).map(sectionFromRow);
    },
    async createSection(input) {
      const { count, error: countError } = await supabase
        .from("sections")
        .select("id", { count: "exact", head: true })
        .eq("workspace_id", config.workspaceId);
      if (countError) throw countError;
      const { data, error } = await supabase
        .from("sections")
        .insert({ workspace_id: config.workspaceId, name: input.name.trim(), color: input.color, position: count ?? 0 })
        .select("id,name,color,position,created_at,updated_at")
        .single();
      if (error) throw error;
      return sectionFromRow(data);
    },
    async updateSection(id, patch) {
      const { data, error } = await supabase
        .from("sections")
        .update({ name: patch.name?.trim(), color: patch.color, position: patch.position })
        .eq("workspace_id", config.workspaceId)
        .eq("id", id)
        .select("id,name,color,position,created_at,updated_at")
        .single();
      if (error) throw error;
      return sectionFromRow(data);
    },
    async deleteSection(id) {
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
        const { error: todoError } = await supabase
          .from("todos")
          .update({ section_id: fallback.id })
          .eq("workspace_id", config.workspaceId)
          .eq("section_id", id);
        if (todoError) throw todoError;
      }
      const { error } = await supabase
        .from("sections")
        .update({ deleted_at: new Date().toISOString() })
        .eq("workspace_id", config.workspaceId)
        .eq("id", id);
      if (error) throw error;
    },
    async listTodos(options = {}) {
      let query = supabase.from("todos").select("*").eq("workspace_id", config.workspaceId).order("position", { ascending: true });
      if (!options.includeDeleted) query = query.is("deleted_at", null);
      const { data, error } = await query;
      if (error) throw error;
      return (data ?? []).map(todoFromRow);
    },
    async createTodo(input) {
      const { count, error: countError } = await supabase
        .from("todos")
        .select("id", { count: "exact", head: true })
        .eq("workspace_id", config.workspaceId);
      if (countError) throw countError;
      const { data, error } = await supabase
        .from("todos")
        .insert({
          workspace_id: config.workspaceId,
          section_id: input.sectionId,
          title: input.title.trim(),
          notes: input.notes?.trim() ?? "",
          due_date: input.dueDate || null,
          is_important: Boolean(input.isImportant),
          is_urgent: Boolean(input.isUrgent),
          is_pinned: Boolean(input.isPinned),
          position: count ?? 0
        })
        .select("*")
        .single();
      if (error) throw error;
      return todoFromRow(data);
    },
    async updateTodo(id, patch) {
      const isCompleted = typeof patch.isCompleted === "boolean" ? patch.isCompleted : undefined;
      const { data, error } = await supabase
        .from("todos")
        .update(
          removeUndefined({
            section_id: patch.sectionId,
            title: patch.title?.trim(),
            notes: patch.notes?.trim(),
            due_date: patch.dueDate === undefined ? undefined : patch.dueDate || null,
            is_important: patch.isImportant,
            is_urgent: patch.isUrgent,
            is_pinned: patch.isPinned,
            is_completed: isCompleted,
            completed_at: isCompleted === undefined ? patch.completedAt : isCompleted ? patch.completedAt ?? new Date().toISOString() : null,
            position: patch.position
          })
        )
        .eq("workspace_id", config.workspaceId)
        .eq("id", id)
        .select("*")
        .single();
      if (error) throw error;
      return todoFromRow(data);
    },
    async deleteTodo(id) {
      const { error } = await supabase
        .from("todos")
        .update({ deleted_at: new Date().toISOString() })
        .eq("workspace_id", config.workspaceId)
        .eq("id", id);
      if (error) throw error;
    },
    async restoreTodo(id) {
      const { data, error } = await supabase
        .from("todos")
        .update({ deleted_at: null })
        .eq("workspace_id", config.workspaceId)
        .eq("id", id)
        .select("*")
        .single();
      if (error) throw error;
      return todoFromRow(data);
    }
  };
}

function clone<T>(value: T): T {
  return JSON.parse(JSON.stringify(value)) as T;
}

function replaceAt<T>(items: T[], index: number, value: T): T[] {
  return [...items.slice(0, index), value, ...items.slice(index + 1)];
}

function todayDate(iso: string): string {
  return iso.slice(0, 10);
}

function sectionFromRow(row: {
  id: string;
  name: string;
  color: string;
  position: number;
  created_at: string;
  updated_at: string;
}): Section {
  return {
    id: row.id,
    name: row.name,
    color: row.color,
    position: row.position,
    createdAt: row.created_at,
    updatedAt: row.updated_at
  };
}

function todoFromRow(row: {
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
}): Todo {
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
