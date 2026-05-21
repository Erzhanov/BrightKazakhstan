import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useState, FormEvent } from "react";
import { supabase } from "@/integrations/supabase/client";
import { I18nProvider, useI18n } from "@/lib/i18n";
import { Header } from "@/components/site/Header";
import { Footer } from "@/components/site/Footer";
import { toast } from "sonner";
import { AuthProvider } from "@/lib/auth";
import { AnimatedBg } from "@/components/site/AnimatedBg";

export const Route = createFileRoute("/register")({
  head: () => ({ meta: [{ title: "Тіркелу — Bright Kazakhstan" }] }),
  component: () => (
    <AuthProvider><I18nProvider><Page /></I18nProvider></AuthProvider>
  ),
});

const SYNTH_DOMAIN = "brightkz.local";
const usernameOk = (s: string) => /^[a-zA-Z0-9_]{3,20}$/.test(s);

function Page() {
  const { lang } = useI18n();
  const nav = useNavigate();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [password2, setPassword2] = useState("");
  const [agree, setAgree] = useState(false);
  const [loading, setLoading] = useState(false);

  const T = {
    title: lang === "kk" ? "Аккаунт құру" : "Создать аккаунт",
    sub: lang === "kk" ? "Bright Kazakhstan қауымдастығына қосыл" : "Присоединяйся к Bright Kazakhstan",
    username: lang === "kk" ? "Логин" : "Логин",
    password: lang === "kk" ? "Құпия сөз" : "Пароль",
    password2: lang === "kk" ? "Құпия сөзді қайтала" : "Повтори пароль",
    submit: lang === "kk" ? "Тіркелу" : "Зарегистрироваться",
    have: lang === "kk" ? "Аккаунтың бар ма?" : "Уже есть аккаунт?",
    login: lang === "kk" ? "Кіру" : "Войти",
    agree: lang === "kk" ? "Ережелермен келісемін" : "Согласен с правилами",
  };

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    if (!usernameOk(username)) return toast.error(lang==="kk"?"Логин: 3–20 әріп/сан/_":"Логин: 3–20 букв/цифр/_");
    if (password.length < 6) return toast.error(lang==="kk"?"Құпия сөз кемі 6 таңба":"Пароль минимум 6 символов");
    if (password !== password2) return toast.error(lang==="kk"?"Құпия сөздер сәйкес емес":"Пароли не совпадают");
    if (!agree) return toast.error(lang==="kk"?"Ережелерді қабылда":"Прими правила");

    setLoading(true);
    const email = `${username.toLowerCase()}@${SYNTH_DOMAIN}`;
    const { error } = await supabase.auth.signUp({
      email,
      password,
      options: { data: { username, display_name: username } },
    });
    if (error) {
      setLoading(false);
      const m = error.message.toLowerCase();
      if (m.includes("already") || m.includes("registered")) return toast.error(lang==="kk"?"Бұл логин бос емес":"Этот логин занят");
      return toast.error(error.message);
    }
    // auto-confirm enabled → sign in immediately
    const { error: e2 } = await supabase.auth.signInWithPassword({ email, password });
    setLoading(false);
    if (e2) return toast.error(e2.message);
    toast.success(lang === "kk" ? "Қош келдің!" : "Добро пожаловать!");
    nav({ to: "/forum" });
  };

  return (
    <div className="min-h-screen flex flex-col relative">
      <AnimatedBg />
      <Header />
      <main className="flex-1 flex items-center justify-center px-4 py-16 relative z-10">
        <div className="w-full max-w-md rounded-2xl border border-border bg-card/70 backdrop-blur-xl p-8 glow-gold">
          <h1 className="font-display text-3xl text-gradient-gold">{T.title}</h1>
          <p className="mt-2 text-sm text-muted-foreground">{T.sub}</p>
          <form onSubmit={submit} className="mt-6 space-y-4">
            <div>
              <label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">{T.username}</label>
              <input required value={username} onChange={(e)=>setUsername(e.target.value)} maxLength={20} autoComplete="username"
                className="mt-1 w-full rounded-md border border-border bg-secondary/40 px-4 py-2.5 text-sm focus:border-primary focus:outline-none" />
              <p className="mt-1 text-[10px] text-muted-foreground">3–20 a-z, 0-9, _</p>
            </div>
            <div>
              <label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">{T.password}</label>
              <input type="password" required minLength={6} value={password} onChange={(e)=>setPassword(e.target.value)} autoComplete="new-password"
                className="mt-1 w-full rounded-md border border-border bg-secondary/40 px-4 py-2.5 text-sm focus:border-primary focus:outline-none" />
            </div>
            <div>
              <label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">{T.password2}</label>
              <input type="password" required minLength={6} value={password2} onChange={(e)=>setPassword2(e.target.value)} autoComplete="new-password"
                className="mt-1 w-full rounded-md border border-border bg-secondary/40 px-4 py-2.5 text-sm focus:border-primary focus:outline-none" />
            </div>
            <label className="flex items-start gap-2 text-xs text-muted-foreground cursor-pointer">
              <input type="checkbox" checked={agree} onChange={(e)=>setAgree(e.target.checked)} className="mt-0.5 accent-primary" />
              <span>{T.agree}</span>
            </label>
            <button disabled={loading} className="w-full rounded-md bg-accent py-2.5 font-bold text-accent-foreground glow-gold hover:brightness-110 disabled:opacity-50">
              {loading ? "..." : T.submit}
            </button>
          </form>
          <p className="mt-6 text-center text-sm text-muted-foreground">
            {T.have} <Link to="/login" className="text-primary font-semibold hover:underline">{T.login}</Link>
          </p>
        </div>
      </main>
      <Footer />
    </div>
  );
}
