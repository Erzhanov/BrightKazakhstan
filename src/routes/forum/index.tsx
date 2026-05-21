import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { I18nProvider, useI18n } from "@/lib/i18n";
import { AuthProvider } from "@/lib/auth";
import { Header } from "@/components/site/Header";
import { Footer } from "@/components/site/Footer";
import { AnimatedBg } from "@/components/site/AnimatedBg";
import { MessageSquare, Newspaper, LifeBuoy, Flag, Lightbulb } from "lucide-react";

const ICONS: Record<string, React.ComponentType<{ className?: string }>> = {
  Newspaper, MessageSquare, LifeBuoy, Flag, Lightbulb,
};

export const Route = createFileRoute("/forum/")({
  head: () => ({ meta: [{ title: "Форум — Bright Kazakhstan" }] }),
  component: () => <AuthProvider><I18nProvider><Page /></I18nProvider></AuthProvider>,
});

type Cat = { id: string; slug: string; name: string; description: string|null; icon: string|null; topic_count?: number };

function Page() {
  const { lang } = useI18n();
  const [cats, setCats] = useState<Cat[]>([]);
  useEffect(() => {
    (async () => {
      const { data } = await supabase.from("forum_categories").select("*").order("sort_order");
      const list = (data ?? []) as Cat[];
      const counts = await Promise.all(list.map(c =>
        supabase.from("forum_topics").select("id", { count: "exact", head: true }).eq("category_id", c.id)
      ));
      setCats(list.map((c, i) => ({ ...c, topic_count: counts[i].count ?? 0 })));
    })();
  }, []);
  return (
    <div className="min-h-screen flex flex-col relative">
      <AnimatedBg />
      <Header />
      <main className="flex-1 container mx-auto px-4 py-12 relative z-10">
        <div className="mb-10">
          <h1 className="font-display text-4xl sm:text-5xl text-gradient-neon">Форум</h1>
          <p className="mt-2 text-muted-foreground">{lang==="kk"?"Қауымдастықпен сөйлес, жаңалықтарды талқыла":"Общайся с сообществом, обсуждай новости"}</p>
        </div>
        <div className="grid gap-4 md:grid-cols-2">
          {cats.map(c => {
            const Icon = ICONS[c.icon ?? ""] ?? MessageSquare;
            return (
              <Link key={c.id} to="/forum/$slug" params={{ slug: c.slug }}
                className="group rounded-xl border border-border bg-card/60 p-6 transition hover:border-primary hover:bg-card hover:glow-neon">
                <div className="flex items-start gap-4">
                  <div className="rounded-lg bg-primary/10 p-3 text-primary"><Icon className="h-6 w-6" /></div>
                  <div className="flex-1">
                    <div className="font-display text-lg group-hover:text-primary">{c.name}</div>
                    <p className="text-sm text-muted-foreground mt-1">{c.description}</p>
                    <div className="mt-3 text-xs text-muted-foreground">{c.topic_count} {lang==="kk"?"тақырып":"тем"}</div>
                  </div>
                </div>
              </Link>
            );
          })}
        </div>
      </main>
      <Footer />
    </div>
  );
}