import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { AuthProvider, useAuth } from "@/lib/auth";
import { I18nProvider, useI18n } from "@/lib/i18n";
import { Header } from "@/components/site/Header";
import { Footer } from "@/components/site/Footer";
import { AnimatedBg } from "@/components/site/AnimatedBg";
import { Flag, ShieldCheck, X, ScrollText } from "lucide-react";
import { toast } from "sonner";
import { logModAction } from "@/lib/modlog";

export const Route = createFileRoute("/moderation/")({
  head: () => ({ meta: [{ title: "Модерация — Bright Kazakhstan" }] }),
  component: () => <AuthProvider><I18nProvider><Page /></I18nProvider></AuthProvider>,
});

type Report = {
  id: string; reporter_id: string; target_type: string; target_id: string;
  reason: string; status: string; created_at: string;
};
type Log = {
  id: string; moderator_id: string; action: string; target_type: string;
  target_id: string | null; details: Record<string, unknown>; created_at: string;
};

function Page() {
  const { lang } = useI18n();
  const { user, isMod, loading } = useAuth();
  const nav = useNavigate();
  const [tab, setTab] = useState<"reports"|"logs">("reports");
  const [reports, setReports] = useState<Report[]>([]);
  const [logs, setLogs] = useState<Log[]>([]);
  const [filter, setFilter] = useState<"open"|"all">("open");

  useEffect(() => {
    if (!loading && !isMod) nav({ to: "/" });
  }, [loading, isMod, nav]);

  const load = async () => {
    const q = supabase.from("reports").select("*").order("created_at", { ascending: false }).limit(200);
    const { data: r } = filter === "open" ? await q.eq("status", "open") : await q;
    setReports((r ?? []) as Report[]);
    const { data: l } = await supabase.from("moderation_logs").select("*").order("created_at", { ascending: false }).limit(200);
    setLogs((l ?? []) as Log[]);
  };
  useEffect(() => { if (isMod) load(); /* eslint-disable-next-line */ }, [isMod, filter]);

  const resolve = async (r: Report, status: "resolved"|"dismissed") => {
    if (!user) return;
    const { error } = await supabase.from("reports").update({
      status, resolved_by: user.id, resolved_at: new Date().toISOString(),
    }).eq("id", r.id);
    if (error) return toast.error(error.message);
    await logModAction(user.id, `report_${status}`, "report", r.id, { target_type: r.target_type, target_id: r.target_id });
    toast.success("OK");
    load();
  };

  if (loading) return <div className="min-h-screen flex items-center justify-center text-muted-foreground">...</div>;
  if (!isMod) return null;

  const targetLink = (t: string, id: string) => {
    if (t === "topic") return <Link to="/forum/topic/$id" params={{ id }} className="text-primary hover:underline">topic/{id.slice(0,8)}</Link>;
    if (t === "post") return <span className="text-muted-foreground">post/{id.slice(0,8)}</span>;
    return <span className="text-muted-foreground">{t}/{id.slice(0,8)}</span>;
  };

  return (
    <div className="min-h-screen flex flex-col relative">
      <AnimatedBg />
      <Header />
      <main className="flex-1 container mx-auto px-4 py-10 max-w-5xl relative z-10">
        <div className="flex items-center gap-3 mb-6">
          <ShieldCheck className="h-7 w-7 text-primary" />
          <h1 className="font-display text-3xl text-gradient-neon">{lang==="kk"?"Модерация панелі":"Панель модерации"}</h1>
        </div>

        <div className="flex gap-2 mb-6 border-b border-border">
          <button onClick={()=>setTab("reports")} className={`px-4 py-2 text-sm font-semibold inline-flex items-center gap-2 border-b-2 ${tab==="reports"?"border-primary text-primary":"border-transparent text-muted-foreground"}`}>
            <Flag className="h-4 w-4"/> {lang==="kk"?"Шағымдар":"Жалобы"} ({reports.length})
          </button>
          <button onClick={()=>setTab("logs")} className={`px-4 py-2 text-sm font-semibold inline-flex items-center gap-2 border-b-2 ${tab==="logs"?"border-primary text-primary":"border-transparent text-muted-foreground"}`}>
            <ScrollText className="h-4 w-4"/> {lang==="kk"?"Логтар":"Логи"} ({logs.length})
          </button>
        </div>

        {tab === "reports" && (
          <>
            <div className="mb-4 flex gap-2 text-xs">
              <button onClick={()=>setFilter("open")} className={`px-3 py-1 rounded ${filter==="open"?"bg-primary text-primary-foreground":"border border-border"}`}>Open</button>
              <button onClick={()=>setFilter("all")} className={`px-3 py-1 rounded ${filter==="all"?"bg-primary text-primary-foreground":"border border-border"}`}>All</button>
            </div>
            <div className="space-y-2">
              {reports.length === 0 && <div className="rounded-xl border border-border bg-card/40 p-10 text-center text-muted-foreground">{lang==="kk"?"Шағымдар жоқ":"Жалоб нет"}</div>}
              {reports.map(r => (
                <div key={r.id} className="rounded-lg border border-border bg-card/60 backdrop-blur p-4">
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0 flex-1">
                      <div className="text-xs text-muted-foreground mb-1">
                        {new Date(r.created_at).toLocaleString()} · {targetLink(r.target_type, r.target_id)} ·
                        <span className={`ml-2 px-2 py-0.5 rounded text-[10px] uppercase ${r.status==="open"?"bg-destructive/20 text-destructive":"bg-muted text-muted-foreground"}`}>{r.status}</span>
                      </div>
                      <div className="text-sm whitespace-pre-wrap">{r.reason}</div>
                    </div>
                    {r.status === "open" && (
                      <div className="flex gap-1 shrink-0">
                        <button onClick={()=>resolve(r,"resolved")} title="Resolve" className="rounded border border-primary/40 p-1.5 text-primary hover:bg-primary/10"><ShieldCheck className="h-4 w-4"/></button>
                        <button onClick={()=>resolve(r,"dismissed")} title="Dismiss" className="rounded border border-border p-1.5 hover:border-destructive hover:text-destructive"><X className="h-4 w-4"/></button>
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </>
        )}

        {tab === "logs" && (
          <div className="space-y-1.5">
            {logs.length === 0 && <div className="rounded-xl border border-border bg-card/40 p-10 text-center text-muted-foreground">{lang==="kk"?"Логтар жоқ":"Логов нет"}</div>}
            {logs.map(l => (
              <div key={l.id} className="rounded border border-border bg-card/40 backdrop-blur px-3 py-2 text-xs font-mono">
                <span className="text-muted-foreground">{new Date(l.created_at).toLocaleString()}</span>
                {" · "}<span className="text-accent">{l.action}</span>
                {" · "}<span>{l.target_type}/{l.target_id?.slice(0,8)}</span>
                {" · mod:"}<span className="text-primary">{l.moderator_id.slice(0,8)}</span>
                {Object.keys(l.details ?? {}).length > 0 && (
                  <span className="text-muted-foreground"> · {JSON.stringify(l.details)}</span>
                )}
              </div>
            ))}
          </div>
        )}
      </main>
      <Footer />
    </div>
  );
}
