import { useI18n } from "@/lib/i18n";
import logo from "@/assets/logo.jpg";
export function Footer() {
  const { t } = useI18n();
  return (
    <footer className="border-t border-border bg-card/30 mt-12">
      <div className="container mx-auto px-4 py-12 grid gap-8 md:grid-cols-4">
        <div className="md:col-span-2">
          <div className="flex items-center gap-3">
            <img src={logo} className="h-12 w-12 rounded-lg glow-neon" alt="logo" />
            <div>
              <div className="font-display text-gradient-neon">BRIGHT</div>
              <div className="font-display text-xs tracking-[0.2em] text-accent">KAZAKHSTAN</div>
            </div>
          </div>
          <p className="mt-4 max-w-md text-sm text-muted-foreground">{t("footer.about")}</p>
        </div>
        <div>
          <div className="font-display text-sm uppercase tracking-wider text-primary">Server</div>
          <ul className="mt-3 space-y-2 text-sm text-muted-foreground">
            <li>play.brightkz.com</li><li>Forum</li><li>Donate</li><li>Rules</li>
          </ul>
        </div>
        <div>
          <div className="font-display text-sm uppercase tracking-wider text-accent">Community</div>
          <ul className="mt-3 space-y-2 text-sm text-muted-foreground">
            <li>Discord</li><li>Telegram</li><li>VK</li><li>YouTube</li>
          </ul>
        </div>
      </div>
      <div className="border-t border-border py-5 text-center text-xs text-muted-foreground">
        © 2026 Bright Kazakhstan. {t("footer.rights")}
      </div>
    </footer>
  );
}
