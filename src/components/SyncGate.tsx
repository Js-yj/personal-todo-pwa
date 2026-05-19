import { KeyRound, MonitorSmartphone, ShieldCheck } from "lucide-react";
import { FormEvent, useState } from "react";

interface SyncGateProps {
  onUseSyncCode: (code: string) => void;
  onUseDemo: () => void;
  initialCode?: string | null;
}

export function SyncGate({ onUseSyncCode, onUseDemo, initialCode }: SyncGateProps) {
  const [code, setCode] = useState(initialCode ?? "");

  const submit = (event: FormEvent) => {
    event.preventDefault();
    onUseSyncCode(code);
  };

  return (
    <main className="min-h-screen bg-slate-50 text-slate-950">
      <div className="mx-auto grid min-h-screen max-w-6xl items-center gap-8 px-5 py-10 md:grid-cols-[1fr_0.9fr]">
        <section>
          <div className="inline-flex items-center gap-2 rounded-full bg-teal-50 px-3 py-1 text-sm font-medium text-teal-800">
            <ShieldCheck size={16} />
            无账号，自用同步
          </div>
          <h1 className="mt-5 max-w-2xl text-4xl font-semibold tracking-normal text-slate-950 md:text-6xl">
            我的待办清单
          </h1>
          <p className="mt-5 max-w-xl text-base leading-7 text-slate-600">
            第一次在设备上输入私人同步码，之后手机、电脑、平板会看到同一份生活和工作清单。
          </p>
          <div className="mt-8 grid gap-3 sm:grid-cols-2">
            <div className="rounded-lg border border-slate-200 bg-white p-4 shadow-sm">
              <MonitorSmartphone className="text-teal-700" size={22} />
              <p className="mt-3 text-sm font-semibold">跨设备一致</p>
              <p className="mt-1 text-sm text-slate-500">同步码保存在本设备，本地打开不用反复输入。</p>
            </div>
            <div className="rounded-lg border border-slate-200 bg-white p-4 shadow-sm">
              <KeyRound className="text-amber-600" size={22} />
              <p className="mt-3 text-sm font-semibold">链接不是钥匙</p>
              <p className="mt-1 text-sm text-slate-500">只有知道同步码的设备才能读取和保存任务。</p>
            </div>
          </div>
        </section>

        <form onSubmit={submit} className="rounded-lg border border-slate-200 bg-white p-5 shadow-soft">
          <label className="text-sm font-semibold text-slate-800" htmlFor="sync-code">
            私人同步码
          </label>
          <input
            id="sync-code"
            value={code}
            onChange={(event) => setCode(event.target.value)}
            className="mt-3 w-full rounded-md border border-slate-300 px-3 py-3 text-base outline-none transition focus:border-teal-600 focus:ring-4 focus:ring-teal-100"
            placeholder="输入你的同步码"
            type="password"
            autoComplete="current-password"
          />
          <button
            type="submit"
            className="mt-4 inline-flex w-full items-center justify-center rounded-md bg-teal-700 px-4 py-3 text-sm font-semibold text-white transition hover:bg-teal-800"
          >
            开始同步
          </button>
          <button
            type="button"
            onClick={onUseDemo}
            className="mt-3 inline-flex w-full items-center justify-center rounded-md border border-slate-300 px-4 py-3 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
          >
            先用本地演示
          </button>
          <p className="mt-4 text-xs leading-5 text-slate-500">
            真正跨设备同步需要部署后配置 Vercel 和 Supabase。本地演示模式只保存在当前浏览器会话里。
          </p>
        </form>
      </div>
    </main>
  );
}
