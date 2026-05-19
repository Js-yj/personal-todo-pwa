import { selectVisibleTodos } from "../domain/todo";
import type { Section, Todo, TodoUpdate } from "../types";
import { TaskCard } from "./TaskCard";

interface ViewProps {
  sections: Section[];
  todos: Todo[];
  today: string;
  onAdd: () => void;
  onEdit: (todo: Todo) => void;
  onToggleComplete: (todo: Todo) => void;
  onDelete: (todo: Todo) => void;
  onUpdateTodo: (todo: Todo, patch: TodoUpdate) => void;
}

export function TodayView(props: ViewProps) {
  const tasks = selectVisibleTodos(props.todos, { view: "today", today: props.today });
  return (
    <section className="space-y-4">
      <ViewHeader title="今天要处理" count={tasks.length} onAdd={props.onAdd} />
      <TaskList
        {...props}
        tasks={tasks}
        emptyTitle="今天很清爽"
        emptyDescription="没有置顶、逾期或今天到期的任务。"
      />
    </section>
  );
}

export function TaskList({
  tasks,
  sections,
  emptyTitle,
  emptyDescription,
  onAdd,
  ...handlers
}: {
  tasks: Todo[];
  sections: Section[];
  emptyTitle: string;
  emptyDescription: string;
  onAdd: () => void;
  onEdit: (todo: Todo) => void;
  onToggleComplete: (todo: Todo) => void;
  onDelete: (todo: Todo) => void;
  onRestore?: (todo: Todo) => void;
  onUpdateTodo: (todo: Todo, patch: TodoUpdate) => void;
}) {
  if (!tasks.length) {
    return (
      <div className="rounded-lg border border-dashed border-slate-300 bg-white p-8 text-center">
        <p className="text-base font-semibold">{emptyTitle}</p>
        <p className="mt-2 text-sm text-slate-500">{emptyDescription}</p>
        <button type="button" onClick={onAdd} className="mt-5 rounded-md bg-teal-700 px-4 py-2 text-sm font-semibold text-white">
          新任务
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {tasks.map((todo) => (
        <TaskCard key={todo.id} todo={todo} section={sections.find((section) => section.id === todo.sectionId)} {...handlers} />
      ))}
    </div>
  );
}

export function ViewHeader({ title, count, onAdd }: { title: string; count: number; onAdd: () => void }) {
  return (
    <div className="flex items-center justify-between gap-3">
      <div>
        <h2 className="text-lg font-semibold tracking-normal">{title}</h2>
        <p className="text-sm text-slate-500">{count} 项</p>
      </div>
      <button type="button" onClick={onAdd} className="rounded-md border border-slate-300 bg-white px-3 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50">
        添加
      </button>
    </div>
  );
}
