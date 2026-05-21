import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useState, FormEvent } from "react";
import { supabase } from "@/integrations/supabase/client";
import { I18nProvider, useI18n } from "@/lib/i18n";
import { Header } from "@/components/site/Header";
import { Footer } from "@/components/site/Footer";
import { toast } from "sonner";
import { AuthProvider } from "@/lib/auth";
import { AnimatedBg } from "@/components/site/AnimatedBg";

export const Route = createFileRoute("/login")({
  head: () => ({ meta: [{ title: "Кіру — Bright Kazakhstan" }] }),
  component: () => (
    <AuthProvider><I18nProvider><Page /></I18nProvider></AuthProvider>
  ),
});

const SYNTH_DOMAIN = "brightkz.local";

function Page() {
  const { lang } = useI18n();
  const nav = useNavigate();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);

  const T = {
    title: lang === "kk" ? "Аккаунтқа кіру" : "Вход в аккаунт",
    sub: lang === "kk" ? "Bright Kazakhstan қауымдастығына қош келдің" : "Добро пожаловать в Bright Kazakhstan",
    username: lang === "kk" ? "Логин" : "Логин",
    password: lang === "kk" ? "Құпия сөз" : "Пароль",
    login: lang === "kk" ? "Кіру" : "Войти",
    noacc: lang === "kk" ? "Аккаунт жоқ па?" : "Нет аккаунта?",
    register: lang === "kk" ? "Тіркелу" : "Регистрация",
  };

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    if (!/^[a-zA-Z0-9_]{3,20}$/.test(username)) return toast.error(lang==="kk"?"Логин дұрыс емес":"Неверный логин");
    setLoading(true);
    const email = `${username.toLowerCase()}@${SYNTH_DOMAIN}`;
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    setLoading(false);
    if (error) return toast.error(lang==="kk"?"Логин немесе құпия сөз қате":"Неверный логин или пароль");
    toast.success(lang === "kk" ? "Сәтті кірдің!" : "Успешный вход!");
    nav({ to: "/forum" });
  };

  return (
    <div className="min-h-screen flex flex-col relative">
      <AnimatedBg />
      <Header />
      <main className="flex-1 flex items-center justify-center px-4 py-16 relative z-10">
        <div className="w-full max-w-md rounded-2xl border border-border bg-card/70 backdrop-blur-xl p-8 glow-neon">
          <h1 className="font-display text-3xl text-gradient-neon">{T.title}</h1>
          <p className="mt-2 text-sm text-muted-foreground">{T.sub}</p>
          <form onSubmit={submit} className="mt-6 space-y-4">
            <div>
              <label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">{T.username}</label>
              <input required value={username} onChange={(e)=>setUsername(e.target.value)} maxLength={20} autoComplete="username"
                className="mt-1 w-full rounded-md border border-border bg-secondary/40 px-4 py-2.5 text-sm focus:border-primary focus:outline-none" />
            </div>
            <div>
              <label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">{T.password}</label>
              <input type="password" required minLength={6} value={password} onChange={(e)=>setPassword(e.target.value)} autoComplete="current-password"
                className="mt-1 w-full rounded-md border border-border bg-secondary/40 px-4 py-2.5 text-sm focus:border-primary focus:outline-none" />
            </div>
            <button disabled={loading} className="w-full rounded-md bg-primary py-2.5 font-bold text-primary-foreground glow-neon hover:brightness-110 disabled:opacity-50">
              {loading ? "..." : T.login}
            </button>
          </form>
          <p className="mt-6 text-center text-sm text-muted-foreground">
            {T.noacc} <Link to="/register" className="text-primary font-semibold hover:underline">{T.register}</Link>
          </p>
        </div>
      </main>
      <Footer />
    </div>
  );
}
