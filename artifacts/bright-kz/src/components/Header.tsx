import { useState } from "react";
import { Link, useLocation } from "wouter";
import { useAuth } from "@/contexts/AuthContext";
import { useLanguage } from "@/contexts/LanguageContext";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Menu, X, User, Settings, Shield, LogOut, ChevronDown } from "lucide-react";
import logo from "@assets/photo_2026-05-16_00-47-53_1778874592828.jpg";

const roleConfig: Record<string, { label: string; className: string }> = {
  super_admin: { label: "Super Admin", className: "bg-red-500/20 text-red-400 border-red-500/30" },
  admin: { label: "Admin", className: "bg-orange-500/20 text-orange-400 border-orange-500/30" },
  moderator: { label: "Moder", className: "bg-blue-500/20 text-blue-400 border-blue-500/30" },
  user: { label: "User", className: "bg-muted text-muted-foreground border-border" },
};

export function Header() {
  const { user, logout, isAuthenticated } = useAuth();
  const { language, setLanguage, t } = useLanguage();
  const [location] = useLocation();
  const [mobileOpen, setMobileOpen] = useState(false);

  const navItems = [
    { href: "/", label: t("Басты бет", "Главная") },
    { href: "/news", label: t("Жаңалықтар", "Новости") },
    { href: "/forum", label: t("Форум", "Форум") },
    { href: "/donate", label: t("Донат", "Донат") },
  ];

  const role = user?.role ?? "user";
  const roleCfg = roleConfig[role] ?? roleConfig.user;

  return (
    <header className="sticky top-0 z-50 w-full bg-background/90 backdrop-blur-md border-b border-primary/15">
      <div className="container flex h-16 items-center px-4 max-w-7xl mx-auto">
        <Link href="/" className="mr-8 flex items-center gap-3 shrink-0">
          <img
            src={logo}
            alt="Bright KZ"
            className="h-10 w-10 rounded-lg object-cover shadow-[0_0_14px_rgba(34,197,94,0.45)] ring-1 ring-primary/30"
          />
          <span className="hidden font-black sm:inline-block text-primary tracking-wider text-sm uppercase">
            BRIGHT KAZAKHSTAN
          </span>
        </Link>

        <nav className="hidden md:flex items-center gap-1 text-sm font-medium flex-1">
          {navItems.map((item) => {
            const isActive = location === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`relative px-3 py-2 rounded-md transition-colors hover:text-primary ${
                  isActive ? "text-primary" : "text-foreground/60"
                }`}
              >
                {item.label}
                {isActive && (
                  <span className="absolute bottom-0 left-1/2 -translate-x-1/2 w-4/5 h-0.5 bg-primary rounded-full" />
                )}
              </Link>
            );
          })}
        </nav>

        <div className="ml-auto flex items-center gap-3">
          <button
            onClick={() => setLanguage(language === "KZ" ? "RU" : "KZ")}
            className="hidden md:flex items-center gap-1.5 px-3 py-1.5 rounded-md border border-border/60 text-xs font-bold text-muted-foreground hover:text-primary hover:border-primary/50 transition-all"
          >
            <span className={language === "KZ" ? "text-primary" : ""}>KZ</span>
            <span className="text-border">/</span>
            <span className={language === "RU" ? "text-primary" : ""}>RU</span>
          </button>

          {isAuthenticated && user ? (
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <button className="hidden md:flex items-center gap-2 px-2 py-1.5 rounded-lg hover:bg-accent/50 transition-colors group">
                  <Avatar className="h-8 w-8 ring-2 ring-primary/30 group-hover:ring-primary/60 transition-all">
                    <AvatarImage src={user.avatar || undefined} alt={user.username} />
                    <AvatarFallback className="bg-primary/20 text-primary text-xs font-bold">
                      {user.username.charAt(0).toUpperCase()}
                    </AvatarFallback>
                  </Avatar>
                  <div className="text-left">
                    <div className="text-xs font-bold text-foreground leading-none">{user.username}</div>
                    <div className={`text-[10px] mt-0.5 font-medium ${roleCfg.className.split(" ")[1]}`}>
                      {roleCfg.label}
                    </div>
                  </div>
                  <ChevronDown className="w-3.5 h-3.5 text-muted-foreground" />
                </button>
              </DropdownMenuTrigger>
              <DropdownMenuContent className="w-52" align="end" forceMount>
                <div className="px-3 py-2 border-b border-border/50">
                  <p className="text-xs font-bold">{user.username}</p>
                  <Badge variant="outline" className={`text-[10px] mt-1 ${roleCfg.className}`}>
                    {roleCfg.label}
                  </Badge>
                </div>
                <DropdownMenuItem asChild>
                  <Link href="/dashboard" className="flex items-center gap-2 cursor-pointer">
                    <User className="w-4 h-4" /> {t("Профиль", "Профиль")}
                  </Link>
                </DropdownMenuItem>
                {(role === "moderator" || role === "admin" || role === "super_admin") && (
                  <DropdownMenuItem asChild>
                    <Link href="/admin" className="flex items-center gap-2 cursor-pointer">
                      <Shield className="w-4 h-4" /> {t("Админ панель", "Админ панель")}
                    </Link>
                  </DropdownMenuItem>
                )}
                <DropdownMenuSeparator />
                <DropdownMenuItem onClick={logout} className="text-destructive flex items-center gap-2 cursor-pointer">
                  <LogOut className="w-4 h-4" /> {t("Шығу", "Выйти")}
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          ) : (
            <div className="hidden md:flex items-center gap-2">
              <Button variant="ghost" size="sm" asChild className="text-muted-foreground hover:text-primary">
                <Link href="/login">{t("Кіру", "Войти")}</Link>
              </Button>
              <Button size="sm" className="bg-primary text-primary-foreground hover:bg-primary/90 font-bold shadow-[0_0_12px_rgba(34,197,94,0.3)]" asChild>
                <Link href="/register">{t("Тіркелу", "Регистрация")}</Link>
              </Button>
            </div>
          )}

          <button
            className="md:hidden p-2 rounded-md text-muted-foreground hover:text-primary"
            onClick={() => setMobileOpen(!mobileOpen)}
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <div className="md:hidden border-t border-border/40 bg-background/95 backdrop-blur-md px-4 pb-4 pt-2">
          <nav className="flex flex-col gap-1 mb-3">
            {navItems.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setMobileOpen(false)}
                className={`px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                  location === item.href
                    ? "bg-primary/10 text-primary"
                    : "text-foreground/70 hover:bg-accent hover:text-primary"
                }`}
              >
                {item.label}
              </Link>
            ))}
          </nav>
          <div className="flex items-center justify-between pt-3 border-t border-border/40">
            <button
              onClick={() => setLanguage(language === "KZ" ? "RU" : "KZ")}
              className="px-3 py-1.5 rounded-md border border-border/60 text-xs font-bold text-muted-foreground"
            >
              {language === "KZ" ? "KZ / RU" : "RU / KZ"}
            </button>
            {!isAuthenticated && (
              <div className="flex gap-2">
                <Button variant="ghost" size="sm" asChild onClick={() => setMobileOpen(false)}>
                  <Link href="/login">{t("Кіру", "Войти")}</Link>
                </Button>
                <Button size="sm" className="bg-primary text-primary-foreground font-bold" asChild onClick={() => setMobileOpen(false)}>
                  <Link href="/register">{t("Тіркелу", "Регистрация")}</Link>
                </Button>
              </div>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
