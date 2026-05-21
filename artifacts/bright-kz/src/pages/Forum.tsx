import { Link } from "wouter";
import { motion } from "framer-motion";
import {
  useGetForumCategories,
  useGetForumStats,
  useGetRecentActivity,
} from "@workspace/api-client-react";
import { useLanguage } from "@/contexts/LanguageContext";
import { useAuth } from "@/contexts/AuthContext";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import * as Icons from "lucide-react";
import { format } from "date-fns";

export default function Forum() {
  const { t } = useLanguage();
  const { isAuthenticated } = useAuth();

  const { data: categories, isLoading: isCategoriesLoading } = useGetForumCategories();
  const { data: stats, isLoading: isStatsLoading } = useGetForumStats();
  const { data: recentActivity, isLoading: isActivityLoading } = useGetRecentActivity();

  return (
    <div>
      {/* Hero Banner */}
      <div className="relative bg-card/40 border-b border-border/40 overflow-hidden">
        <div className="absolute top-0 left-1/4 w-96 h-32 bg-primary/7 blur-[70px] rounded-full pointer-events-none" />
        <div className="absolute top-0 right-1/4 w-64 h-24 bg-secondary/5 blur-[60px] rounded-full pointer-events-none" />
        <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-primary/30 to-transparent" />

        <div className="container max-w-7xl mx-auto px-4 py-10 relative z-10 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-5">
          <div>
            <h1 className="text-4xl md:text-5xl font-black tracking-tight text-white leading-none">
              ФОРУМ <span className="text-primary">BRIGHT KZ</span>
            </h1>
            <p className="text-muted-foreground mt-2 text-sm">
              {t("Талқылаулар, жаңалықтар және қолдау", "Обсуждения, новости и поддержка")}
            </p>
          </div>
          {isAuthenticated && (
            <Button
              asChild
              className="bg-primary hover:bg-primary/90 text-primary-foreground font-bold shadow-[0_0_15px_rgba(34,197,94,0.3)] shrink-0"
            >
              <Link href="/forum/create">
                <Icons.Plus className="w-4 h-4 mr-2" />
                {t("Жаңа тақырып", "Новая тема")}
              </Link>
            </Button>
          )}
        </div>
      </div>

      <div className="container max-w-7xl mx-auto py-8 px-4">
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
          <div className="lg:col-span-3 space-y-4">
            {isCategoriesLoading ? (
              <div className="space-y-4">
                {[1, 2, 3].map((i) => (
                  <Skeleton key={i} className="h-28 w-full rounded-xl bg-card/50" />
                ))}
              </div>
            ) : (
              categories?.map((cat, index) => {
                const IconComponent = cat.icon
                  ? (Icons as any)[cat.icon]
                  : Icons.Folder;
                return (
                  <motion.div
                    key={cat.id}
                    initial={{ opacity: 0, y: 16 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: index * 0.07 }}
                  >
                    <div className="bg-card/50 backdrop-blur border border-border/50 hover:border-primary/40 rounded-xl overflow-hidden relative transition-all duration-300 group hover:shadow-[0_0_20px_rgba(34,197,94,0.05)]">
                      <div className="absolute left-0 top-0 bottom-0 w-1 bg-primary scale-y-0 group-hover:scale-y-100 transition-transform origin-center duration-300 rounded-l-xl" />

                      <div className="p-5 flex items-center gap-5">
                        <div className="bg-primary/10 border border-primary/20 p-3.5 rounded-xl shrink-0 group-hover:bg-primary/20 group-hover:border-primary/40 transition-all">
                          {IconComponent && (
                            <IconComponent className="w-7 h-7 text-primary" />
                          )}
                        </div>

                        <div className="flex-1 min-w-0">
                          <Link
                            href={`/forum/category/${cat.slug}`}
                            className="text-lg font-bold hover:text-primary transition-colors line-clamp-1"
                          >
                            {t(cat.name, cat.nameRu)}
                          </Link>
                          <p className="text-sm text-muted-foreground mt-0.5 line-clamp-1">
                            {t(cat.description, cat.descriptionRu)}
                          </p>
                        </div>

                        <div className="hidden md:flex items-center gap-3 shrink-0">
                          <div className="bg-background/60 border border-border/50 rounded-lg px-3 py-1.5 text-center">
                            <div className="text-base font-black font-mono">{cat.threadCount}</div>
                            <div className="text-[10px] text-muted-foreground uppercase tracking-wider">{t("тақырып", "тем")}</div>
                          </div>
                          <div className="bg-background/60 border border-border/50 rounded-lg px-3 py-1.5 text-center">
                            <div className="text-base font-black font-mono">{cat.postCount}</div>
                            <div className="text-[10px] text-muted-foreground uppercase tracking-wider">{t("жауап", "ответов")}</div>
                          </div>
                        </div>

                        {cat.lastThread && (
                          <div className="hidden lg:block min-w-[180px] bg-background/40 border border-border/40 rounded-xl p-3">
                            <Link
                              href={`/forum/thread/${cat.lastThread.id}`}
                              className="text-xs font-medium hover:text-primary line-clamp-2 leading-tight transition-colors"
                            >
                              {cat.lastThread.title}
                            </Link>
                            <div className="text-[10px] text-muted-foreground mt-1.5">
                              {cat.lastThread.lastPostAuthor} •{" "}
                              {format(
                                new Date(cat.lastThread.lastPostAt || cat.lastThread.updatedAt),
                                "dd.MM HH:mm"
                              )}
                            </div>
                          </div>
                        )}
                      </div>
                    </div>
                  </motion.div>
                );
              })
            )}

            {!isAuthenticated && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.5 }}
                className="mt-6 bg-card/40 border border-primary/15 rounded-xl p-6 text-center"
              >
                <p className="text-muted-foreground text-sm mb-4">
                  {t("Тақырып жасау үшін аккаунт қажет", "Для создания тем нужен аккаунт")}
                </p>
                <div className="flex gap-3 justify-center">
                  <Button variant="outline" size="sm" asChild>
                    <Link href="/login">{t("Кіру", "Войти")}</Link>
                  </Button>
                  <Button size="sm" className="bg-primary text-primary-foreground font-bold" asChild>
                    <Link href="/register">{t("Тіркелу", "Регистрация")}</Link>
                  </Button>
                </div>
              </motion.div>
            )}
          </div>

          <div className="space-y-5">
            <Card className="bg-card/50 backdrop-blur border-border/50">
              <CardHeader className="pb-3">
                <CardTitle className="text-sm flex items-center gap-2 uppercase tracking-widest text-primary">
                  <Icons.BarChart2 className="w-4 h-4" />
                  {t("Статистика", "Статистика")}
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3 pt-0">
                {isStatsLoading ? (
                  <Skeleton className="h-28 w-full bg-background/50" />
                ) : (
                  <>
                    {[
                      { label: t("Тақырыптар", "Темы"), value: stats?.totalThreads ?? 0 },
                      { label: t("Жауаптар", "Ответы"), value: stats?.totalPosts ?? 0 },
                      { label: t("Қолданушылар", "Пользователи"), value: stats?.totalUsers ?? 0 },
                    ].map(({ label, value }) => (
                      <div key={label} className="flex justify-between items-center py-2 border-b border-border/30 last:border-0">
                        <span className="text-xs text-muted-foreground">{label}</span>
                        <span className="font-black font-mono text-sm">{value}</span>
                      </div>
                    ))}
                    <div className="flex justify-between items-center pt-1">
                      <span className="text-xs text-primary font-medium">{t("Онлайн", "Онлайн")}</span>
                      <span className="font-black font-mono text-sm text-primary">{stats?.onlineUsers ?? 0}</span>
                    </div>
                  </>
                )}
              </CardContent>
            </Card>

            <Card className="bg-card/50 backdrop-blur border-border/50">
              <CardHeader className="pb-3">
                <CardTitle className="text-sm flex items-center gap-2 uppercase tracking-widest text-secondary">
                  <Icons.Activity className="w-4 h-4" />
                  {t("Соңғы белсенділік", "Активность")}
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3 pt-0">
                {isActivityLoading ? (
                  <Skeleton className="h-48 w-full bg-background/50" />
                ) : (
                  recentActivity?.slice(0, 5).map((activity) => (
                    <div key={activity.id} className="text-xs border-b border-border/25 pb-3 last:border-0 last:pb-0">
                      <Link
                        href={`/forum/thread/${activity.threadId || activity.id}`}
                        className="font-medium hover:text-primary line-clamp-2 leading-tight transition-colors"
                      >
                        {activity.title}
                      </Link>
                      <div className="text-muted-foreground mt-1 flex items-center gap-1">
                        <span className="w-1.5 h-1.5 rounded-full bg-primary/60 shrink-0" />
                        {activity.authorName} • {format(new Date(activity.createdAt), "dd.MM HH:mm")}
                      </div>
                    </div>
                  ))
                )}
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}
