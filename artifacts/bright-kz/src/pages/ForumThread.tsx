import { useState } from "react";
import { useParams, Link } from "wouter";
import { 
  useGetForumThread, 
  useCreateForumPost,
  useLikeForumPost,
  usePinForumThread,
  useDeleteForumThread
} from "@workspace/api-client-react";
import { useLanguage } from "@/contexts/LanguageContext";
import { useAuth } from "@/contexts/AuthContext";
import { useQueryClient } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Skeleton } from "@/components/ui/skeleton";
import { Textarea } from "@/components/ui/textarea";
import { motion } from "framer-motion";
import { format } from "date-fns";
import { Heart, Pin, Trash2 } from "lucide-react";

export default function ForumThread() {
  const { id } = useParams();
  const threadId = parseInt(id || "0", 10);
  const { t } = useLanguage();
  const { user, isAuthenticated } = useAuth();
  const queryClient = useQueryClient();
  const { toast } = useToast();

  const [replyContent, setReplyContent] = useState("");

  const { data: threadData, isLoading } = useGetForumThread(threadId, {
    query: { enabled: !!threadId }
  });

  const createPost = useCreateForumPost();
  const likePost = useLikeForumPost();
  const pinThread = usePinForumThread();
  const deleteThread = useDeleteForumThread();

  const handleReply = () => {
    if (!replyContent.trim()) return;
    createPost.mutate(
      { data: { threadId, content: replyContent } },
      {
        onSuccess: () => {
          setReplyContent("");
          queryClient.invalidateQueries({ queryKey: ["/api/forum/threads", threadId] });
          toast({ title: t("Жауап қосылды", "Ответ добавлен") });
        }
      }
    );
  };

  const handleLike = (postId: number) => {
    if (!isAuthenticated) return;
    likePost.mutate(
      { id: postId },
      {
        onSuccess: () => {
          queryClient.invalidateQueries({ queryKey: ["/api/forum/threads", threadId] });
        }
      }
    );
  };

  const handlePin = () => {
    pinThread.mutate(
      { id: threadId },
      {
        onSuccess: () => {
          queryClient.invalidateQueries({ queryKey: ["/api/forum/threads", threadId] });
        }
      }
    );
  };

  const handleDelete = () => {
    if (confirm(t("Жоюды растайсыз ба?", "Подтверждаете удаление?"))) {
      deleteThread.mutate(
        { id: threadId },
        {
          onSuccess: () => {
            window.location.href = "/forum";
          }
        }
      );
    }
  };

  if (isLoading) {
    return <div className="container py-8"><Skeleton className="h-64 w-full" /></div>;
  }

  if (!threadData) {
    return <div className="container py-8 text-center text-muted-foreground">{t("Тақырып табылмады", "Тема не найдена")}</div>;
  }

  const { thread, posts } = threadData;
  const isModOrAdmin = user?.role === "moderator" || user?.role === "admin" || user?.role === "super_admin";

  const getRoleBadge = (role?: string) => {
    switch(role) {
      case "super_admin": return <Badge variant="destructive">Super Admin</Badge>;
      case "admin": return <Badge className="bg-orange-500 hover:bg-orange-600">Admin</Badge>;
      case "moderator": return <Badge className="bg-blue-500 hover:bg-blue-600">Moderator</Badge>;
      default: return <Badge variant="outline">User</Badge>;
    }
  };

  return (
    <div className="container max-w-5xl mx-auto py-8 px-4">
      <div className="mb-6 flex flex-col md:flex-row md:justify-between md:items-start gap-4">
        <div>
          <div className="flex items-center gap-2 mb-2 text-sm text-muted-foreground">
            <Link href="/forum" className="hover:text-primary">{t("Форум", "Форум")}</Link>
            <span>/</span>
            <Link href={`/forum/category/${thread.categoryName}`} className="hover:text-primary">{thread.categoryName}</Link>
          </div>
          <h1 className="text-2xl font-bold text-white flex items-center gap-2">
            {thread.isPinned && <Pin className="text-secondary w-5 h-5" />}
            {thread.title}
          </h1>
        </div>
        {isModOrAdmin && (
          <div className="flex gap-2">
            <Button variant="outline" size="sm" onClick={handlePin}>
              <Pin className="w-4 h-4 mr-2" />
              {thread.isPinned ? t("Бекітуді алу", "Открепить") : t("Бекіту", "Закрепить")}
            </Button>
            <Button variant="destructive" size="sm" onClick={handleDelete}>
              <Trash2 className="w-4 h-4 mr-2" />
              {t("Жою", "Удалить")}
            </Button>
          </div>
        )}
      </div>

      <div className="space-y-6">
        {posts.map((post, index) => (
          <motion.div
            key={post.id}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.1 }}
          >
            <Card className="bg-card/50 backdrop-blur-sm border-border overflow-hidden">
              <div className="flex flex-col md:flex-row">
                <div className="md:w-48 bg-muted/30 p-4 border-b md:border-b-0 md:border-r border-border flex flex-col items-center text-center">
                  <Avatar className="w-20 h-20 mb-3 border-2 border-primary/20">
                    <AvatarImage src={post.authorAvatar || undefined} />
                    <AvatarFallback className="text-2xl">{post.authorName.charAt(0)}</AvatarFallback>
                  </Avatar>
                  <Link href={`/profile/${post.authorId}`} className="font-bold hover:text-primary mb-1 text-sm break-all">
                    {post.authorName}
                  </Link>
                  {getRoleBadge(post.authorRole)}
                  <div className="mt-4 text-xs text-muted-foreground w-full flex justify-between px-2">
                    <span>{t("Жазбалар:", "Сообщения:")}</span>
                    <span className="font-mono">{post.authorPostCount}</span>
                  </div>
                  <div className="text-xs text-muted-foreground w-full flex justify-between px-2 mt-1">
                    <span>{t("Бедел:", "Репутация:")}</span>
                    <span className="font-mono text-secondary">{post.authorReputation}</span>
                  </div>
                </div>
                <div className="flex-1 p-6 flex flex-col">
                  <div className="text-xs text-muted-foreground mb-4 pb-2 border-b border-border/50">
                    {format(new Date(post.createdAt), "dd.MM.yyyy HH:mm")}
                  </div>
                  <div className="prose prose-invert max-w-none flex-1 whitespace-pre-wrap">
                    {post.content}
                  </div>
                  <div className="mt-6 pt-4 border-t border-border/50 flex justify-end">
                    <Button 
                      variant="ghost" 
                      size="sm" 
                      onClick={() => handleLike(post.id)}
                      className={post.isLikedByMe ? "text-red-500 hover:text-red-600" : "text-muted-foreground hover:text-red-500"}
                      disabled={!isAuthenticated}
                    >
                      <Heart className={`w-4 h-4 mr-2 ${post.isLikedByMe ? 'fill-current' : ''}`} />
                      {post.likeCount}
                    </Button>
                  </div>
                </div>
              </div>
            </Card>
          </motion.div>
        ))}
      </div>

      {isAuthenticated && !thread.isLocked && (
        <Card className="mt-8 bg-card/80 border-border">
          <CardContent className="p-6">
            <h3 className="text-lg font-bold mb-4">{t("Жауап жазу", "Написать ответ")}</h3>
            <Textarea
              value={replyContent}
              onChange={(e) => setReplyContent(e.target.value)}
              className="min-h-[150px] mb-4 bg-background focus-visible:ring-primary"
              placeholder={t("Жауабыңызды осында жазыңыз...", "Напишите ваш ответ здесь...")}
            />
            <div className="flex justify-end">
              <Button onClick={handleReply} disabled={createPost.isPending || !replyContent.trim()} className="bg-primary hover:bg-primary/90 text-primary-foreground font-bold">
                {createPost.isPending ? t("Жіберілуде...", "Отправка...") : t("Жіберу", "Отправить")}
              </Button>
            </div>
          </CardContent>
        </Card>
      )}
      {!isAuthenticated && (
        <div className="mt-8 text-center p-6 bg-card/30 rounded-lg border border-border">
          <p className="text-muted-foreground mb-4">{t("Жауап қалдыру үшін кіріңіз", "Войдите, чтобы оставить ответ")}</p>
          <Button asChild variant="outline" className="mr-2"><Link href="/login">{t("Кіру", "Войти")}</Link></Button>
          <Button asChild className="bg-primary text-primary-foreground"><Link href="/register">{t("Тіркелу", "Регистрация")}</Link></Button>
        </div>
      )}
    </div>
  );
}
