import { useParams, Link } from "wouter";
import { useQuery } from "@tanstack/react-query";
import { customFetch } from "@workspace/api-client-react";
import type { NewsPost } from "@workspace/api-client-react";
import { useLanguage } from "@/contexts/LanguageContext";
import { Skeleton } from "@/components/ui/skeleton";
import { Badge } from "@/components/ui/badge";
import { format } from "date-fns";
import { Calendar, User, ArrowLeft } from "lucide-react";
import { motion } from "framer-motion";

export default function NewsDetail() {
  const { id } = useParams();
  const { t } = useLanguage();

  // Creating a manual query since there's no generated hook for getting a single news post
  // based on the openapi spec it seems.
  const { data: post, isLoading } = useQuery<NewsPost>({
    queryKey: ["/api/news", id],
    queryFn: () => customFetch<NewsPost>(`/api/news/${id}`),
    enabled: !!id,
  });

  if (isLoading) {
    return (
      <div className="container max-w-4xl mx-auto py-12 px-4">
        <Skeleton className="h-8 w-32 mb-6" />
        <Skeleton className="h-[400px] w-full rounded-2xl mb-8" />
        <Skeleton className="h-12 w-3/4 mb-4" />
        <div className="space-y-4">
          <Skeleton className="h-4 w-full" />
          <Skeleton className="h-4 w-full" />
          <Skeleton className="h-4 w-5/6" />
        </div>
      </div>
    );
  }

  if (!post) {
    return <div className="container py-24 text-center text-xl text-muted-foreground">{t("Жаңалық табылмады", "Новость не найдена")}</div>;
  }

  return (
    <div className="container max-w-4xl mx-auto py-12 px-4">
      <Link href="/news" className="inline-flex items-center text-muted-foreground hover:text-primary transition-colors mb-8">
        <ArrowLeft className="w-4 h-4 mr-2" />
        {t("Барлық жаңалықтар", "Все новости")}
      </Link>

      <motion.article 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-card rounded-2xl overflow-hidden border border-border shadow-xl"
      >
        {post.coverImage ? (
          <div className="w-full h-[400px] relative">
            <img src={post.coverImage} alt={post.title} className="w-full h-full object-cover" />
            <div className="absolute inset-0 bg-gradient-to-t from-card to-transparent" />
          </div>
        ) : (
          <div className="w-full h-[200px] bg-gradient-to-r from-primary/20 to-secondary/20" />
        )}

        <div className="p-8 md:p-12 relative z-10 -mt-20">
          <div className="flex flex-wrap gap-2 mb-6">
            {post.tags?.map(tag => (
              <Badge key={tag} variant="secondary" className="bg-secondary/20 text-secondary border-none px-3 py-1">
                #{tag}
              </Badge>
            ))}
          </div>

          <h1 className="text-3xl md:text-5xl font-bold text-white mb-6 leading-tight">
            {t(post.title, post.titleRu)}
          </h1>

          <div className="flex items-center gap-6 text-sm text-muted-foreground mb-10 pb-6 border-b border-border">
            <span className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-full bg-primary/20 flex items-center justify-center text-primary font-bold">
                {post.authorName.charAt(0)}
              </div>
              <span className="font-medium text-foreground">{post.authorName}</span>
            </span>
            <span className="flex items-center gap-2">
              <Calendar className="w-4 h-4" />
              {format(new Date(post.publishedAt), "dd MMMM yyyy, HH:mm")}
            </span>
          </div>

          <div className="prose prose-invert prose-lg max-w-none prose-headings:text-white prose-a:text-primary hover:prose-a:text-primary/80 whitespace-pre-wrap">
            {t(post.content, post.contentRu)}
          </div>
        </div>
      </motion.article>
    </div>
  );
}
