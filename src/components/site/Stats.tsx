import { motion } from "framer-motion";
import { useI18n } from "@/lib/i18n";
import { Users, UserCheck, Activity, Building2 } from "lucide-react";

export function Stats() {
  const { t } = useI18n();
  const items = [
    { icon: Users, v: "847", k: "stats.online", color: "text-primary" },
    { icon: UserCheck, v: "52K+", k: "stats.players", color: "text-accent" },
    { icon: Activity, v: "99.9%", k: "stats.uptime", color: "text-primary" },
    { icon: Building2, v: "24", k: "stats.fractions", color: "text-accent" },
  ];
  return (
    <section className="container mx-auto px-4 py-16">
      <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
        {items.map((it, i) => (
          <motion.div
            key={i}
            initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }} transition={{ delay: i * 0.1 }}
            className="group relative overflow-hidden rounded-xl border border-border bg-card/50 p-6 backdrop-blur-sm transition hover:border-primary/50"
          >
            <div className="absolute -right-6 -top-6 h-24 w-24 rounded-full bg-primary/10 blur-2xl transition group-hover:bg-primary/20" />
            <it.icon className={`h-8 w-8 ${it.color}`} />
            <div className="mt-3 font-display text-4xl">{it.v}</div>
            <div className="mt-1 text-xs uppercase tracking-wider text-muted-foreground">{t(it.k)}</div>
          </motion.div>
        ))}
      </div>
    </section>
  );
}
