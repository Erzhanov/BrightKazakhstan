import { Link } from "wouter";
import { useGetNews } from "@workspace/api-client-react";
import { useLanguage } from "@/contexts/LanguageContext";
import { Skeleton } from "@/components/ui/skeleton";
import { motion } from "framer-motion";
import { format } from "date-fns";
import { Calendar, User, ArrowRight, Tag } from "lucide-react";
import { Badge } from "@/components/ui/badge";

export default function News() {
  const { t } = useLanguage();
  const { data: newsData, isLoading } = useGetNews({ page: 1, limit: 12 });

  const news = newsData?.news ?? [];
  const featured = news[0];
  const rest = news.slice(1);

  return (
    <div>
      {/* Hero Banner */}
      <div className="relative bg-card/40 border-b border-border/40 overflow-hidden">
        <div className="absolute top-0 left-1/3 w-80 h-24 bg-primary/7 blur-[60px] rounded-full pointer-events-none" />
        <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-primary/30 to-transparent" />

        <div className="container max-w-7xl mx-auto px-4 py-10 relative z-10">
          <h1 className="text-4xl md:text-5xl font-black tracking-tight text-white leading-none mb-2">
            {t("ЖАҢАЛЫҚТАР", "НОВОСТИ")} <span className="text-primary">/</span>{" "}
            <span className="text-muted-foreground font-light text-3xl md:text-4xl">
              {t("ЖАҢАРТУ", "ОБНОВЛЕНИЯ")}
            </span>
          </h1>
          <p className="text-muted-foreground text-sm mt-2">
            {t("Сервердің соңғы жаңалықтары мен хабарламалары", "Последние новости и объявления сервера")}
          </p>
        </div>
      </div>

      <div className="container max-w-7xl mx-auto py-10 px-4">
        {isLoading ? (
          <div className="space-y-8">
            <Skeleton className="h-72 w-full rounded-2xl" />
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {[1, 2, 3, 4, 5].map((i) => (
                <div key={i} className="space-y-3">
                  <Skeleton className="h-44 w-full rounded-xl" />
                  <Skeleton className="h-5 w-3/4" />
                  <Skeleton className="h-4 w-full" />
                </div>
              ))}
            </div>
          </div>
        ) : (
          <>
            {/* Featured Article */}
            {featured && (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="mb-10"
              >
                <Link href={`/news/${featured.id}`} className="block group">
                  <div className="bg-card border border-border/50 hover:border-primary/30 rounded-2xl overflow-hidden transition-all duration-300 hover:shadow-[0_0_30px_rgba(34,197,94,0.07)] flex flex-col md:flex-row">
                    <div className="md:w-2/5 h-56 md:h-auto overflow-hidden relative bg-muted shrink-0">
                      {featured.coverImage ? (
                        <img
                          src={featured.coverImage}
                          alt={t(featured.title, featured.titleRu)}
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                        />
                      ) : (
                        <div className="w-full h-full min-h-[224px] bg-gradient-to-br from-primary/20 via-card to-secondary/10 flex items-center justify-center relative overflow-hidden">
                          <div
                            className="absolute inset-0 opacity-[0.07]"
                            style={{
                              backgroundImage:
                                "repeating-linear-gradient(45deg, currentColor 0, currentColor 1px, transparent 0, transparent 50%)",
                              backgroundSize: "14px 14px",
                            }}
                          />
                          <span className="text-primary/50 font-black text-3xl uppercase tracking-widest relative z-10">
                            BRIGHT KZ
                          </span>
                        </div>
                      )}
                      <div className="absolute top-3 left-3">
                        <Badge className="bg-primary text-primary-foreground text-[10px] font-bold uppercase tracking-wider">
                          {t("Тренд", "Главное")}
                        </Badge>
                      </div>
                    </div>
                    <div className="flex-1 p-7 flex flex-col justify-between">
                      <div>
                        {featured.tags && featured.tags.length > 0 && (
                          <div className="flex gap-1.5 flex-wrap mb-3">
                            {featured.tags.slice(0, 3).map((tag) => (
                              <Badge
                                key={tag}
                                variant="secondary"
                                className="text-[10px] bg-secondary/10 text-secondary border-none px-2 py-0.5"
                              >
                                #{tag}
                              </Badge>
                            ))}
                          </div>
                        )}
                        <h2 className="text-2xl font-black leading-tight mb-3 group-hover:text-primary transition-colors">
                          {t(featured.title, featured.titleRu)}
                        </h2>
                        <p className="text-muted-foreground text-sm leading-relaxed line-clamp-3">
                          {featured.excerpt ||
                            t(featured.content, featured.contentRu)?.substring(0, 250) + "..."}
                        </p>
                      </div>
                      <div className="flex justify-between items-center mt-6 pt-4 border-t border-border/40">
                        <div className="flex gap-4 text-xs text-muted-foreground">
                          <span className="flex items-center gap-1.5">
                            <User className="w-3.5 h-3.5" /> {featured.authorName}
                          </span>
                          <span className="flex items-center gap-1.5">
                            <Calendar className="w-3.5 h-3.5" />{" "}
                            {format(new Date(featured.publishedAt), "dd.MM.yyyy")}
                          </span>
                        </div>
                        <span className="text-primary text-xs font-bold flex items-center gap-1 group-hover:gap-2 transition-all">
                          {t("Оқу", "Читать")} <ArrowRight className="w-3.5 h-3.5" />
                        </span>
                      </div>
                    </div>
                  </div>
                </Link>
              </motion.div>
            )}

            {/* Rest of News Grid */}
            {rest.length > 0 && (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {rest.map((item, index) => (
                  <motion.div
                    key={item.id}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: index * 0.07 }}
                  >
                    <Link href={`/news/${item.id}`} className="block h-full group">
                      <div className="bg-card border border-border/50 hover:border-primary/30 rounded-2xl overflow-hidden transition-all duration-300 hover:shadow-[0_0_20px_rgba(34,197,94,0.05)] h-full flex flex-col">
                        <div className="h-44 overflow-hidden relative bg-muted shrink-0">
                          {item.coverImage ? (
                            <img
                              src={item.coverImage}
                              alt={t(item.title, item.titleRu)}
                              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                            />
                          ) : (
                            <div className="w-full h-full bg-gradient-to-br from-primary/12 via-card to-secondary/8 flex items-center justify-center relative overflow-hidden">
                              <div
                                className="absolute inset-0 opacity-[0.06]"
                                style={{
                                  backgroundImage:
                                    "repeating-linear-gradient(45deg, currentColor 0, currentColor 1px, transparent 0, transparent 50%)",
                                  backgroundSize: "12px 12px",
                                }}
                              />
                              <span className="text-primary/50 font-black text-base uppercase tracking-widest">
                                BRIGHT KZ
                              </span>
                            </div>
                          )}
                        </div>
                        <div className="p-5 flex flex-col flex-1">
                          {item.tags && item.tags.length > 0 && (
                            <div className="flex gap-1.5 flex-wrap mb-2.5">
                              {item.tags.slice(0, 2).map((tag) => (
                                <Badge
                                  key={tag}
                                  variant="secondary"
                                  className="text-[10px] bg-secondary/10 text-secondary border-none px-2 py-0.5"
                                >
                                  #{tag}
                                </Badge>
                              ))}
                            </div>
                          )}
                          <h3 className="font-bold text-base leading-tight mb-2 group-hover:text-primary transition-colors line-clamp-2">
                            {t(item.title, item.titleRu)}
                          </h3>
                          <p className="text-muted-foreground text-xs leading-relaxed mb-4 line-clamp-2 flex-1">
                            {item.excerpt ||
                              t(item.content, item.contentRu)?.substring(0, 120) + "..."}
                          </p>
                          <div className="flex justify-between text-xs text-muted-foreground mt-auto pt-3 border-t border-border/40">
                            <span className="flex items-center gap-1">
                              <User className="w-3 h-3" /> {item.authorName}
                            </span>
                            <span className="flex items-center gap-1">
                              <Calendar className="w-3 h-3" />{" "}
                              {format(new Date(item.publishedAt), "dd.MM.yyyy")}
                            </span>
                          </div>
                        </div>
                      </div>
                    </Link>
                  </motion.div>
                ))}
              </div>
            )}

            {news.length === 0 && (
              <div className="text-center py-20 text-muted-foreground">
                <Tag className="w-12 h-12 mx-auto mb-4 opacity-20" />
                <p>{t("Жаңалықтар жоқ", "Нет новостей")}</p>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}
