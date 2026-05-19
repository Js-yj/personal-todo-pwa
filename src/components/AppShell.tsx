import { CalendarCheck, CheckCircle2, Grid2X2, Layers3, LayoutDashboard, Plus, QrCode } from "lucide-react";
import { useMemo, useState } from "react";
import type { TodoRepository } from "../data/todoRepository";
import { useTodos } from "../hooks/useTodos";
import type { Todo, ViewName } from "../types";
import { TaskComposer } from "./TaskComposer";
import { TodayView } from "./TodayView";
import { MatrixView } from "./MatrixView";
import { SectionsView } from "./SectionsView";
import { CompletedView } from "./CompletedView";
import { CompactView } from "./CompactView";
import { ShareInstallView } from "./ShareInstallView";

type ShellView = ViewName | "matrix" | "sections" | "compact" | "share";

interface AppShellProps {
  repository: TodoRepository;
  syncCode: string | null;
  isDemo: boolean;
  onResetSync: () => void;
}

const navItems: Array<{ id: ShellView; label: string; icon: typeof CalendarCheck }> = [
  { id: "today", label: "今日", icon: CalendarCheck },
  { id: "matrix", label: "四象限", icon: Grid2X2 },
  { id: "sections", label: "分区", icon: Layers3 },
  { id: "completed", label: "完成", icon: CheckCircle2 },
  { id: "compact", label: "小组件", icon: LayoutDashboard },
  { id: "share", label: "分享", icon: QrCode }
];

export function AppShell({ repository, syncCode, isDemo, onResetSync }: AppShellProps) {
  const [view, setView] = useState<ShellView>("today");
  const [isComposerOpen, setComposerOpen] = useState(false);
  const [editingTodo, setEditingTodo] = useState<Todo | null>(null);
  const data = useTodos(repository, syncCode ?? (isDemo ? "demo" : "local"));
  const today = useMemo(() => new Date().toISOString().slice(0, 10), []);

  const openComposer = (todo?: Todo) => {
    setEditingTodo(todo ?? null);
    setComposerOpen(true);
  };

  const closeComposer = () => {
    setComposerOpen(false);
    setEditingTodo(null);
  };

  const content = () => {
    if (data.isLoading) return <PanelState title="正在同步清单" description="稍等一下，任务正在排队进来。" />;
    if (data.error) {
      return (
        <PanelState
          title="同步失败"
          description={data.error instanceof Error ? data.error.message : "请检查同步码或网络连接。"}
          actionLabel="重新输入同步码"
          onAction={onResetSync}
        />
      );
    }

    const common = {
      sections: data.sections,
      todos: data.todos,
      allTodos: data.allTodos,
      today,
      onAdd: () => openComposer(),
      onEdit: openComposer,
      onToggleComplete: (todo: Todo) => data.updateTodo.mutate({ id: todo.id, patch: { isCompleted: !todo.isCompleted } }),
      onDelete: (todo: Todo) => data.deleteTodo.mutate(todo.id),
      onRestore: (todo: Todo) => data.restoreTodo.mutate(todo.id),
      onUpdateTodo: (todo: Todo, patch: Parameters<typeof data.updateTodo.mutate>[0]["patch"]) =>
        data.updateTodo.mutate({ id: todo.id, patch })
    };

    if (view === "matrix") return <MatrixView {...common} />;
    if (view === "sections") {
      return (
        <SectionsView
          {...common}
          onCreateSection={(input) => data.createSection.mutate(input)}
          onUpdateSection={(id, patch) => data.updateSection.mutate({ id, patch })}
          onDeleteSection={(id) => data.deleteSection.mutate(id)}
        />
      );
    }
    if (view === "completed") return <CompletedView {...common} />;
    if (view === "compact") return <CompactView {...common} />;
    if (view === "share") return <ShareInstallView syncCode={syncCode} isDemo={isDemo} onResetSync={onResetSync} />;
    return <TodayView {...common} />;
  };

  return (
    <main className="min-h-screen bg-slate-100 text-slate-950">
      <div className="mx-auto flex min-h-screen max-w-7xl flex-col md:flex-row">
        <aside className="hidden w-64 shrink-0 border-r border-slate-200 bg-white/85 p-4 backdrop-blur md:block">
          <div className="mb-6 flex items-center gap-3 px-2">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-teal-700 text-white">
              <CheckCircle2 size={22} />
            </div>
            <div>
              <p className="text-sm font-semibold">我的待办</p>
              <p className="text-xs text-slate-500">{isDemo ? "本地演示" : "私人同步"}</p>
            </div>
          </div>
          <nav className="space-y-1">
            {navItems.map((item) => (
              <NavButton key={item.id} item={item} active={view === item.id} onClick={() => setView(item.id)} />
            ))}
          </nav>
        </aside>

        <section className="flex min-w-0 flex-1 flex-col">
          <header className="sticky top-0 z-20 border-b border-slate-200 bg-white/90 px-4 py-3 backdrop-blur md:px-6">
            <div className="flex items-center justify-between gap-3">
              <div>
                <p className="text-xs font-medium uppercase text-teal-700">{isDemo ? "Demo" : "Sync"}</p>
                <h1 className="text-xl font-semibold tracking-normal">{navItems.find((item) => item.id === view)?.label}</h1>
              </div>
              <button
                type="button"
                onClick={() => openComposer()}
                className="inline-flex h-10 items-center gap-2 rounded-md bg-teal-700 px-4 text-sm font-semibold text-white transition hover:bg-teal-800"
              >
                <Plus size={18} />
                新任务
              </button>
            </div>
          </header>

          <div className="flex-1 px-4 py-4 md:px-6 md:py-6">{content()}</div>

          <nav className="sticky bottom-0 z-20 grid grid-cols-6 border-t border-slate-200 bg-white md:hidden">
            {navItems.map((item) => (
              <MobileNavButton key={item.id} item={item} active={view === item.id} onClick={() => setView(item.id)} />
            ))}
          </nav>
        </section>
      </div>

      {isComposerOpen ? (
        <TaskComposer
          sections={data.sections}
          todo={editingTodo}
          onClose={closeComposer}
          onSubmit={(input) => {
            if (editingTodo) {
              data.updateTodo.mutate({ id: editingTodo.id, patch: input }, { onSuccess: closeComposer });
              return;
            }
            data.createTodo.mutate(input, { onSuccess: closeComposer });
          }}
        />
      ) : null}
    </main>
  );
}

function NavButton({ item, active, onClick }: { item: (typeof navItems)[number]; active: boolean; onClick: () => void }) {
  const Icon = item.icon;
  return (
    <button
      type="button"
      onClick={onClick}
      className={`flex w-full items-center gap-3 rounded-md px-3 py-2 text-sm font-medium transition ${
        active ? "bg-teal-50 text-teal-800" : "text-slate-600 hover:bg-slate-100 hover:text-slate-950"
      }`}
    >
      <Icon size={18} />
      {item.label}
    </button>
  );
}

function MobileNavButton({ item, active, onClick }: { item: (typeof navItems)[number]; active: boolean; onClick: () => void }) {
  const Icon = item.icon;
  return (
    <button
      type="button"
      onClick={onClick}
      className={`flex h-16 flex-col items-center justify-center gap-1 text-[11px] font-medium ${
        active ? "text-teal-700" : "text-slate-500"
      }`}
    >
      <Icon size={19} />
      <span>{item.label}</span>
    </button>
  );
}

function PanelState({
  title,
  description,
  actionLabel,
  onAction
}: {
  title: string;
  description: string;
  actionLabel?: string;
  onAction?: () => void;
}) {
  return (
    <div className="flex min-h-[360px] items-center justify-center rounded-lg border border-dashed border-slate-300 bg-white p-8 text-center">
      <div>
        <p className="text-lg font-semibold">{title}</p>
        <p className="mt-2 max-w-md text-sm text-slate-500">{description}</p>
        {actionLabel ? (
          <button
            type="button"
            onClick={onAction}
            className="mt-5 rounded-md bg-slate-900 px-4 py-2 text-sm font-semibold text-white"
          >
            {actionLabel}
          </button>
        ) : null}
      </div>
    </div>
  );
}
