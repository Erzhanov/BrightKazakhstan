import { motion } from "framer-motion";
import { useI18n } from "@/lib/i18n";
import { Gamepad2, ShieldCheck, Headphones, Crown, Coins, Users2 } from "lucide-react";

export function Features() {
  const { t } = useI18n();
  const items = [
    { icon: Gamepad2, t: "f1.t", d: "f1.d" },
    { icon: ShieldCheck, t: "f2.t", d: "f2.d" },
    { icon: Headphones, t: "f3.t", d: "f3.d" },
    { icon: Crown, t: "f4.t", d: "f4.d" },
    { icon: Coins, t: "f5.t", d: "f5.d" },
    { icon: Users2, t: "f6.t", d: "f6.d" },
  ];
  return (
    <section className="container mx-auto px-4 py-24">
      <div className="mx-auto max-w-2xl text-center">
        <div className="text-sm font-bold uppercase tracking-[0.3em] text-primary">{t("features.sub")}</div>
        <h2 className="mt-3 font-display text-4xl sm:text-5xl">{t("features.title")}</h2>
      </div>
      <div className="mt-14 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {items.map((it, i) => (
          <motion.div
            key={i}
            initial={{ opacity: 0, y: 24 }} whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }} transition={{ delay: i * 0.07 }}
            className="group relative overflow-hidden rounded-2xl border border-border bg-card p-7 transition hover:border-primary/60 hover:-translate-y-1"
          >
            <div className="inline-flex h-12 w-12 items-center justify-center rounded-xl bg-primary/15 text-primary transition group-hover:bg-primary group-hover:text-primary-foreground">
              <it.icon className="h-6 w-6" />
            </div>
            <h3 className="mt-5 font-display text-xl">{t(it.t)}</h3>
            <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{t(it.d)}</p>
          </motion.div>
        ))}
      </div>
    </section>
  );
}
