import { createFileRoute } from "@tanstack/react-router";
import { I18nProvider } from "@/lib/i18n";
import { AuthProvider } from "@/lib/auth";
import { Header } from "@/components/site/Header";
import { Hero } from "@/components/site/Hero";
import { Stats } from "@/components/site/Stats";
import { Features } from "@/components/site/Features";
import { News } from "@/components/site/News";
import { Donate } from "@/components/site/Donate";
import { Footer } from "@/components/site/Footer";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Bright Kazakhstan — №1 CRMP сервер" },
      { name: "description", content: "Bright Kazakhstan — Қазақстандағы премиум CRMP roleplay сервері. Заманауи ойын, белсенді қауымдастық, тұрақты сервер." },
      { property: "og:title", content: "Bright Kazakhstan — №1 CRMP сервер" },
      { property: "og:description", content: "Премиум CRMP roleplay тәжірибесі Қазақстанда." },
    ],
  }),
  component: Index,
});

function Index() {
  return (
    <AuthProvider><I18nProvider>
      <div className="min-h-screen">
        <Header />
        <main>
          <Hero />
          <Stats />
          <Features />
          <News />
          <Donate />
        </main>
        <Footer />
      </div>
    </I18nProvider></AuthProvider>
  );
}
