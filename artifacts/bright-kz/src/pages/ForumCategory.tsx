import { useParams, Link } from "wouter";
import { useGetForumCategories, useGetForumThreads } from "@workspace/api-client-react";
import { useLanguage } from "@/contexts/LanguageContext";
import { useAuth } from "@/contexts/AuthContext";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { motion } from "framer-motion";
import { Pin, Lock, MessageSquare, Eye, Clock } from "lucide-react";
import { format } from "date-fns";

export default function ForumCategory() {
  const { slug } = useParams();
  const { t } = useLanguage();
  const { isAuthenticated } = useAuth();

  const { data: categories, isLoading: isCatsLoading } = useGetForumCategories();
  const category = categories?.find(c => c.slug === slug);
  const categoryId = category?.id;

  const { data: threadsData, isLoading: isThreadsLoading } = useGetForumThreads(
    { categoryId: categoryId || 0 },
    { query: { enabled: !!categoryId } }
  );

  if (isCatsLoading) {
    return <div className="container py-8"><Skeleton className="h-32 w-full" /></div>;
  }

  if (!category) {
    return <div className="container py-8 text-center text-muted-foreground">{t("Санат табылмады", "Категория не найдена")}</div>;
  }

  return (
    <div className="container max-w-5xl mx-auto py-8 px-4">
      <div className="mb-8">
        <Link href="/forum" className="text-primary hover:underline text-sm mb-2 inline-block">
          &larr; {t("Форумға оралу", "Вернуться на форум")}
        </Link>
        <div className="flex justify-between items-start">
          <div>
            <h1 className="text-3xl font-bold tracking-tight text-white mb-2">
              {t(category.name, category.nameRu)}
            </h1>
            <p className="text-muted-foreground">
              {t(category.description, category.descriptionRu)}
            </p>
          </div>
          {isAuthenticated && (
            <Button asChild className="bg-primary hover:bg-primary/90 text-primary-foreground">
              <Link href={`/forum/create?category=${category.id}`}>
                {t("Жаңа тақырып", "Новая тема")}
              </Link>
            </Button>
          )}
        </div>
      </div>

      <div className="space-y-4">
        {isThreadsLoading ? (
          Array(5).fill(0).map((_, i) => <Skeleton key={i} className="h-24 w-full" />)
        ) : threadsData?.threads.length === 0 ? (
          <div className="text-center py-12 text-muted-foreground bg-card/30 rounded-lg border border-border">
            {t("Бұл санатта тақырыптар жоқ", "В этой категории нет тем")}
          </div>
        ) : (
          threadsData?.threads.map((thread, i) => (
            <motion.div
              key={thread.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.05 }}
            >
              <Card className={`bg-card/50 backdrop-blur-sm border-border hover:border-primary/50 transition-colors ${thread.isPinned ? 'border-l-4 border-l-secondary' : ''}`}>
                <CardContent className="p-4 flex items-center gap-4">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1">
                      {thread.isPinned && <Pin className="w-4 h-4 text-secondary" />}
                      {thread.isLocked && <Lock className="w-4 h-4 text-destructive" />}
                      <Link href={`/forum/thread/${thread.id}`} className="text-lg font-medium hover:text-primary truncate">
                        {thread.title}
                      </Link>
                    </div>
                    <div className="text-sm text-muted-foreground flex items-center gap-4">
                      <span>{thread.authorName}</span>
                      <span className="flex items-center gap-1"><Clock className="w-3 h-3" /> {format(new Date(thread.createdAt), "dd.MM.yyyy HH:mm")}</span>
                    </div>
                  </div>
                  <div className="hidden sm:flex items-center gap-6 text-sm text-muted-foreground">
                    <div className="flex flex-col items-center">
                      <span className="font-medium text-foreground">{thread.postCount}</span>
                      <span className="text-xs flex items-center gap-1"><MessageSquare className="w-3 h-3" /></span>
                    </div>
                    <div className="flex flex-col items-center">
                      <span className="font-medium text-foreground">{thread.viewCount}</span>
                      <span className="text-xs flex items-center gap-1"><Eye className="w-3 h-3" /></span>
                    </div>
                    {thread.lastPostAt && (
                      <div className="text-right min-w-[120px]">
                        <div className="text-foreground truncate">{thread.lastPostAuthor}</div>
                        <div className="text-xs">{format(new Date(thread.lastPostAt), "dd.MM.yy HH:mm")}</div>
                      </div>
                    )}
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          ))
        )}
      </div>
    </div>
  );
}
