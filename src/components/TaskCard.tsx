import { CalendarDays, Check, Pencil, Pin, RotateCcw, Trash2 } from "lucide-react";
import { getQuadrant, quadrantMeta } from "../domain/todo";
import type { Quadrant, Section, Todo, TodoUpdate } from "../types";

interface TaskCardProps {
  todo: Todo;
  section?: Section;
  compact?: boolean;
  onEdit?: (todo: Todo) => void;
  onToggleComplete?: (todo: Todo) => void;
  onDelete?: (todo: Todo) => void;
  onRestore?: (todo: Todo) => void;
  onUpdateTodo?: (todo: Todo, patch: TodoUpdate) => void;
}

const quadrants: Quadrant[] = ["important-urgent", "important-not-urgent", "not-important-urgent", "not-important-not-urgent"];

export function TaskCard({ todo, section, compact, onEdit, onToggleComplete, onDelete, onRestore, onUpdateTodo }: TaskCardProps) {
  const quadrant = getQuadrant(todo);

  return (
    <article className={`rounded-lg border border-slate-200 bg-white p-3 shadow-sm ${todo.deletedAt ? "opacity-70" : ""}`}>
      <div className="flex items-start gap-3">
        <button
          type="button"
          onClick={() => onToggleComplete?.(todo)}
          className={`mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full border ${
            todo.isCompleted ? "border-teal-700 bg-teal-700 text-white" : "border-slate-300 text-transparent"
          }`}
          aria-label={todo.isCompleted ? "重新打开" : "完成"}
        >
          <Check size={15} />
        </button>
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <h3 className={`break-words text-sm font-semibold leading-6 ${todo.isCompleted ? "text-slate-400 line-through" : "text-slate-950"}`}>
              {todo.title}
            </h3>
            {todo.isPinned ? <Pin size={14} className="text-amber-600" /> : null}
          </div>
          {!compact && todo.notes ? <p className="mt-1 whitespace-pre-wrap break-words text-sm leading-6 text-slate-500">{todo.notes}</p> : null}
          <div className="mt-2 flex flex-wrap items-center gap-2 text-xs text-slate-500">
            {section ? (
              <span className="inline-flex items-center gap-1 rounded-full bg-slate-100 px-2 py-1">
                <span className="h-2 w-2 rounded-full" style={{ backgroundColor: section.color }} />
                {section.name}
              </span>
            ) : null}
            <span className="rounded-full bg-slate-100 px-2 py-1">{quadrantMeta[quadrant].label}</span>
            {todo.dueDate ? (
              <span className="inline-flex items-center gap-1 rounded-full bg-slate-100 px-2 py-1">
                <CalendarDays size={13} />
                {todo.dueDate}
              </span>
            ) : null}
            {todo.deletedAt ? <span className="rounded-full bg-rose-50 px-2 py-1 text-rose-700">已删除</span> : null}
          </div>
        </div>
        <div className="flex shrink-0 gap-1">
          {todo.deletedAt ? (
            <IconButton label="恢复" onClick={() => onRestore?.(todo)} icon={<RotateCcw size={16} />} />
          ) : (
            <>
              <IconButton label="编辑" onClick={() => onEdit?.(todo)} icon={<Pencil size={16} />} />
              <IconButton label="删除" onClick={() => onDelete?.(todo)} icon={<Trash2 size={16} />} />
            </>
          )}
        </div>
      </div>

      {!compact && !todo.deletedAt ? (
        <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-4">
          {quadrants.map((item) => (
            <button
              type="button"
              key={item}
              onClick={() =>
                onUpdateTodo?.(todo, {
                  isImportant: item === "important-urgent" || item === "important-not-urgent",
                  isUrgent: item === "important-urgent" || item === "not-important-urgent"
                })
              }
              className={`rounded-md border px-2 py-2 text-xs font-semibold ${
                quadrant === item ? "border-teal-700 bg-teal-50 text-teal-800" : "border-slate-200 text-slate-500 hover:bg-slate-50"
              }`}
            >
              {quadrantMeta[item].label}
            </button>
          ))}
        </div>
      ) : null}
    </article>
  );
}

function IconButton({ label, icon, onClick }: { label: string; icon: React.ReactNode; onClick: () => void }) {
  return (
    <button type="button" onClick={onClick} className="rounded-md p-2 text-slate-500 transition hover:bg-slate-100 hover:text-slate-950" aria-label={label} title={label}>
      {icon}
    </button>
  );
}
