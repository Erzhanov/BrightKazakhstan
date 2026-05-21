import { motion } from "framer-motion";
import { useI18n } from "@/lib/i18n";
import { Calendar, ArrowRight } from "lucide-react";

const items = [
  { date: "12.05.2026", tag: "Update 4.2", kk: "Жаңа фракция: Алматы полициясы", ru: "Новая фракция: полиция Алматы" },
  { date: "08.05.2026", tag: "Event", kk: "Көктем турниры — 1 000 000$ призовой", ru: "Весенний турнир — призовой 1 000 000$" },
  { date: "01.05.2026", tag: "Donate", kk: "Мамыр айының жеңілдіктері", ru: "Скидки на донат в мае" },
];

export function News() {
  const { t, lang } = useI18n();
  return (
    <section className="container mx-auto px-4 py-24">
      <div className="flex items-end justify-between gap-6">
        <h2 className="font-display text-4xl sm:text-5xl">{t("news.title")}</h2>
        <button className="inline-flex items-center gap-2 text-sm font-semibold text-primary hover:underline">
          {t("news.all")} <ArrowRight className="h-4 w-4" />
        </button>
      </div>
      <div className="mt-10 grid gap-6 md:grid-cols-3">
        {items.map((n, i) => (
          <motion.article
            key={i}
            initial={{ opacity: 0, y: 24 }} whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }} transition={{ delay: i * 0.1 }}
            className="group overflow-hidden rounded-2xl border border-border bg-card transition hover:border-accent/60"
          >
            <div className="relative h-44 overflow-hidden bg-grid">
              <div className="absolute inset-0" style={{ background: i % 2 ? "var(--gradient-neon)" : "var(--gradient-gold)", opacity: 0.5 }} />
              <span className="absolute left-4 top-4 rounded-md bg-background/80 px-3 py-1 text-xs font-bold uppercase tracking-wider backdrop-blur">
                {n.tag}
              </span>
            </div>
            <div className="p-6">
              <div className="flex items-center gap-2 text-xs text-muted-foreground">
                <Calendar className="h-3.5 w-3.5" /> {n.date}
              </div>
              <h3 className="mt-3 font-display text-xl leading-snug">{lang === "kk" ? n.kk : n.ru}</h3>
              <button className="mt-4 inline-flex items-center gap-1 text-sm font-semibold text-primary opacity-0 transition group-hover:opacity-100">
                {t("news.read")} <ArrowRight className="h-3.5 w-3.5" />
              </button>
            </div>
          </motion.article>
        ))}
      </div>
    </section>
  );
}
