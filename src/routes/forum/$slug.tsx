import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useEffect, useState, FormEvent } from "react";
import { supabase } from "@/integrations/supabase/client";
import { I18nProvider, useI18n } from "@/lib/i18n";
import { AuthProvider, useAuth } from "@/lib/auth";
import { Header } from "@/components/site/Header";
import { Footer } from "@/components/site/Footer";
import { AnimatedBg } from "@/components/site/AnimatedBg";
import { Pin, Lock, Plus, MessageCircle, ImagePlus, X } from "lucide-react";
import { slugify } from "@/lib/slug";
import { toast } from "sonner";
import { uploadForumImage } from "@/lib/upload";

export const Route = createFileRoute("/forum/$slug")({
  component: () => <AuthProvider><I18nProvider><Page /></I18nProvider></AuthProvider>,
});

type Cat = { id: string; slug: string; name: string; description: string|null };
type Topic = {
  id: string; title: string; slug: string; is_pinned: boolean; is_locked: boolean;
  views: number; created_at: string; author_id: string;
  profiles?: { username: string; avatar_url: string|null } | null;
  reply_count?: number;
};

function Page() {
  const { slug } = Route.useParams();
  const { lang } = useI18n();
  const { user } = useAuth();
  const nav = useNavigate();
  const [cat, setCat] = useState<Cat|null>(null);
  const [topics, setTopics] = useState<Topic[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [imageFile, setImageFile] = useState<File|null>(null);
  const [imagePreview, setImagePreview] = useState<string>("");

  const load = async () => {
    const { data: c } = await supabase.from("forum_categories").select("*").eq("slug", slug).maybeSingle();
    if (!c) return;
    setCat(c as Cat);
    const { data: t } = await supabase.from("forum_topics")
      .select("id,title,slug,is_pinned,is_locked,views,created_at,author_id,profiles!forum_topics_author_profile_fkey(username,avatar_url)")
      .eq("category_id", c.id)
      .order("is_pinned", { ascending: false })
      .order("created_at", { ascending: false });
    const list = (t ?? []) as unknown as Topic[];
    const counts = await Promise.all(list.map(x =>
      supabase.from("forum_posts").select("id", { count: "exact", head: true }).eq("topic_id", x.id)
    ));
    setTopics(list.map((x, i) => ({ ...x, reply_count: counts[i].count ?? 0 })));
  };

  useEffect(() => { load(); /* eslint-disable-next-line */ }, [slug]);

  const create = async (e: FormEvent) => {
    e.preventDefault();
    if (!user || !cat) return;
    if (title.trim().length < 5) return toast.error(lang==="kk"?"Тақырып: кемі 5 әріп":"Заголовок: минимум 5 символов");
    if (content.trim().length < 10) return toast.error(lang==="kk"?"Мәтін: кемі 10 әріп":"Сообщение: минимум 10 символов");
    setSubmitting(true);
    let image_url: string | null = null;
    try {
      if (imageFile) image_url = await uploadForumImage(user.id, imageFile);
    } catch (err) {
      setSubmitting(false);
      return toast.error((err as Error).message);
    }
    const tslug = slugify(title) + "-" + Math.random().toString(36).slice(2, 6);
    const { data, error } = await supabase.from("forum_topics").insert({
      category_id: cat.id, author_id: user.id, title: title.trim(), slug: tslug, content: content.trim(), image_url,
    }).select("id").single();
    setSubmitting(false);
    if (error) return toast.error(error.message);
    setTitle(""); setContent(""); setShowForm(false); setImageFile(null); setImagePreview("");
    nav({ to: "/forum/topic/$id", params: { id: data!.id } });
  };

  if (!cat) return (
    <div className="min-h-screen flex flex-col"><Header /><main className="flex-1 container mx-auto px-4 py-20 text-center text-muted-foreground">...</main><Footer /></div>
  );

  return (
    <div className="min-h-screen flex flex-col relative">
      <AnimatedBg />
      <Header />
      <main className="flex-1 container mx-auto px-4 py-10 relative z-10">
        <Link to="/forum" className="text-sm text-muted-foreground hover:text-primary">← {lang==="kk"?"Форумға қайту":"Назад к форуму"}</Link>
        <div className="mt-4 mb-8 flex flex-wrap items-end justify-between gap-4">
          <div>
            <h1 className="font-display text-4xl text-gradient-neon">{cat.name}</h1>
            <p className="text-muted-foreground mt-1">{cat.description}</p>
          </div>
          {user ? (
            <button onClick={()=>setShowForm(!showForm)} className="inline-flex items-center gap-2 rounded-md bg-primary px-4 py-2 font-bold text-primary-foreground glow-neon hover:brightness-110">
              <Plus className="h-4 w-4" /> {lang==="kk"?"Жаңа тақырып":"Новая тема"}
            </button>
          ) : (
            <Link to="/login" className="rounded-md border border-border px-4 py-2 text-sm hover:border-primary hover:text-primary">{lang==="kk"?"Жазу үшін кір":"Войди, чтобы писать"}</Link>
          )}
        </div>

        {showForm && (
          <form onSubmit={create} className="mb-8 rounded-xl border border-primary/40 bg-card/60 p-6 space-y-3">
            <input value={title} onChange={(e)=>setTitle(e.target.value)} maxLength={150} placeholder={lang==="kk"?"Тақырып атауы":"Заголовок темы"}
              className="w-full rounded-md border border-border bg-secondary/40 px-4 py-2.5 text-sm" />
            <textarea value={content} onChange={(e)=>setContent(e.target.value)} rows={5} maxLength={5000} placeholder={lang==="kk"?"Мәтін...":"Сообщение..."}
              className="w-full rounded-md border border-border bg-secondary/40 px-4 py-2.5 text-sm resize-y" />
            <div className="flex items-center gap-3 flex-wrap">
              <label className="inline-flex items-center gap-2 cursor-pointer rounded-md border border-border bg-secondary/40 px-3 py-2 text-xs hover:border-primary hover:text-primary">
                <ImagePlus className="h-4 w-4" />
                {lang==="kk"?"Сурет/логотип қосу":"Прикрепить изображение"}
                <input type="file" accept="image/png,image/jpeg,image/webp,image/gif" className="hidden"
                  onChange={(e)=>{
                    const f = e.target.files?.[0]; if (!f) return;
                    if (f.size > 5*1024*1024) return toast.error(lang==="kk"?"Макс 5MB":"Макс 5MB");
                    setImageFile(f); setImagePreview(URL.createObjectURL(f));
                  }} />
              </label>
              {imagePreview && (
                <div className="relative">
                  <img src={imagePreview} alt="" className="h-16 w-16 rounded border border-border object-cover"/>
                  <button type="button" onClick={()=>{setImageFile(null);setImagePreview("");}}
                    className="absolute -top-2 -right-2 rounded-full bg-destructive p-0.5 text-destructive-foreground"><X className="h-3 w-3"/></button>
                </div>
              )}
            </div>
            <div className="flex gap-2">
              <button disabled={submitting} className="rounded-md bg-primary px-5 py-2 font-bold text-primary-foreground glow-neon disabled:opacity-50">
                {submitting?"...":lang==="kk"?"Жариялау":"Опубликовать"}
              </button>
              <button type="button" onClick={()=>setShowForm(false)} className="rounded-md border border-border px-5 py-2 text-sm">{lang==="kk"?"Болдырмау":"Отмена"}</button>
            </div>
          </form>
        )}

        <div className="space-y-2">
          {topics.length === 0 && <div className="rounded-xl border border-border bg-card/40 p-10 text-center text-muted-foreground">{lang==="kk"?"Әзірге тақырыптар жоқ":"Пока нет тем"}</div>}
          {topics.map(t => (
            <Link key={t.id} to="/forum/topic/$id" params={{ id: t.id }}
              className="flex items-center justify-between gap-4 rounded-lg border border-border bg-card/40 p-4 hover:border-primary hover:bg-card transition">
              <div className="flex items-start gap-3 min-w-0">
                <div className="rounded-md bg-primary/10 p-2 text-primary"><MessageCircle className="h-4 w-4" /></div>
                <div className="min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    {t.is_pinned && <Pin className="h-3.5 w-3.5 text-accent" />}
                    {t.is_locked && <Lock className="h-3.5 w-3.5 text-muted-foreground" />}
                    <span className="font-semibold truncate">{t.title}</span>
                  </div>
                  <div className="mt-0.5 text-xs text-muted-foreground">
                    {t.profiles?.username ?? "user"} · {new Date(t.created_at).toLocaleDateString()}
                  </div>
                </div>
              </div>
              <div className="text-right text-xs text-muted-foreground shrink-0">
                <div>{t.reply_count} {lang==="kk"?"жауап":"ответов"}</div>
                <div>{t.views} {lang==="kk"?"қарау":"просм."}</div>
              </div>
            </Link>
          ))}
        </div>
      </main>
      <Footer />
    </div>
  );
}