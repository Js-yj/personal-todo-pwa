import { CheckCircle2, Plus } from "lucide-react";
import { selectCompactTodos } from "../domain/todo";
import type { Section, Todo, TodoUpdate } from "../types";
import { TaskCard } from "./TaskCard";

interface CompactViewProps {
  sections: Section[];
  todos: Todo[];
  today: string;
  onAdd: () => void;
  onEdit: (todo: Todo) => void;
  onToggleComplete: (todo: Todo) => void;
  onDelete: (todo: Todo) => void;
  onUpdateTodo: (todo: Todo, patch: TodoUpdate) => void;
}

export function CompactView(props: CompactViewProps) {
  const tasks = selectCompactTodos(props.todos, props.today, 6);

  return (
    <section className="mx-auto max-w-md space-y-3">
      <div className="rounded-lg bg-slate-950 p-4 text-white shadow-soft">
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <CheckCircle2 size={20} className="text-teal-300" />
            <h2 className="text-base font-semibold tracking-normal">小组件</h2>
          </div>
          <button
            type="button"
            onClick={props.onAdd}
            className="flex h-9 w-9 items-center justify-center rounded-md bg-white/10 text-white transition hover:bg-white/20"
            aria-label="添加任务"
          >
            <Plus size={18} />
          </button>
        </div>
        <p className="mt-1 text-xs text-slate-300">{props.today}</p>
      </div>

      {tasks.length ? (
        tasks.map((todo) => (
          <TaskCard
            key={todo.id}
            compact
            todo={todo}
            section={props.sections.find((section) => section.id === todo.sectionId)}
            {...props}
          />
        ))
      ) : (
        <div className="rounded-lg border border-dashed border-slate-300 bg-white p-6 text-center text-sm text-slate-500">没有待处理任务</div>
      )}
    </section>
  );
}
