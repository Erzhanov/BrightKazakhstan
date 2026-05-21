import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState, FormEvent } from "react";
import { supabase } from "@/integrations/supabase/client";
import { I18nProvider, useI18n } from "@/lib/i18n";
import { AuthProvider, useAuth } from "@/lib/auth";
import { Header } from "@/components/site/Header";
import { Footer } from "@/components/site/Footer";
import { Pin, Lock, Trash2 } from "lucide-react";
import { toast } from "sonner";

export const Route = createFileRoute("/forum/topic/$id")({
  component: () => <AuthProvider><I18nProvider><Page /></I18nProvider></AuthProvider>,
});

type Topic = {
  id: string; title: string; content: string; created_at: string; author_id: string;
  is_pinned: boolean; is_locked: boolean; views: number; category_id: string;
  profiles?: { username: string; avatar_url: string|null } | null;
  forum_categories?: { name: string; slug: string } | null;
};
type Post = {
  id: string; content: string; created_at: string; author_id: string;
  profiles?: { username: string; avatar_url: string|null } | null;
};

function Page() {
  const { id } = Route.useParams();
  const { lang } = useI18n();
  const { user, isMod } = useAuth();
  const [topic, setTopic] = useState<Topic|null>(null);
  const [posts, setPosts] = useState<Post[]>([]);
  const [reply, setReply] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const load = async () => {
    const { data: t } = await supabase.from("forum_topics")
      .select("*,profiles!forum_topics_author_profile_fkey(username,avatar_url),forum_categories(name,slug)")
      .eq("id", id).maybeSingle();
    setTopic(t as unknown as Topic);
    const { data: p } = await supabase.from("forum_posts")
      .select("id,content,created_at,author_id,profiles!forum_posts_author_profile_fkey(username,avatar_url)")
      .eq("topic_id", id).order("created_at");
    setPosts((p ?? []) as unknown as Post[]);
  };

  useEffect(() => { load(); /* eslint-disable-next-line */ }, [id]);

  const submitReply = async (e: FormEvent) => {
    e.preventDefault();
    if (!user || !topic) return;
    if (reply.trim().length < 2) return;
    setSubmitting(true);
    const { error } = await supabase.from("forum_posts").insert({
      topic_id: topic.id, author_id: user.id, content: reply.trim(),
    });
    setSubmitting(false);
    if (error) return toast.error(error.message);
    setReply("");
    load();
  };

  const deletePost = async (pid: string) => {
    const { error } = await supabase.from("forum_posts").delete().eq("id", pid);
    if (error) return toast.error(error.message);
    setPosts(posts.filter(p => p.id !== pid));
  };

  const togglePin = async () => {
    if (!topic) return;
    const { error } = await supabase.from("forum_topics").update({ is_pinned: !topic.is_pinned }).eq("id", topic.id);
    if (error) return toast.error(error.message);
    setTopic({ ...topic, is_pinned: !topic.is_pinned });
  };
  const toggleLock = async () => {
    if (!topic) return;
    const { error } = await supabase.from("forum_topics").update({ is_locked: !topic.is_locked }).eq("id", topic.id);
    if (error) return toast.error(error.message);
    setTopic({ ...topic, is_locked: !topic.is_locked });
  };

  if (!topic) return (<div className="min-h-screen flex flex-col"><Header /><main className="flex-1 container mx-auto px-4 py-20 text-center text-muted-foreground">...</main><Footer /></div>);

  return (
    <div className="min-h-screen flex flex-col">
      <Header />
      <main className="flex-1 container mx-auto px-4 py-10 max-w-4xl">
        <div className="text-sm text-muted-foreground">
          <Link to="/forum" className="hover:text-primary">{lang==="kk"?"Форум":"Форум"}</Link>
          {topic.forum_categories && (<>
            <span> / </span>
            <Link to="/forum/$slug" params={{ slug: topic.forum_categories.slug }} className="hover:text-primary">{topic.forum_categories.name}</Link>
          </>)}
        </div>

        <article className="mt-4 rounded-xl border border-border bg-card/60 p-6">
          <div className="flex items-start justify-between gap-4">
            <h1 className="font-display text-2xl sm:text-3xl flex items-center gap-2 flex-wrap">
              {topic.is_pinned && <Pin className="h-5 w-5 text-accent" />}
              {topic.is_locked && <Lock className="h-5 w-5 text-muted-foreground" />}
              {topic.title}
            </h1>
            {isMod && (
              <div className="flex gap-1">
                <button onClick={togglePin} title="Pin" className="rounded border border-border p-1.5 hover:border-accent hover:text-accent"><Pin className="h-4 w-4"/></button>
                <button onClick={toggleLock} title="Lock" className="rounded border border-border p-1.5 hover:border-primary hover:text-primary"><Lock className="h-4 w-4"/></button>
              </div>
            )}
          </div>
          <div className="mt-2 text-xs text-muted-foreground">
            {topic.profiles?.username ?? "user"} · {new Date(topic.created_at).toLocaleString()}
          </div>
          <div className="mt-4 whitespace-pre-wrap text-sm leading-relaxed">{topic.content}</div>
        </article>

        <h2 className="mt-8 mb-3 font-display text-lg text-muted-foreground">{lang==="kk"?`Жауаптар (${posts.length})`:`Ответы (${posts.length})`}</h2>
        <div className="space-y-3">
          {posts.map(p => (
            <div key={p.id} className="rounded-lg border border-border bg-card/40 p-4">
              <div className="flex items-center justify-between gap-2">
                <div className="text-xs text-muted-foreground">
                  <span className="font-semibold text-foreground">{p.profiles?.username ?? "user"}</span> · {new Date(p.created_at).toLocaleString()}
                </div>
                {(user?.id === p.author_id || isMod) && (
                  <button onClick={()=>deletePost(p.id)} className="text-muted-foreground hover:text-destructive"><Trash2 className="h-4 w-4"/></button>
                )}
              </div>
              <div className="mt-2 whitespace-pre-wrap text-sm leading-relaxed">{p.content}</div>
            </div>
          ))}
        </div>

        <div className="mt-8">
          {topic.is_locked ? (
            <div className="rounded-lg border border-border bg-secondary/40 p-4 text-sm text-muted-foreground text-center"><Lock className="inline h-4 w-4 mr-1"/> {lang==="kk"?"Тақырып жабылған":"Тема закрыта"}</div>
          ) : user ? (
            <form onSubmit={submitReply} className="space-y-2">
              <textarea value={reply} onChange={(e)=>setReply(e.target.value)} rows={4} maxLength={5000}
                placeholder={lang==="kk"?"Жауабыңды жаз...":"Напиши ответ..."}
                className="w-full rounded-md border border-border bg-secondary/40 px-4 py-2.5 text-sm resize-y" />
              <button disabled={submitting} className="rounded-md bg-primary px-5 py-2 font-bold text-primary-foreground glow-neon disabled:opacity-50">
                {submitting?"...":lang==="kk"?"Жіберу":"Отправить"}
              </button>
            </form>
          ) : (
            <Link to="/login" className="block rounded-lg border border-primary/40 bg-primary/10 p-4 text-center text-primary hover:bg-primary/20">
              {lang==="kk"?"Жауап жазу үшін кір":"Войди, чтобы ответить"}
            </Link>
          )}
        </div>
      </main>
      <Footer />
    </div>
  );
}