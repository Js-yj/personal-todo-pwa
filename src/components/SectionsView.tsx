import { FormEvent, useState } from "react";
import { groupTodosBySection } from "../domain/todo";
import type { Section, SectionInput, SectionUpdate, Todo, TodoUpdate } from "../types";
import { TaskCard } from "./TaskCard";
import { ViewHeader } from "./TodayView";

interface SectionsViewProps {
  sections: Section[];
  todos: Todo[];
  onAdd: () => void;
  onEdit: (todo: Todo) => void;
  onToggleComplete: (todo: Todo) => void;
  onDelete: (todo: Todo) => void;
  onUpdateTodo: (todo: Todo, patch: TodoUpdate) => void;
  onCreateSection: (input: SectionInput) => void;
  onUpdateSection: (id: string, patch: SectionUpdate) => void;
  onDeleteSection: (id: string) => void;
}

export function SectionsView(props: SectionsViewProps) {
  const groups = groupTodosBySection(props.todos, props.sections);
  const [name, setName] = useState("");
  const [color, setColor] = useState("#0f766e");

  const submit = (event: FormEvent) => {
    event.preventDefault();
    if (!name.trim()) return;
    props.onCreateSection({ name, color });
    setName("");
  };

  return (
    <section className="space-y-4">
      <ViewHeader title="分区" count={props.sections.length} onAdd={props.onAdd} />
      <form onSubmit={submit} className="grid gap-3 rounded-lg border border-slate-200 bg-white p-3 sm:grid-cols-[1fr_auto_auto]">
        <input
          value={name}
          onChange={(event) => setName(event.target.value)}
          className="rounded-md border border-slate-300 px-3 py-2 text-sm outline-none focus:border-teal-600 focus:ring-4 focus:ring-teal-100"
          placeholder="新分区"
        />
        <input
          value={color}
          onChange={(event) => setColor(event.target.value)}
          className="h-10 w-full rounded-md border border-slate-300 bg-white px-2 sm:w-16"
          type="color"
          aria-label="分区颜色"
        />
        <button type="submit" className="rounded-md bg-slate-900 px-4 py-2 text-sm font-semibold text-white">
          添加分区
        </button>
      </form>

      <div className="space-y-4">
        {props.sections.map((section) => (
          <section key={section.id} className="rounded-lg border border-slate-200 bg-white p-3">
            <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <span className="h-3 w-3 rounded-full" style={{ backgroundColor: section.color }} />
                <input
                  value={section.name}
                  onChange={(event) => props.onUpdateSection(section.id, { name: event.target.value })}
                  className="max-w-40 rounded-md border border-transparent px-2 py-1 text-sm font-semibold outline-none focus:border-slate-300"
                />
                <input
                  value={section.color}
                  onChange={(event) => props.onUpdateSection(section.id, { color: event.target.value })}
                  className="h-8 w-10 rounded border border-slate-200 bg-white"
                  type="color"
                  aria-label={`${section.name} 颜色`}
                />
              </div>
              {props.sections.length > 1 ? (
                <button type="button" onClick={() => props.onDeleteSection(section.id)} className="text-sm font-semibold text-rose-700">
                  删除分区
                </button>
              ) : null}
            </div>
            <div className="space-y-3">
              {(groups.find((group) => group.section.id === section.id)?.todos ?? []).map((todo) => (
                <TaskCard key={todo.id} todo={todo} section={section} {...props} />
              ))}
            </div>
          </section>
        ))}
      </div>
    </section>
  );
}
