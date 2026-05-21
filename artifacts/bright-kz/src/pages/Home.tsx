import { useGetServerStats, useGetNews, useGetRecentActivity, useGetForumStats } from "@workspace/api-client-react";
import { Button } from "@/components/ui/button";
import { Link } from "wouter";
import { motion } from "framer-motion";
import { useLanguage } from "@/contexts/LanguageContext";
import { Users, Server, Zap, Shield, Trophy, Gamepad2, MessageSquare, ArrowRight, Copy, Check, Calendar, User } from "lucide-react";
import { useState } from "react";
import { format } from "date-fns";
import { Badge } from "@/components/ui/badge";

export default function Home() {
  const { t } = useLanguage();
  const { data: serverStats } = useGetServerStats({ query: { queryKey: ["serverStats"] } });
  const { data: newsData } = useGetNews({ page: 1, limit: 3 });
  const { data: recentActivity } = useGetRecentActivity();
  const { data: forumStats } = useGetForumStats();
  const [copied, setCopied] = useState(false);

  const ip = serverStats?.serverIp || "bright-kz.ru:7777";

  const handleCopy = () => {
    navigator.clipboard.writeText(ip);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const features = [
    {
      icon: Shield,
      title: t("Мощный Античит", "Мощный Античит"),
      desc: t(
        "Уникальный қорғаныс жүйесі барлық ойыншыларға тең жағдай қамтамасыз етеді.",
        "Уникальная система защиты гарантирует честную игру для всех."
      ),
      color: "text-primary",
      bg: "bg-primary/10 border-primary/20",
    },
    {
      icon: Users,
      title: t("Адекватты Қоғамдастық", "Адекватное Комьюнити"),
      desc: t(
        "Қатаң администрация мен ережелер жоғары деңгейлі RolePlay атмосферасын қамтамасыз етеді.",
        "Строгая администрация обеспечивает высокий уровень RolePlay атмосферы."
      ),
      color: "text-primary",
      bg: "bg-primary/10 border-primary/20",
    },
    {
      icon: Trophy,
      title: t("Уникальные Жүйелер", "Уникальные Системы"),
      desc: t(
        "Басқа жерде таппайтын жеке бизнес, фракция және экономика жүйелері.",
        "Собственные бизнесы, фракции и экономика, которых нет на других серверах."
      ),
      color: "text-secondary",
      bg: "bg-secondary/10 border-secondary/20",
    },
  ];

  const steps = [
    { num: "01", title: t("SA-MP жүктеп алыңыз", "Скачайте SA-MP"), desc: t("Ресми сайттан 0.3.7 нұсқасын орнатыңыз", "Установите версию 0.3.7 с официального сайта") },
    { num: "02", title: t("Серверге қосылыңыз", "Подключитесь к серверу"), desc: t("IP мекенжайын ойын ішіне енгізіңіз", "Введите IP адрес в поиск серверов в игре") },
    { num: "03", title: t("Тіркеліп, ойнаңыз!", "Зарегистрируйтесь и играйте!"), desc: t("Аккаунт жасап, ойынды бастаңыз", "Создайте аккаунт и начните играть") },
  ];

  return (
    <div className="flex flex-col">
      {/* Hero */}
      <section className="relative min-h-[90vh] flex items-center justify-center overflow-hidden">
        <div className="absolute inset-0 bg-[url('https://images.unsplash.com/photo-1542382122-7314707dc87d?q=80&w=2070')] bg-cover bg-center opacity-20" />
        <div className="absolute inset-0 bg-gradient-to-b from-background/70 via-background/80 to-background" />
        <div className="absolute top-1/3 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[400px] bg-primary/6 blur-[120px] rounded-full pointer-events-none" />
        <div className="absolute bottom-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-primary/30 to-transparent" />

        <div className="container relative z-10 px-4 max-w-5xl mx-auto flex flex-col items-center text-center pt-16">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
          >
            <div className="inline-flex items-center gap-2 bg-primary/10 border border-primary/25 rounded-full px-4 py-1.5 text-xs font-bold text-primary mb-6 tracking-wider">
              <span className="w-1.5 h-1.5 bg-primary rounded-full animate-pulse" />
              {serverStats ? `${serverStats.onlinePlayers} ${t("ОЙЫНШЫ ОНЛАЙН", "ИГРОКОВ ОНЛАЙН")}` : t("СЕРВЕР ЖҰМЫС ІСТЕЙДІ", "СЕРВЕР ОНЛАЙН")}
            </div>

            <h1 className="text-5xl md:text-7xl font-black tracking-tight mb-6 leading-none">
              BRIGHT{" "}
              <span className="text-primary drop-shadow-[0_0_25px_rgba(34,197,94,0.6)]">
                KAZAKHSTAN
              </span>
            </h1>
            <p className="text-lg md:text-xl text-muted-foreground mb-10 max-w-2xl mx-auto font-light leading-relaxed">
              {t(
                "Қазақстандағы ең күшті CRMP roleplay сервері. Көшеден туған, қауымдастық үшін жасалған.",
                "Самый мощный CRMP roleplay сервер в Казахстане. Рождён на улицах, создан для комьюнити."
              )}
            </p>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.5, delay: 0.2 }}
            className="flex flex-col sm:flex-row gap-4 mb-14"
          >
            <Button
              size="lg"
              className="h-13 px-8 text-base font-bold shadow-[0_0_25px_rgba(34,197,94,0.35)] bg-primary text-primary-foreground hover:bg-primary/90 hover:shadow-[0_0_35px_rgba(34,197,94,0.5)] transition-all"
              asChild
            >
              <Link href="/register">
                <Gamepad2 className="w-5 h-5 mr-2" />
                {t("ОЙЫНДЫ БАСТАУ", "НАЧАТЬ ИГРАТЬ")}
              </Link>
            </Button>
            <Button
              size="lg"
              variant="outline"
              className="h-13 px-8 text-base font-bold border-border/60 text-foreground hover:border-primary/50 hover:text-primary transition-all"
              asChild
            >
              <Link href="/donate">{t("ДОНАТ МАРКЕТ", "ДОНАТ МАРКЕТ")}</Link>
            </Button>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.4 }}
            className="grid grid-cols-1 md:grid-cols-3 gap-4 w-full max-w-3xl"
          >
            <div className="bg-card/60 backdrop-blur border border-border/60 hover:border-primary/40 rounded-xl p-5 flex flex-col items-center transition-colors group">
              <Users className="h-7 w-7 text-primary mb-2 group-hover:scale-110 transition-transform" />
              <div className="text-2xl font-black font-mono">
                {serverStats ? `${serverStats.onlinePlayers}/${serverStats.maxPlayers}` : "—/300"}
              </div>
              <div className="text-xs text-muted-foreground mt-0.5 uppercase tracking-widest">{t("Онлайн", "Онлайн")}</div>
            </div>
            <div className="bg-card/60 backdrop-blur border border-border/60 hover:border-primary/40 rounded-xl p-5 flex flex-col items-center transition-colors group">
              <Server className="h-7 w-7 text-primary mb-2 group-hover:scale-110 transition-transform" />
              <div className="text-lg font-black font-mono text-primary truncate max-w-full px-2">
                {serverStats?.serverIp || "bright-kz.ru"}
              </div>
              <div className="text-xs text-muted-foreground mt-0.5 uppercase tracking-widest">{t("IP Сервер", "IP Сервера")}</div>
            </div>
            <div className="bg-card/60 backdrop-blur border border-border/60 hover:border-secondary/40 rounded-xl p-5 flex flex-col items-center transition-colors group">
              <Zap className="h-7 w-7 text-secondary mb-2 group-hover:scale-110 transition-transform" />
              <div className="text-2xl font-black text-secondary">
                {serverStats?.version || "0.3.7-R2"}
              </div>
              <div className="text-xs text-muted-foreground mt-0.5 uppercase tracking-widest">{t("Нұсқа", "Версия")}</div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Features */}
      <section className="py-20 bg-card/30">
        <div className="container px-4 max-w-6xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mb-14"
          >
            <h2 className="text-3xl md:text-4xl font-black mb-3 uppercase tracking-tight">
              {t("Неге ", "Почему ")}<span className="text-primary">{t("біз?", "мы?")}</span>
            </h2>
            <div className="h-0.5 w-16 bg-gradient-to-r from-transparent via-primary to-transparent mx-auto" />
          </motion.div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {features.map(({ icon: Icon, title, desc, color, bg }, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.1 }}
                className="bg-background border border-border/50 hover:border-primary/30 p-7 rounded-2xl transition-all duration-300 group hover:shadow-[0_0_30px_rgba(34,197,94,0.06)]"
              >
                <div className={`w-14 h-14 rounded-xl ${bg} border flex items-center justify-center mb-5 group-hover:scale-110 transition-transform`}>
                  <Icon className={`h-7 w-7 ${color}`} />
                </div>
                <h3 className="text-xl font-black mb-3">{title}</h3>
                <p className="text-muted-foreground text-sm leading-relaxed">{desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Latest News */}
      {newsData?.news && newsData.news.length > 0 && (
        <section className="py-20">
          <div className="container px-4 max-w-6xl mx-auto">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              className="flex items-end justify-between mb-10"
            >
              <div>
                <h2 className="text-3xl md:text-4xl font-black uppercase tracking-tight mb-2">
                  {t("СОҢҒЫ ", "ПОСЛЕДНИЕ ")}<span className="text-primary">{t("ЖАҢАЛЫҚТАР", "НОВОСТИ")}</span>
                </h2>
                <div className="h-0.5 w-16 bg-gradient-to-r from-primary to-transparent" />
              </div>
              <Button variant="ghost" asChild className="text-primary hover:text-primary/80 font-bold hidden sm:flex items-center gap-1">
                <Link href="/news">
                  {t("Барлығы", "Все новости")} <ArrowRight className="w-4 h-4" />
                </Link>
              </Button>
            </motion.div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {newsData.news.map((item, i) => (
                <motion.div
                  key={item.id}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: i * 0.1 }}
                >
                  <Link href={`/news/${item.id}`} className="block h-full group">
                    <div className="bg-card border border-border/50 hover:border-primary/30 rounded-2xl overflow-hidden transition-all duration-300 hover:shadow-[0_0_20px_rgba(34,197,94,0.06)] h-full flex flex-col">
                      <div className="h-40 overflow-hidden relative bg-muted">
                        {item.coverImage ? (
                          <img src={item.coverImage} alt={item.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                        ) : (
                          <div className="w-full h-full bg-gradient-to-br from-primary/15 via-card to-secondary/10 flex items-center justify-center relative">
                            <div className="absolute inset-0 opacity-10" style={{ backgroundImage: "repeating-linear-gradient(45deg, currentColor 0, currentColor 1px, transparent 0, transparent 50%)", backgroundSize: "12px 12px" }} />
                            <span className="text-primary/60 font-black text-xl uppercase tracking-widest">BRIGHT KZ</span>
                          </div>
                        )}
                      </div>
                      <div className="p-5 flex flex-col flex-1">
                        <h3 className="font-bold text-base leading-tight mb-2 group-hover:text-primary transition-colors line-clamp-2">
                          {t(item.title, item.titleRu)}
                        </h3>
                        <p className="text-muted-foreground text-xs leading-relaxed mb-3 line-clamp-2 flex-1">
                          {item.excerpt || t(item.content, item.contentRu)?.substring(0, 100)}
                        </p>
                        {item.tags && item.tags.length > 0 && (
                          <div className="flex gap-1.5 flex-wrap mb-3">
                            {item.tags.slice(0, 2).map(tag => (
                              <Badge key={tag} variant="secondary" className="text-[10px] bg-secondary/10 text-secondary border-none px-2 py-0.5">#{tag}</Badge>
                            ))}
                          </div>
                        )}
                        <div className="flex justify-between text-xs text-muted-foreground mt-auto pt-3 border-t border-border/40">
                          <span className="flex items-center gap-1"><User className="w-3 h-3" /> {item.authorName}</span>
                          <span className="flex items-center gap-1"><Calendar className="w-3 h-3" /> {format(new Date(item.publishedAt), "dd.MM.yyyy")}</span>
                        </div>
                      </div>
                    </div>
                  </Link>
                </motion.div>
              ))}
            </div>

            <div className="text-center mt-8 sm:hidden">
              <Button variant="outline" asChild className="border-primary/40 text-primary hover:bg-primary/10">
                <Link href="/news">{t("Барлық жаңалықтар", "Все новости")} <ArrowRight className="w-4 h-4 ml-2" /></Link>
              </Button>
            </div>
          </div>
        </section>
      )}

      {/* Forum Activity + Stats */}
      <section className="py-20 bg-card/30">
        <div className="container px-4 max-w-6xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="flex items-end justify-between mb-10"
          >
            <div>
              <h2 className="text-3xl md:text-4xl font-black uppercase tracking-tight mb-2">
                {t("ФОРУМ ", "ФОРУМ ")}<span className="text-primary">{t("БЕЛСЕНДІЛІГІ", "АКТИВНОСТЬ")}</span>
              </h2>
              <div className="h-0.5 w-16 bg-gradient-to-r from-primary to-transparent" />
            </div>
            <Button variant="ghost" asChild className="text-primary hover:text-primary/80 font-bold hidden sm:flex items-center gap-1">
              <Link href="/forum">
                {t("Форумға өту", "Перейти на форум")} <ArrowRight className="w-4 h-4" />
              </Link>
            </Button>
          </motion.div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="lg:col-span-2 space-y-3">
              {recentActivity?.slice(0, 6).map((activity, i) => (
                <motion.div
                  key={activity.id}
                  initial={{ opacity: 0, x: -20 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: i * 0.07 }}
                >
                  <Link href={`/forum/thread/${activity.threadId || activity.id}`} className="block group">
                    <div className="bg-background border border-border/50 hover:border-primary/30 rounded-xl px-5 py-3.5 flex items-center gap-4 transition-all hover:shadow-[0_0_15px_rgba(34,197,94,0.05)]">
                      <div className="w-2 h-2 rounded-full bg-primary shrink-0 animate-pulse" />
                      <div className="flex-1 min-w-0">
                        <div className="font-medium text-sm group-hover:text-primary transition-colors line-clamp-1">
                          {activity.title}
                        </div>
                        <div className="text-xs text-muted-foreground mt-0.5">
                          {activity.authorName} • {format(new Date(activity.createdAt), "dd.MM HH:mm")}
                        </div>
                      </div>
                      <MessageSquare className="w-4 h-4 text-muted-foreground shrink-0 group-hover:text-primary transition-colors" />
                    </div>
                  </Link>
                </motion.div>
              ))}
            </div>

            <div className="space-y-4">
              <motion.div
                initial={{ opacity: 0, x: 20 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true }}
                className="bg-background border border-border/50 rounded-2xl p-6"
              >
                <h3 className="text-sm font-bold uppercase tracking-widest text-primary mb-5">{t("Форум статистикасы", "Статистика форума")}</h3>
                <div className="space-y-4">
                  {[
                    { label: t("Тақырыптар", "Темы"), value: forumStats?.totalThreads ?? "—" },
                    { label: t("Жауаптар", "Ответы"), value: forumStats?.totalPosts ?? "—" },
                    { label: t("Қолданушылар", "Пользователи"), value: forumStats?.totalUsers ?? "—" },
                  ].map(({ label, value }) => (
                    <div key={label} className="flex justify-between items-center py-2 border-b border-border/30 last:border-0">
                      <span className="text-sm text-muted-foreground">{label}</span>
                      <span className="text-base font-black font-mono">{String(value)}</span>
                    </div>
                  ))}
                  <div className="flex justify-between items-center pt-1">
                    <span className="text-sm text-primary font-medium">{t("Онлайн", "Онлайн")}</span>
                    <span className="text-base font-black font-mono text-primary">{forumStats?.onlineUsers ?? "—"}</span>
                  </div>
                </div>
              </motion.div>
              <Button className="w-full bg-primary/10 hover:bg-primary/20 text-primary border border-primary/30 font-bold" asChild>
                <Link href="/forum">{t("Форумға өту", "Перейти на форум")} <ArrowRight className="w-4 h-4 ml-2" /></Link>
              </Button>
            </div>
          </div>
        </div>
      </section>

      {/* Join / Connection CTA */}
      <section className="py-20">
        <div className="container px-4 max-w-6xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="bg-card border border-primary/20 rounded-3xl p-10 md:p-14 relative overflow-hidden shadow-[0_0_60px_rgba(34,197,94,0.06)]"
          >
            <div className="absolute top-0 right-0 w-96 h-96 bg-primary/5 blur-[100px] rounded-full pointer-events-none" />
            <div className="absolute bottom-0 left-0 w-64 h-64 bg-secondary/4 blur-[80px] rounded-full pointer-events-none" />
            <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-primary/40 to-transparent" />

            <div className="relative z-10 grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
              <div>
                <h2 className="text-3xl md:text-4xl font-black mb-3 uppercase tracking-tight">
                  {t("ОЙЫНҒА ", "ПОДКЛЮЧИТЬСЯ ")}<span className="text-primary">{t("ҚОСЫЛЫҢЫЗ", "К ИГРЕ")}</span>
                </h2>
                <p className="text-muted-foreground mb-7 text-sm leading-relaxed">
                  {t(
                    "SA-MP клиенті арқылы тікелей серверге қосылыңыз. Тіркелу тегін!",
                    "Подключитесь напрямую через SA-MP клиент. Регистрация бесплатна!"
                  )}
                </p>

                <div className="flex items-center gap-3 bg-background/80 border border-border/80 rounded-xl px-5 py-3.5 max-w-xs group">
                  <Server className="w-4 h-4 text-primary shrink-0" />
                  <code className="text-primary font-mono text-base font-bold flex-1">{ip}</code>
                  <button
                    onClick={handleCopy}
                    className="text-muted-foreground hover:text-primary transition-colors"
                    title={t("Көшіру", "Копировать")}
                  >
                    {copied ? <Check className="w-4 h-4 text-primary" /> : <Copy className="w-4 h-4" />}
                  </button>
                </div>

                <div className="mt-6 flex gap-3">
                  <Button className="bg-primary text-primary-foreground hover:bg-primary/90 font-bold shadow-[0_0_20px_rgba(34,197,94,0.3)]" asChild>
                    <Link href="/register">{t("Тіркелу", "Регистрация")}</Link>
                  </Button>
                  <Button variant="outline" className="border-border/60 hover:border-primary/40" asChild>
                    <Link href="/donate">{t("Донат", "Донат")}</Link>
                  </Button>
                </div>
              </div>

              <div className="space-y-4">
                {steps.map((step, i) => (
                  <motion.div
                    key={i}
                    initial={{ opacity: 0, x: 20 }}
                    whileInView={{ opacity: 1, x: 0 }}
                    viewport={{ once: true }}
                    transition={{ delay: i * 0.1 }}
                    className="flex items-start gap-4"
                  >
                    <div className="w-10 h-10 rounded-xl bg-primary/10 border border-primary/25 flex items-center justify-center text-primary font-black text-sm shrink-0">
                      {step.num}
                    </div>
                    <div>
                      <div className="font-bold text-sm">{step.title}</div>
                      <div className="text-xs text-muted-foreground mt-0.5">{step.desc}</div>
                    </div>
                  </motion.div>
                ))}
              </div>
            </div>
          </motion.div>
        </div>
      </section>
    </div>
  );
}
