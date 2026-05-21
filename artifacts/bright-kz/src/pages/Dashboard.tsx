import { useState, useEffect } from "react";
import { useAuth } from "@/contexts/AuthContext";
import { useLanguage } from "@/contexts/LanguageContext";
import { useUpdateUser, useGetUser } from "@workspace/api-client-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { useToast } from "@/hooks/use-toast";
import { motion } from "framer-motion";
import { format } from "date-fns";
import { Settings, User as UserIcon, MessageSquare, Star, Shield, Save } from "lucide-react";
import { Link } from "wouter";

export default function Dashboard() {
  const { user: authUser, isAuthenticated } = useAuth();
  const { t } = useLanguage();
  const { toast } = useToast();

  const { data: profile, isLoading, refetch } = useGetUser(authUser?.id || 0, {
    query: { enabled: !!authUser?.id }
  });

  const updateUser = useUpdateUser();

  const [username, setUsername] = useState("");
  const [signature, setSignature] = useState("");
  const [avatarUrl, setAvatarUrl] = useState("");

  useEffect(() => {
    if (profile) {
      setUsername(profile.username || "");
      setSignature(profile.signature || "");
      setAvatarUrl(profile.avatar || "");
    }
  }, [profile]);

  const handleUpdate = () => {
    if (!authUser?.id) return;
    
    updateUser.mutate({
      id: authUser.id,
      data: {
        username: username !== profile?.username ? username : undefined,
        signature: signature !== profile?.signature ? signature : undefined,
        avatar: avatarUrl !== profile?.avatar ? avatarUrl : undefined,
      }
    }, {
      onSuccess: () => {
        toast({ title: t("Сақталды", "Сохранено"), description: t("Профиль жаңартылды", "Профиль успешно обновлен") });
        refetch();
      },
      onError: (err: any) => {
        toast({ title: t("Қате", "Ошибка"), description: err.message, variant: "destructive" });
      }
    });
  };

  const getRoleBadge = (role?: string) => {
    switch(role) {
      case "super_admin": return <Badge variant="destructive" className="flex items-center gap-1"><Shield className="w-3 h-3"/> Super Admin</Badge>;
      case "admin": return <Badge className="bg-orange-500 hover:bg-orange-600 flex items-center gap-1"><Shield className="w-3 h-3"/> Admin</Badge>;
      case "moderator": return <Badge className="bg-blue-500 hover:bg-blue-600 flex items-center gap-1"><Shield className="w-3 h-3"/> Moderator</Badge>;
      default: return <Badge variant="outline" className="flex items-center gap-1"><UserIcon className="w-3 h-3"/> User</Badge>;
    }
  };

  if (isLoading) {
    return <div className="container py-12"><Skeleton className="h-[600px] w-full" /></div>;
  }

  if (!profile) return null;

  return (
    <div className="container max-w-6xl mx-auto py-12 px-4">
      <h1 className="text-3xl font-bold mb-8">{t("Жеке кабинет", "Личный кабинет")}</h1>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <motion.div 
          className="lg:col-span-1 space-y-6"
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
        >
          <Card className="bg-card/50 border-border overflow-hidden">
            <div className="h-24 bg-gradient-to-r from-primary/30 to-secondary/30 relative" />
            <CardContent className="pt-0 relative px-6 pb-6 text-center">
              <div className="flex justify-center -mt-12 mb-4">
                <Avatar className="w-24 h-24 border-4 border-card bg-muted">
                  <AvatarImage src={profile.avatar || undefined} />
                  <AvatarFallback className="text-3xl">{profile.username.charAt(0)}</AvatarFallback>
                </Avatar>
              </div>
              <h2 className="text-2xl font-bold mb-1 text-white">{profile.username}</h2>
              <div className="flex justify-center mb-4">
                {getRoleBadge(profile.role)}
              </div>
              <div className="grid grid-cols-2 gap-4 text-sm mt-6 pt-6 border-t border-border">
                <div className="flex flex-col items-center">
                  <span className="text-muted-foreground flex items-center gap-1 mb-1"><MessageSquare className="w-4 h-4"/> {t("Жазбалар", "Посты")}</span>
                  <span className="font-mono text-lg">{profile.postCount}</span>
                </div>
                <div className="flex flex-col items-center">
                  <span className="text-muted-foreground flex items-center gap-1 mb-1"><Star className="w-4 h-4 text-secondary"/> {t("Бедел", "Репутация")}</span>
                  <span className="font-mono text-lg text-secondary">{profile.reputation}</span>
                </div>
              </div>
              <div className="mt-6 text-xs text-muted-foreground">
                {t("Тіркелген күні:", "Дата регистрации:")} {format(new Date(profile.createdAt), "dd.MM.yyyy")}
              </div>
            </CardContent>
          </Card>
        </motion.div>

        <motion.div 
          className="lg:col-span-2 space-y-6"
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
        >
          <Card className="bg-card/50 border-border">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Settings className="w-5 h-5 text-primary" />
                {t("Баптаулар", "Настройки профиля")}
              </CardTitle>
              <CardDescription>{t("Жеке мәліметтеріңізді өзгертіңіз", "Измените ваши личные данные")}</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="space-y-2">
                <Label>{t("Ойыншы аты", "Имя игрока")}</Label>
                <Input 
                  value={username} 
                  onChange={e => setUsername(e.target.value)} 
                  className="bg-background"
                />
              </div>
              
              <div className="space-y-2">
                <Label>{t("Аватар URL", "URL Аватара")}</Label>
                <Input 
                  value={avatarUrl} 
                  onChange={e => setAvatarUrl(e.target.value)} 
                  placeholder="https://..."
                  className="bg-background"
                />
              </div>

              <div className="space-y-2">
                <Label>{t("Қолтаңба (Форум үшін)", "Подпись (Для форума)")}</Label>
                <Textarea 
                  value={signature} 
                  onChange={e => setSignature(e.target.value)} 
                  className="bg-background min-h-[100px]"
                />
              </div>

              <Button 
                onClick={handleUpdate} 
                disabled={updateUser.isPending}
                className="w-full sm:w-auto bg-primary text-primary-foreground hover:bg-primary/90"
              >
                <Save className="w-4 h-4 mr-2" />
                {updateUser.isPending ? t("Сақталуда...", "Сохранение...") : t("Сақтау", "Сохранить")}
              </Button>
            </CardContent>
          </Card>

          <Card className="bg-card/50 border-border">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <MessageSquare className="w-5 h-5 text-primary" />
                {t("Соңғы жазбалар", "Последние сообщения")}
              </CardTitle>
            </CardHeader>
            <CardContent>
              {profile.recentPosts && profile.recentPosts.length > 0 ? (
                <div className="space-y-4">
                  {profile.recentPosts.map(post => (
                    <div key={post.id} className="p-4 bg-background rounded-lg border border-border">
                      <div className="flex justify-between text-xs text-muted-foreground mb-2">
                        <span>{format(new Date(post.createdAt), "dd.MM.yyyy HH:mm")}</span>
                        <Link href={`/forum/thread/${post.threadId}`} className="text-primary hover:underline">
                          {t("Тақырыпқа өту", "Перейти к теме")}
                        </Link>
                      </div>
                      <p className="text-sm line-clamp-2">{post.content}</p>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-muted-foreground text-center py-4">{t("Хабарламалар жоқ", "Нет сообщений")}</p>
              )}
            </CardContent>
          </Card>
        </motion.div>
      </div>
    </div>
  );
}
