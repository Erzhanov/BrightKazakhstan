import { motion } from "framer-motion";
import { useI18n } from "@/lib/i18n";
import { Crown, Star, Gem } from "lucide-react";

const tiers = [
  { icon: Star, name: "VIP", price: "990₸", color: "border-border" },
  { icon: Crown, name: "PREMIUM", price: "2 990₸", color: "border-primary glow-neon", featured: true },
  { icon: Gem, name: "DELUXE", price: "5 990₸", color: "border-accent glow-gold" },
];

export function Donate() {
  const { t } = useI18n();
  return (
    <section className="container mx-auto px-4 py-24">
      <div className="mx-auto max-w-2xl text-center">
        <h2 className="font-display text-4xl sm:text-5xl text-gradient-gold">{t("donate.title")}</h2>
        <p className="mt-4 text-muted-foreground">{t("donate.sub")}</p>
      </div>
      <div className="mt-14 grid gap-6 md:grid-cols-3">
        {tiers.map((tier, i) => (
          <motion.div
            key={i}
            initial={{ opacity: 0, y: 30 }} whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }} transition={{ delay: i * 0.1 }}
            className={`relative rounded-2xl border-2 ${tier.color} bg-card p-8 transition hover:-translate-y-2`}
          >
            {tier.featured && (
              <div className="absolute -top-3 left-1/2 -translate-x-1/2 rounded-full bg-primary px-4 py-1 text-xs font-bold uppercase tracking-wider text-primary-foreground">
                Best
              </div>
            )}
            <tier.icon className={`h-10 w-10 ${tier.featured ? "text-primary" : i === 2 ? "text-accent" : "text-muted-foreground"}`} />
            <div className="mt-6 font-display text-2xl tracking-wider">{tier.name}</div>
            <div className="mt-2 font-display text-4xl">{tier.price}</div>
            <ul className="mt-6 space-y-2 text-sm text-muted-foreground">
              <li>✓ Эксклюзивті теглер</li>
              <li>✓ Премиум машиналар</li>
              <li>✓ Жоғары приоритет</li>
            </ul>
            <button className={`mt-8 w-full rounded-md py-3 font-bold transition ${tier.featured ? "bg-primary text-primary-foreground glow-neon" : "border border-border hover:border-primary"}`}>
              {t("donate.cta")}
            </button>
          </motion.div>
        ))}
      </div>
    </section>
  );
}
