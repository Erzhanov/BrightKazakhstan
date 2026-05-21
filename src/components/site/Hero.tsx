import { motion } from "framer-motion";
import { useI18n } from "@/lib/i18n";
import { Play, MessageCircle, Copy, Check } from "lucide-react";
import logo from "@/assets/logo.jpg";
import { useState } from "react";
import { AnimatedBg } from "./AnimatedBg";

export function Hero() {
  const { t } = useI18n();
  const [copied, setCopied] = useState(false);
  const ip = "play.brightkz.com:7777";
  const copy = () => { navigator.clipboard.writeText(ip); setCopied(true); setTimeout(()=>setCopied(false), 1500); };

  return (
    <section className="relative overflow-hidden">
      <AnimatedBg />
      <div className="container relative mx-auto grid min-h-[88vh] items-center gap-10 px-4 py-20 lg:grid-cols-2">
        <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7 }}>
          <div className="inline-flex items-center gap-2 rounded-full border border-primary/30 bg-primary/10 px-4 py-1.5 text-xs font-semibold uppercase tracking-widest text-primary">
            <span className="h-2 w-2 rounded-full bg-primary animate-pulse" /> {t("hero.tag")}
          </div>
          <h1 className="mt-6 font-display text-6xl leading-[0.95] tracking-tight sm:text-7xl lg:text-8xl">
            <span className="text-gradient-neon">{t("hero.title1")}</span>
            <br />
            <span className="text-gradient-gold">{t("hero.title2")}</span>
          </h1>
          <p className="mt-6 max-w-xl text-lg text-muted-foreground">{t("hero.sub")}</p>

          <div className="mt-8 flex flex-wrap gap-3">
            <button className="inline-flex items-center gap-2 rounded-md bg-primary px-6 py-3 font-bold text-primary-foreground glow-neon transition hover:brightness-110">
              <Play className="h-5 w-5" /> {t("hero.play")}
            </button>
            <button className="inline-flex items-center gap-2 rounded-md border border-accent/40 bg-accent/10 px-6 py-3 font-bold text-accent transition hover:bg-accent/20">
              <MessageCircle className="h-5 w-5" /> {t("hero.discord")}
            </button>
          </div>

          <button onClick={copy} className="mt-6 inline-flex items-center gap-3 rounded-lg border border-border bg-card/60 px-4 py-3 font-mono text-sm transition hover:border-primary">
            <span className="text-muted-foreground">IP:</span>
            <span className="text-primary font-bold">{ip}</span>
            {copied ? <Check className="h-4 w-4 text-primary"/> : <Copy className="h-4 w-4 text-muted-foreground"/>}
          </button>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, scale: 0.8, rotate: -10 }}
          animate={{ opacity: 1, scale: 1, rotate: 0 }}
          transition={{ duration: 1, ease: "easeOut" }}
          className="relative flex justify-center"
        >
          <div className="absolute inset-0 blur-3xl" style={{ background: "var(--gradient-neon)", opacity: 0.4 }} />
          <motion.img
            src={logo} alt="logo"
            animate={{ y: [0, -16, 0] }}
            transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
            className="relative w-72 sm:w-96 drop-shadow-2xl rounded-3xl"
          />
        </motion.div>
      </div>
    </section>
  );
}
