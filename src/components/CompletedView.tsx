import type { Section, Todo, TodoUpdate } from "../types";
import { TaskCard } from "./TaskCard";
import { TaskList, ViewHeader } from "./TodayView";

interface CompletedViewProps {
  sections: Section[];
  todos: Todo[];
  allTodos: Todo[];
  today: string;
  onAdd: () => void;
  onEdit: (todo: Todo) => void;
  onToggleComplete: (todo: Todo) => void;
  onDelete: (todo: Todo) => void;
  onRestore: (todo: Todo) => void;
  onUpdateTodo: (todo: Todo, patch: TodoUpdate) => void;
}

export function CompletedView(props: CompletedViewProps) {
  const completed = [...props.todos]
    .filter((todo) => todo.isCompleted)
    .sort((a, b) => (b.completedAt ?? "").localeCompare(a.completedAt ?? ""));
  const deleted = props.allTodos.filter((todo) => todo.deletedAt);

  return (
    <section className="space-y-5">
      <ViewHeader title="已完成" count={completed.length} onAdd={props.onAdd} />
      <TaskList {...props} tasks={completed} emptyTitle="还没有完成项" emptyDescription="完成后的任务会出现在这里。" />
      {deleted.length ? (
        <section className="space-y-3">
          <h3 className="text-sm font-semibold text-slate-700">最近删除</h3>
          {deleted.map((todo) => (
            <TaskCard key={todo.id} todo={todo} section={props.sections.find((section) => section.id === todo.sectionId)} {...props} />
          ))}
        </section>
      ) : null}
    </section>
  );
}
