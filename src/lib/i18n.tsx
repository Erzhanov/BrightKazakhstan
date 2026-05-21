import { createContext, useContext, useState, ReactNode } from "react";

type Lang = "kk" | "ru";
type Dict = Record<string, { kk: string; ru: string }>;

const dict: Dict = {
  "nav.home": { kk: "Басты бет", ru: "Главная" },
  "nav.news": { kk: "Жаңалықтар", ru: "Новости" },
  "nav.forum": { kk: "Форум", ru: "Форум" },
  "nav.donate": { kk: "Донат", ru: "Донат" },
  "nav.rules": { kk: "Ережелер", ru: "Правила" },
  "nav.login": { kk: "Кіру", ru: "Войти" },
  "nav.register": { kk: "Тіркелу", ru: "Регистрация" },
  "hero.tag": { kk: "Қазақстанның №1 CRMP сервері", ru: "CRMP сервер №1 в Казахстане" },
  "hero.title1": { kk: "BRIGHT", ru: "BRIGHT" },
  "hero.title2": { kk: "KAZAKHSTAN", ru: "KAZAKHSTAN" },
  "hero.sub": {
    kk: "Заманауи roleplay тәжірибесі. Күшті қауымдастық. Премиум сервер. Дәл қазір ойнауға қосыл.",
    ru: "Современный roleplay-опыт. Сильное сообщество. Премиум сервер. Заходи и играй прямо сейчас.",
  },
  "hero.play": { kk: "Ойнауды бастау", ru: "Начать играть" },
  "hero.discord": { kk: "Discord-қа кіру", ru: "Зайти в Discord" },
  "stats.online": { kk: "Қазір онлайн", ru: "Сейчас онлайн" },
  "stats.players": { kk: "Тіркелген ойыншылар", ru: "Зарегистрировано" },
  "stats.uptime": { kk: "Сервер тұрақтылығы", ru: "Аптайм сервера" },
  "stats.fractions": { kk: "Фракциялар", ru: "Фракций" },
  "features.title": { kk: "Сервер ерекшеліктері", ru: "Особенности сервера" },
  "features.sub": { kk: "Неліктен Bright Kazakhstan?", ru: "Почему Bright Kazakhstan?" },
  "f1.t": { kk: "Custom Roleplay", ru: "Уникальный RP" },
  "f1.d": { kk: "Қазақстан атмосферасы, бірегей фракциялар, өзіндік сценарийлер.", ru: "Казахстанская атмосфера, уникальные фракции, авторские сюжеты." },
  "f2.t": { kk: "Анти-чит қорғаныс", ru: "Античит-защита" },
  "f2.d": { kk: "Заманауи anti-cheat жүйесі. Әділ ойын — басты басымдық.", ru: "Современная античит-система. Честная игра — наш приоритет." },
  "f3.t": { kk: "Белсенді әкімшілік", ru: "Активная админка" },
  "f3.d": { kk: "24/7 қолдау, жылдам жауап, ашық модерация.", ru: "Поддержка 24/7, быстрая реакция, прозрачная модерация." },
  "f4.t": { kk: "Премиум контент", ru: "Премиум контент" },
  "f4.d": { kk: "Жаңа машиналар, мүлік, жұмыстар және ивенттер.", ru: "Новые машины, недвижимость, работы и ивенты." },
  "f5.t": { kk: "Қуатты экономика", ru: "Глубокая экономика" },
  "f5.d": { kk: "Бизнес, банк, биржа — толыққанды экожүйе.", ru: "Бизнес, банк, биржа — полноценная экосистема." },
  "f6.t": { kk: "Қауымдастық", ru: "Сообщество" },
  "f6.d": { kk: "Мыңдаған ойыншы, ивенттер, турнирлер және сыйлықтар.", ru: "Тысячи игроков, ивенты, турниры и призы." },
  "news.title": { kk: "Соңғы жаңалықтар", ru: "Последние новости" },
  "news.all": { kk: "Барлығын көру", ru: "Все новости" },
  "news.read": { kk: "Толығырақ", ru: "Читать" },
  "donate.title": { kk: "Серверге қолдау көрсет", ru: "Поддержи сервер" },
  "donate.sub": { kk: "Donate жасап, эксклюзивті артықшылықтарға қол жеткіз.", ru: "Сделай донат и получи эксклюзивные привилегии." },
  "donate.cta": { kk: "Donate жасау", ru: "Сделать донат" },
  "rules.title": { kk: "Сервер ережелері", ru: "Правила сервера" },
  "rules.sub": { kk: "Барлық ойыншылар үшін міндетті.", ru: "Обязательны для всех игроков." },
  "footer.about": { kk: "Bright Kazakhstan — Қазақстандағы премиум CRMP roleplay сервері.", ru: "Bright Kazakhstan — премиум CRMP roleplay сервер в Казахстане." },
  "footer.rights": { kk: "Барлық құқықтар қорғалған.", ru: "Все права защищены." },
};

const Ctx = createContext<{ lang: Lang; setLang: (l: Lang) => void; t: (k: string) => string }>({
  lang: "kk", setLang: () => {}, t: (k) => k,
});

export function I18nProvider({ children }: { children: ReactNode }) {
  const [lang, setLang] = useState<Lang>("kk");
  const t = (k: string) => dict[k]?.[lang] ?? k;
  return <Ctx.Provider value={{ lang, setLang, t }}>{children}</Ctx.Provider>;
}

export const useI18n = () => useContext(Ctx);
