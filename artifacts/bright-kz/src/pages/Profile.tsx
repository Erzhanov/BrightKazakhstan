import { useParams, Link } from "wouter";
import { useGetUser } from "@workspace/api-client-react";
import { useLanguage } from "@/contexts/LanguageContext";
import { Card, CardContent } from "@/components/ui/card";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { motion } from "framer-motion";
import { format } from "date-fns";
import { MessageSquare, Star, Shield, User as UserIcon } from "lucide-react";

export default function Profile() {
  const { id } = useParams();
  const userId = parseInt(id || "0", 10);
  const { t } = useLanguage();

  const { data: profile, isLoading } = useGetUser(userId, {
    query: { enabled: !!userId }
  });

  const getRoleBadge = (role?: string) => {
    switch(role) {
      case "super_admin": return <Badge variant="destructive" className="flex items-center gap-1"><Shield className="w-3 h-3"/> Super Admin</Badge>;
      case "admin": return <Badge className="bg-orange-500 hover:bg-orange-600 flex items-center gap-1"><Shield className="w-3 h-3"/> Admin</Badge>;
      case "moderator": return <Badge className="bg-blue-500 hover:bg-blue-600 flex items-center gap-1"><Shield className="w-3 h-3"/> Moderator</Badge>;
      default: return <Badge variant="outline" className="flex items-center gap-1"><UserIcon className="w-3 h-3"/> User</Badge>;
    }
  };

  if (isLoading) {
    return <div className="container py-12"><Skeleton className="h-[400px] w-full max-w-3xl mx-auto" /></div>;
  }

  if (!profile) {
    return <div className="container py-24 text-center text-xl text-muted-foreground">{t("Пайдаланушы табылмады", "Пользователь не найден")}</div>;
  }

  return (
    <div className="container max-w-4xl mx-auto py-12 px-4">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
      >
        <Card className="bg-card/50 border-border overflow-hidden mb-8">
          <div className="h-32 bg-gradient-to-r from-primary/20 via-background to-secondary/20 relative" />
          <CardContent className="pt-0 relative px-8 pb-8">
            <div className="flex flex-col sm:flex-row gap-6 items-center sm:items-end -mt-16 mb-6">
              <Avatar className="w-32 h-32 border-4 border-card bg-muted shadow-xl">
                <AvatarImage src={profile.avatar || undefined} />
                <AvatarFallback className="text-4xl">{profile.username.charAt(0)}</AvatarFallback>
              </Avatar>
              <div className="flex-1 text-center sm:text-left">
                <h1 className="text-3xl font-bold text-white mb-2 flex items-center justify-center sm:justify-start gap-3">
                  {profile.username}
                  {profile.isBanned && <Badge variant="destructive">{t("Блокталған", "Забанен")}</Badge>}
                </h1>
                <div className="flex items-center justify-center sm:justify-start gap-4">
                  {getRoleBadge(profile.role)}
                  <span className="text-sm text-muted-foreground">
                    {t("Тіркелді:", "Регистрация:")} {format(new Date(profile.createdAt), "dd.MM.yyyy")}
                  </span>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 p-6 bg-background rounded-xl border border-border">
              <div className="flex flex-col items-center text-center">
                <MessageSquare className="w-6 h-6 text-muted-foreground mb-2"/>
                <div className="text-2xl font-mono">{profile.postCount}</div>
                <div className="text-xs text-muted-foreground uppercase">{t("Жазбалар", "Посты")}</div>
              </div>
              <div className="flex flex-col items-center text-center">
                <Star className="w-6 h-6 text-secondary mb-2"/>
                <div className="text-2xl font-mono text-secondary">{profile.reputation}</div>
                <div className="text-xs text-muted-foreground uppercase">{t("Бедел", "Репутация")}</div>
              </div>
            </div>

            {profile.signature && (
              <div className="mt-8 pt-6 border-t border-border">
                <h3 className="text-sm font-medium text-muted-foreground mb-3">{t("Қолтаңба:", "Подпись:")}</h3>
                <div className="prose prose-sm prose-invert max-w-none text-muted-foreground italic">
                  {profile.signature}
                </div>
              </div>
            )}
          </CardContent>
        </Card>

        <h2 className="text-xl font-bold mb-4 flex items-center gap-2">
          <MessageSquare className="w-5 h-5 text-primary" />
          {t("Соңғы белсенділік", "Последняя активность")}
        </h2>
        
        {profile.recentPosts && profile.recentPosts.length > 0 ? (
          <div className="space-y-4">
            {profile.recentPosts.map(post => (
              <Card key={post.id} className="bg-card/50 border-border hover:border-primary/30 transition-colors">
                <CardContent className="p-4">
                  <div className="flex justify-between text-xs text-muted-foreground mb-3 pb-2 border-b border-border/50">
                    <span>{format(new Date(post.createdAt), "dd.MM.yyyy HH:mm")}</span>
                    <Link href={`/forum/thread/${post.threadId}`} className="text-primary hover:underline font-medium">
                      {t("Тақырыпқа өту", "К теме")} &rarr;
                    </Link>
                  </div>
                  <div className="text-sm">
                    {post.content}
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        ) : (
          <div className="text-center py-12 bg-card/30 rounded-lg border border-border">
            <p className="text-muted-foreground">{t("Белсенділік табылған жоқ", "Активность не найдена")}</p>
          </div>
        )}
      </motion.div>
    </div>
  );
}
