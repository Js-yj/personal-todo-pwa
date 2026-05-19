import { FormEvent, useState } from "react";
import { X } from "lucide-react";
import type { Section, Todo, TodoInput } from "../types";

interface TaskComposerProps {
  sections: Section[];
  todo?: Todo | null;
  onClose: () => void;
  onSubmit: (input: TodoInput) => void;
}

export function TaskComposer({ sections, todo, onClose, onSubmit }: TaskComposerProps) {
  const [title, setTitle] = useState(todo?.title ?? "");
  const [notes, setNotes] = useState(todo?.notes ?? "");
  const [sectionId, setSectionId] = useState(todo?.sectionId ?? sections[0]?.id ?? "");
  const [dueDate, setDueDate] = useState(todo?.dueDate ?? "");
  const [isImportant, setImportant] = useState(todo?.isImportant ?? false);
  const [isUrgent, setUrgent] = useState(todo?.isUrgent ?? false);
  const [isPinned, setPinned] = useState(todo?.isPinned ?? false);

  const submit = (event: FormEvent) => {
    event.preventDefault();
    if (!title.trim() || !sectionId) return;
    onSubmit({
      title,
      notes,
      sectionId,
      dueDate: dueDate || null,
      isImportant,
      isUrgent,
      isPinned
    });
  };

  return (
    <div className="fixed inset-0 z-40 bg-slate-950/30 p-0 backdrop-blur-sm md:p-6" role="dialog" aria-modal="true">
      <div className="ml-auto flex h-full w-full max-w-xl flex-col bg-white shadow-soft md:rounded-lg">
        <header className="flex items-center justify-between border-b border-slate-200 px-5 py-4">
          <h2 className="text-lg font-semibold tracking-normal">{todo ? "编辑任务" : "新任务"}</h2>
          <button type="button" onClick={onClose} className="rounded-md p-2 text-slate-500 transition hover:bg-slate-100" aria-label="关闭">
            <X size={20} />
          </button>
        </header>

        <form onSubmit={submit} className="flex flex-1 flex-col overflow-y-auto p-5">
          <label className="text-sm font-semibold" htmlFor="task-title">
            标题
          </label>
          <input
            id="task-title"
            value={title}
            onChange={(event) => setTitle(event.target.value)}
            className="mt-2 rounded-md border border-slate-300 px-3 py-3 outline-none transition focus:border-teal-600 focus:ring-4 focus:ring-teal-100"
            placeholder="写下要做的事"
            autoFocus
          />

          <label className="mt-5 text-sm font-semibold" htmlFor="task-notes">
            备注
          </label>
          <textarea
            id="task-notes"
            value={notes}
            onChange={(event) => setNotes(event.target.value)}
            className="mt-2 min-h-28 resize-none rounded-md border border-slate-300 px-3 py-3 outline-none transition focus:border-teal-600 focus:ring-4 focus:ring-teal-100"
            placeholder="可选"
          />

          <div className="mt-5 grid gap-4 sm:grid-cols-2">
            <label className="text-sm font-semibold" htmlFor="task-section">
              分区
              <select
                id="task-section"
                value={sectionId}
                onChange={(event) => setSectionId(event.target.value)}
                className="mt-2 block w-full rounded-md border border-slate-300 px-3 py-3 font-normal outline-none transition focus:border-teal-600 focus:ring-4 focus:ring-teal-100"
              >
                {sections.map((section) => (
                  <option key={section.id} value={section.id}>
                    {section.name}
                  </option>
                ))}
              </select>
            </label>

            <label className="text-sm font-semibold" htmlFor="task-due">
              日期
              <input
                id="task-due"
                type="date"
                value={dueDate}
                onChange={(event) => setDueDate(event.target.value)}
                className="mt-2 block w-full rounded-md border border-slate-300 px-3 py-3 font-normal outline-none transition focus:border-teal-600 focus:ring-4 focus:ring-teal-100"
              />
            </label>
          </div>

          <div className="mt-5 grid gap-3 sm:grid-cols-3">
            <Toggle label="重要" checked={isImportant} onChange={setImportant} />
            <Toggle label="紧急" checked={isUrgent} onChange={setUrgent} />
            <Toggle label="置顶" checked={isPinned} onChange={setPinned} />
          </div>

          <div className="mt-auto flex justify-end gap-3 pt-6">
            <button type="button" onClick={onClose} className="rounded-md border border-slate-300 px-4 py-2 text-sm font-semibold text-slate-700">
              取消
            </button>
            <button type="submit" className="rounded-md bg-teal-700 px-4 py-2 text-sm font-semibold text-white transition hover:bg-teal-800">
              保存
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

function Toggle({ label, checked, onChange }: { label: string; checked: boolean; onChange: (checked: boolean) => void }) {
  return (
    <label className="flex cursor-pointer items-center justify-between rounded-md border border-slate-200 px-3 py-3 text-sm font-semibold">
      <span>{label}</span>
      <input className="h-5 w-5 accent-teal-700" type="checkbox" checked={checked} onChange={(event) => onChange(event.target.checked)} />
    </label>
  );
}
