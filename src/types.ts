export type Quadrant =
  | "important-urgent"
  | "important-not-urgent"
  | "not-important-urgent"
  | "not-important-not-urgent";

export type ViewName = "today" | "all" | "completed";

export interface Section {
  id: string;
  name: string;
  color: string;
  position: number;
  createdAt: string;
  updatedAt: string;
}

export interface Todo {
  id: string;
  sectionId: string;
  title: string;
  notes: string;
  dueDate: string | null;
  isImportant: boolean;
  isUrgent: boolean;
  isPinned: boolean;
  isCompleted: boolean;
  completedAt: string | null;
  position: number;
  deletedAt: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface TodoInput {
  title: string;
  sectionId: string;
  notes?: string;
  dueDate?: string | null;
  isImportant?: boolean;
  isUrgent?: boolean;
  isPinned?: boolean;
}

export type TodoUpdate = Partial<TodoInput> & {
  isCompleted?: boolean;
  completedAt?: string | null;
  position?: number;
};

export interface SectionInput {
  name: string;
  color: string;
}

export type SectionUpdate = Partial<SectionInput> & {
  position?: number;
};
