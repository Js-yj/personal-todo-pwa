import { getQuadrant, quadrantMeta } from "../domain/todo";
import type { Quadrant, Section, Todo, TodoUpdate } from "../types";
import { TaskCard } from "./TaskCard";
import { ViewHeader } from "./TodayView";

interface MatrixViewProps {
  sections: Section[];
  todos: Todo[];
  onAdd: () => void;
  onEdit: (todo: Todo) => void;
  onToggleComplete: (todo: Todo) => void;
  onDelete: (todo: Todo) => void;
  onUpdateTodo: (todo: Todo, patch: TodoUpdate) => void;
}

const quadrants: Quadrant[] = ["important-urgent", "important-not-urgent", "not-important-urgent", "not-important-not-urgent"];

export function MatrixView(props: MatrixViewProps) {
  const openTodos = props.todos.filter((todo) => !todo.isCompleted && !todo.deletedAt);
  return (
    <section className="space-y-4">
      <ViewHeader title="四象限" count={openTodos.length} onAdd={props.onAdd} />
      <div className="grid gap-4 lg:grid-cols-2">
        {quadrants.map((quadrant) => {
          const tasks = openTodos.filter((todo) => getQuadrant(todo) === quadrant);
          return (
            <div key={quadrant} className="min-h-56 rounded-lg border border-slate-200 bg-slate-50 p-3">
              <div className="mb-3 flex items-center justify-between">
                <div>
                  <h3 className="text-sm font-semibold">{quadrantMeta[quadrant].label}</h3>
                  <p className="text-xs text-slate-500">{quadrantMeta[quadrant].hint}</p>
                </div>
                <span className="rounded-full bg-white px-2 py-1 text-xs font-semibold text-slate-500">{tasks.length}</span>
              </div>
              <div className="space-y-3">
                {tasks.length ? (
                  tasks.map((todo) => (
                    <TaskCard key={todo.id} todo={todo} section={props.sections.find((section) => section.id === todo.sectionId)} {...props} />
                  ))
                ) : (
                  <p className="rounded-md border border-dashed border-slate-300 bg-white p-4 text-sm text-slate-500">空</p>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
