import { Link } from "wouter";
import logo from "@assets/photo_2026-05-16_00-47-53_1778874592828.jpg";
import { FaDiscord, FaVk, FaYoutube, FaTwitch } from "react-icons/fa";
import { Server, Users, Zap, MapPin } from "lucide-react";

export function Footer() {
  return (
    <footer className="bg-card border-t border-border/20 mt-auto">
      <div className="h-px bg-gradient-to-r from-transparent via-primary/40 to-transparent" />

      <div className="container px-4 max-w-7xl mx-auto py-12">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10">
          <div className="lg:col-span-1">
            <div className="flex items-center gap-3 mb-4">
              <img
                src={logo}
                alt="Bright KZ"
                className="h-12 w-12 rounded-xl object-cover shadow-[0_0_16px_rgba(34,197,94,0.3)] ring-1 ring-primary/30"
              />
              <div>
                <div className="font-black text-primary text-sm tracking-wider uppercase">BRIGHT KAZAKHSTAN</div>
                <div className="text-xs text-muted-foreground">CRMP Roleplay Server</div>
              </div>
            </div>
            <p className="text-sm text-muted-foreground leading-relaxed mb-5">
              Қазақстандағы ең танымал CRMP roleplay сервері. Көшеден туған, қауымдастық үшін жасалған.
            </p>
            <div className="flex gap-3">
              <a href="#" className="w-9 h-9 rounded-lg bg-background border border-border/60 flex items-center justify-center text-muted-foreground hover:text-primary hover:border-primary/50 transition-all">
                <FaVk className="w-4 h-4" />
              </a>
              <a href="#" className="w-9 h-9 rounded-lg bg-background border border-border/60 flex items-center justify-center text-muted-foreground hover:text-primary hover:border-primary/50 transition-all">
                <FaDiscord className="w-4 h-4" />
              </a>
              <a href="#" className="w-9 h-9 rounded-lg bg-background border border-border/60 flex items-center justify-center text-muted-foreground hover:text-primary hover:border-primary/50 transition-all">
                <FaYoutube className="w-4 h-4" />
              </a>
              <a href="#" className="w-9 h-9 rounded-lg bg-background border border-border/60 flex items-center justify-center text-muted-foreground hover:text-primary hover:border-primary/50 transition-all">
                <FaTwitch className="w-4 h-4" />
              </a>
            </div>
          </div>

          <div>
            <h4 className="text-xs font-bold uppercase tracking-widest text-primary mb-4">Навигация</h4>
            <ul className="space-y-2.5">
              {[
                { href: "/", label: "Басты бет" },
                { href: "/news", label: "Жаңалықтар" },
                { href: "/forum", label: "Форум" },
                { href: "/donate", label: "Донат маркет" },
                { href: "/register", label: "Тіркелу" },
              ].map((item) => (
                <li key={item.href}>
                  <Link href={item.href} className="text-sm text-muted-foreground hover:text-primary transition-colors flex items-center gap-1.5 group">
                    <span className="w-1 h-1 rounded-full bg-border group-hover:bg-primary transition-colors" />
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h4 className="text-xs font-bold uppercase tracking-widest text-primary mb-4">Қауымдастық</h4>
            <ul className="space-y-2.5">
              {[
                { icon: FaVk, label: "ВКонтакте", href: "#" },
                { icon: FaDiscord, label: "Discord сервер", href: "#" },
                { icon: FaYoutube, label: "YouTube", href: "#" },
                { icon: FaTwitch, label: "Twitch стримдер", href: "#" },
              ].map((item) => (
                <li key={item.label}>
                  <a href={item.href} className="text-sm text-muted-foreground hover:text-primary transition-colors flex items-center gap-2 group">
                    <item.icon className="w-3.5 h-3.5 group-hover:text-primary transition-colors" />
                    {item.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h4 className="text-xs font-bold uppercase tracking-widest text-primary mb-4">Сервер ақпараты</h4>
            <div className="space-y-3">
              <div className="flex items-start gap-2.5">
                <MapPin className="w-4 h-4 text-primary shrink-0 mt-0.5" />
                <div>
                  <div className="text-xs text-muted-foreground">IP Мекенжайы</div>
                  <div className="text-sm font-mono font-bold text-primary">bright-kz.ru:7777</div>
                </div>
              </div>
              <div className="flex items-start gap-2.5">
                <Zap className="w-4 h-4 text-secondary shrink-0 mt-0.5" />
                <div>
                  <div className="text-xs text-muted-foreground">SA-MP Нұсқасы</div>
                  <div className="text-sm font-mono font-bold text-secondary">0.3.7-R2</div>
                </div>
              </div>
              <div className="flex items-start gap-2.5">
                <Users className="w-4 h-4 text-primary shrink-0 mt-0.5" />
                <div>
                  <div className="text-xs text-muted-foreground">Максимум ойыншылар</div>
                  <div className="text-sm font-mono font-bold">300 слот</div>
                </div>
              </div>
              <div className="flex items-start gap-2.5">
                <Server className="w-4 h-4 text-primary shrink-0 mt-0.5" />
                <div>
                  <div className="text-xs text-muted-foreground">Сервер орны</div>
                  <div className="text-sm font-bold">Алматы, Қазақстан</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="border-t border-border/20">
        <div className="container px-4 max-w-7xl mx-auto py-4 flex flex-col sm:flex-row items-center justify-between gap-3">
          <p className="text-xs text-muted-foreground">
            © 2026 Bright Kazakhstan CRMP. Барлық құқықтар сақталған.
          </p>
          <div className="flex gap-5 text-xs text-muted-foreground">
            <Link href="/terms" className="hover:text-primary transition-colors">Ережелер</Link>
            <Link href="/privacy" className="hover:text-primary transition-colors">Құпиялылық</Link>
            <Link href="/contacts" className="hover:text-primary transition-colors">Байланыс</Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
