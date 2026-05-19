import type { Quadrant, Section, Todo, ViewName } from "../types";

export const quadrantMeta: Record<Quadrant, { label: string; tone: string; hint: string }> = {
  "important-urgent": {
    label: "重要且紧急",
    tone: "rose",
    hint: "现在处理"
  },
  "important-not-urgent": {
    label: "重要不紧急",
    tone: "blue",
    hint: "安排时间"
  },
  "not-important-urgent": {
    label: "紧急不重要",
    tone: "amber",
    hint: "快速处理"
  },
  "not-important-not-urgent": {
    label: "不重要不紧急",
    tone: "slate",
    hint: "有空再看"
  }
};

export function getQuadrant(flags: Pick<Todo, "isImportant" | "isUrgent">): Quadrant {
  if (flags.isImportant && flags.isUrgent) return "important-urgent";
  if (flags.isImportant) return "important-not-urgent";
  if (flags.isUrgent) return "not-important-urgent";
  return "not-important-not-urgent";
}

export function applyQuadrant<T extends Pick<Todo, "isImportant" | "isUrgent">>(item: T, quadrant: Quadrant): T {
  const flags = quadrantToFlags(quadrant);
  return { ...item, ...flags };
}

export function quadrantToFlags(quadrant: Quadrant): Pick<Todo, "isImportant" | "isUrgent"> {
  return {
    isImportant: quadrant === "important-urgent" || quadrant === "important-not-urgent",
    isUrgent: quadrant === "important-urgent" || quadrant === "not-important-urgent"
  };
}

export function createDefaultSections(now: string = new Date().toISOString()): Section[] {
  return [
    { id: "work", name: "工作", color: "#0f766e", position: 0, createdAt: now, updatedAt: now },
    { id: "life", name: "生活", color: "#f97316", position: 1, createdAt: now, updatedAt: now },
    { id: "study", name: "学习", color: "#2563eb", position: 2, createdAt: now, updatedAt: now },
    { id: "health", name: "健康", color: "#be123c", position: 3, createdAt: now, updatedAt: now }
  ];
}

export function selectVisibleTodos(
  todos: Todo[],
  options: { view: ViewName; today: string; sectionId?: string; quadrant?: Quadrant }
): Todo[] {
  const filtered = todos.filter((todo) => {
    if (todo.deletedAt) return false;
    if (options.sectionId && todo.sectionId !== options.sectionId) return false;
    if (options.quadrant && getQuadrant(todo) !== options.quadrant) return false;
    if (options.view === "completed") return todo.isCompleted;
    if (todo.isCompleted) return false;
    if (options.view === "today") return todo.isPinned || isDueOnOrBefore(todo, options.today);
    return true;
  });

  if (options.view === "completed") {
    return filtered.sort((a, b) => compareTextDesc(a.completedAt, b.completedAt) || comparePosition(a, b));
  }

  if (options.view === "today") {
    return filtered.sort((a, b) => todayRank(a, options.today) - todayRank(b, options.today) || compareDueDate(a, b) || comparePosition(a, b));
  }

  return filtered.sort(comparePosition);
}

export function selectCompactTodos(todos: Todo[], today: string, limit = 5): Todo[] {
  return todos
    .filter((todo) => !todo.deletedAt && !todo.isCompleted)
    .sort((a, b) => compactRank(a, today) - compactRank(b, today) || compareDueDate(a, b) || comparePosition(a, b))
    .slice(0, limit);
}

export function groupTodosBySection(todos: Todo[], sections: Section[]): Array<{ section: Section; todos: Todo[] }> {
  const openTodos = todos.filter((todo) => !todo.deletedAt && !todo.isCompleted);
  return [...sections]
    .sort((a, b) => a.position - b.position || a.name.localeCompare(b.name, "zh-CN"))
    .map((section) => ({
      section,
      todos: openTodos.filter((todo) => todo.sectionId === section.id).sort(comparePosition)
    }))
    .filter((group) => group.todos.length > 0);
}

function todayRank(todo: Todo, today: string): number {
  if (todo.isPinned) return 0;
  if (todo.dueDate && todo.dueDate < today) return 1;
  if (todo.dueDate === today) return 2;
  return 3;
}

function compactRank(todo: Todo, today: string): number {
  if (todo.isPinned) return 0;
  if (isDueOnOrBefore(todo, today)) return 1;
  if (todo.isUrgent) return 2;
  if (todo.isImportant) return 3;
  return 4;
}

function isDueOnOrBefore(todo: Todo, today: string): boolean {
  return Boolean(todo.dueDate && todo.dueDate <= today);
}

function compareDueDate(a: Todo, b: Todo): number {
  if (a.dueDate && b.dueDate) return a.dueDate.localeCompare(b.dueDate);
  if (a.dueDate) return -1;
  if (b.dueDate) return 1;
  return 0;
}

function comparePosition(a: Pick<Todo, "position" | "createdAt">, b: Pick<Todo, "position" | "createdAt">): number {
  return a.position - b.position || a.createdAt.localeCompare(b.createdAt);
}

function compareTextDesc(a: string | null, b: string | null): number {
  if (a && b) return b.localeCompare(a);
  if (a) return -1;
  if (b) return 1;
  return 0;
}
