import { Link } from "@tanstack/react-router";
import { motion } from "framer-motion";
import { useI18n } from "@/lib/i18n";
import { useAuth } from "@/lib/auth";
import logo from "@/assets/logo.jpg";
import { Menu, X, LogOut, User as UserIcon, ShieldCheck } from "lucide-react";
import { useState } from "react";

export function Header() {
  const { t, lang, setLang } = useI18n();
  const { user, profile, signOut, isMod } = useAuth();
  const [open, setOpen] = useState(false);
  const links = [
    { to: "/", k: "nav.home" },
    { to: "/forum", k: "nav.forum" },
  ] as const;

  return (
    <motion.header
      initial={{ y: -40, opacity: 0 }} animate={{ y: 0, opacity: 1 }}
      className="sticky top-0 z-50 border-b border-border/50 bg-background/70 backdrop-blur-xl"
    >
      <div className="container mx-auto flex h-16 items-center justify-between px-4">
        <Link to="/" className="flex items-center gap-3">
          <img src={logo} alt="Bright Kazakhstan" className="h-10 w-10 rounded-lg object-cover glow-neon" />
          <div className="leading-tight">
            <div className="font-display text-sm tracking-wider text-gradient-neon">BRIGHT</div>
            <div className="font-display text-xs tracking-[0.2em] text-accent">KAZAKHSTAN</div>
          </div>
        </Link>

        <nav className="hidden items-center gap-8 md:flex">
          {links.map((l, i) => (
            <Link key={i} to={l.to} className="text-sm font-medium text-muted-foreground transition hover:text-primary">
              {t(l.k)}
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-2">
          <div className="hidden rounded-md border border-border bg-secondary/40 p-0.5 text-xs font-semibold sm:flex">
            <button onClick={() => setLang("kk")} className={`px-2.5 py-1 rounded ${lang==="kk"?"bg-primary text-primary-foreground":"text-muted-foreground"}`}>KK</button>
            <button onClick={() => setLang("ru")} className={`px-2.5 py-1 rounded ${lang==="ru"?"bg-primary text-primary-foreground":"text-muted-foreground"}`}>RU</button>
          </div>
          {user ? (
            <div className="hidden md:flex items-center gap-2">
              {isMod && (
                <Link to="/moderation" title="Moderation" className="h-9 inline-flex items-center gap-1 rounded-md border border-accent/40 bg-accent/10 px-2.5 text-xs font-bold text-accent hover:bg-accent/20">
                  <ShieldCheck className="h-4 w-4" /> MOD
                </Link>
              )}
              <div className="flex items-center gap-2 rounded-md border border-border bg-secondary/40 px-3 py-1.5 text-sm">
                <UserIcon className="h-4 w-4 text-primary" />
                <span className="font-semibold">{profile?.username ?? "..."}</span>
              </div>
              <button onClick={signOut} title="Logout" className="h-9 inline-flex items-center rounded-md border border-border px-3 text-sm hover:border-destructive hover:text-destructive transition">
                <LogOut className="h-4 w-4" />
              </button>
            </div>
          ) : (
            <>
              <Link to="/login" className="hidden md:inline-flex h-9 items-center rounded-md border border-border px-4 text-sm font-semibold text-foreground hover:border-primary hover:text-primary transition">
                {t("nav.login")}
              </Link>
              <Link to="/register" className="hidden md:inline-flex h-9 items-center rounded-md bg-primary px-4 text-sm font-bold text-primary-foreground glow-neon transition hover:brightness-110">
                {t("nav.register")}
              </Link>
            </>
          )}
          <button className="md:hidden p-2" onClick={() => setOpen(!open)}>{open?<X/>:<Menu/>}</button>
        </div>
      </div>
      {open && (
        <div className="md:hidden border-t border-border bg-background/95 px-4 py-4 space-y-3">
          {links.map((l, i) => <Link key={i} to={l.to} className="block text-sm">{t(l.k)}</Link>)}
          {user ? (
            <button onClick={signOut} className="block w-full text-left text-sm text-destructive">Logout ({profile?.username})</button>
          ) : (
            <>
              <Link to="/login" className="block text-sm font-semibold">{t("nav.login")}</Link>
              <Link to="/register" className="block text-sm font-semibold text-primary">{t("nav.register")}</Link>
            </>
          )}
          <div className="flex gap-2 pt-2">
            <button onClick={() => setLang("kk")} className={`px-3 py-1 rounded text-xs ${lang==="kk"?"bg-primary text-primary-foreground":"bg-secondary"}`}>KK</button>
            <button onClick={() => setLang("ru")} className={`px-3 py-1 rounded text-xs ${lang==="ru"?"bg-primary text-primary-foreground":"bg-secondary"}`}>RU</button>
          </div>
        </div>
      )}
    </motion.header>
  );
}
