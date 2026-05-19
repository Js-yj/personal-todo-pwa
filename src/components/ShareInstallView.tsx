import { Copy, KeyRound, QrCode } from "lucide-react";
import QRCode from "qrcode";
import { useEffect, useMemo, useState } from "react";

interface ShareInstallViewProps {
  syncCode: string | null;
  isDemo: boolean;
  onResetSync: () => void;
}

export function ShareInstallView({ syncCode, isDemo, onResetSync }: ShareInstallViewProps) {
  const [appQr, setAppQr] = useState("");
  const [privateQr, setPrivateQr] = useState("");
  const appUrl = useMemo(() => window.location.origin + window.location.pathname, []);
  const privateUrl = syncCode ? `${appUrl}#sync=${encodeURIComponent(syncCode)}` : "";

  useEffect(() => {
    void QRCode.toDataURL(appUrl, { margin: 1, width: 320 }).then(setAppQr);
  }, [appUrl]);

  useEffect(() => {
    if (!privateUrl) {
      setPrivateQr("");
      return;
    }
    void QRCode.toDataURL(privateUrl, { margin: 1, width: 320 }).then(setPrivateQr);
  }, [privateUrl]);

  return (
    <section className="grid gap-4 lg:grid-cols-2">
      <QrPanel title="应用链接" url={appUrl} qr={appQr} />
      <div className="rounded-lg border border-slate-200 bg-white p-4 shadow-sm">
        <div className="flex items-center gap-2">
          <KeyRound size={18} className="text-amber-600" />
          <h2 className="text-base font-semibold tracking-normal">私人设备链接</h2>
        </div>
        {syncCode && !isDemo ? (
          <>
            {privateQr ? <img className="mx-auto mt-4 h-56 w-56 rounded-md border border-slate-200 p-2" src={privateQr} alt="私人设备链接二维码" /> : null}
            <p className="mt-4 break-all rounded-md bg-slate-50 p-3 text-xs text-slate-600">{privateUrl}</p>
            <CopyButton value={privateUrl} />
          </>
        ) : (
          <div className="mt-4 rounded-md border border-dashed border-slate-300 p-5 text-sm text-slate-500">
            同步模式下会显示私人二维码。本地演示模式不会生成同步链接。
          </div>
        )}
      </div>

      <div className="rounded-lg border border-slate-200 bg-white p-4 shadow-sm lg:col-span-2">
        <h2 className="text-base font-semibold tracking-normal">微信安装</h2>
        <div className="mt-3 grid gap-3 text-sm leading-6 text-slate-600 md:grid-cols-3">
          <p className="rounded-md bg-slate-50 p-3">把应用链接或二维码发给自己的微信。</p>
          <p className="rounded-md bg-slate-50 p-3">手机和平板打开后，使用浏览器菜单添加到主屏幕。</p>
          <p className="rounded-md bg-slate-50 p-3">其他设备第一次打开时输入同步码，或扫私人设备二维码。</p>
        </div>
        <button type="button" onClick={onResetSync} className="mt-4 rounded-md border border-slate-300 px-4 py-2 text-sm font-semibold text-slate-700">
          重置本机同步码
        </button>
      </div>
    </section>
  );
}

function QrPanel({ title, url, qr }: { title: string; url: string; qr: string }) {
  return (
    <div className="rounded-lg border border-slate-200 bg-white p-4 shadow-sm">
      <div className="flex items-center gap-2">
        <QrCode size={18} className="text-teal-700" />
        <h2 className="text-base font-semibold tracking-normal">{title}</h2>
      </div>
      {qr ? <img className="mx-auto mt-4 h-56 w-56 rounded-md border border-slate-200 p-2" src={qr} alt={`${title}二维码`} /> : null}
      <p className="mt-4 break-all rounded-md bg-slate-50 p-3 text-xs text-slate-600">{url}</p>
      <CopyButton value={url} />
    </div>
  );
}

function CopyButton({ value }: { value: string }) {
  return (
    <button
      type="button"
      onClick={() => void navigator.clipboard?.writeText(value)}
      className="mt-3 inline-flex items-center gap-2 rounded-md bg-slate-900 px-3 py-2 text-sm font-semibold text-white"
    >
      <Copy size={16} />
      复制
    </button>
  );
}
