import { Link } from "wouter";
import { useQuery } from "@tanstack/react-query";
import { customFetch } from "@workspace/api-client-react";
import type { AdminStats } from "@workspace/api-client-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Users, FileText, MessageSquare, ShoppingCart, Ban, Activity, ArrowRight } from "lucide-react";
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts";

export default function Admin() {
  const { data: stats, isLoading } = useQuery<AdminStats>({
    queryKey: ["/api/admin/stats"],
    queryFn: () => customFetch<AdminStats>("/api/admin/stats"),
  });

  const links = [
    { href: "/admin/users", title: "Пользователи", icon: Users, color: "text-blue-500" },
    { href: "/admin/news", title: "Новости", icon: FileText, color: "text-green-500" },
    { href: "/admin/forum", title: "Форум", icon: MessageSquare, color: "text-purple-500" },
    { href: "/admin/donations", title: "Донат маркет", icon: ShoppingCart, color: "text-yellow-500" },
  ];

  if (isLoading) {
    return <div className="container py-8"><Skeleton className="h-[800px] w-full" /></div>;
  }

  return (
    <div className="container max-w-7xl mx-auto py-8 px-4">
      <h1 className="text-3xl font-bold text-white mb-8 flex items-center gap-3">
        <Activity className="w-8 h-8 text-primary" />
        Админ панель
      </h1>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        <Card className="bg-card/50 border-border">
          <CardContent className="p-6 flex items-center gap-4">
            <div className="bg-blue-500/20 p-3 rounded-xl"><Users className="w-6 h-6 text-blue-500" /></div>
            <div>
              <p className="text-sm text-muted-foreground">Пользователи</p>
              <p className="text-2xl font-bold">{stats?.totalUsers || 0}</p>
              <p className="text-xs text-green-500 mt-1">+{stats?.newUsersToday || 0} за сегодня</p>
            </div>
          </CardContent>
        </Card>
        
        <Card className="bg-card/50 border-border">
          <CardContent className="p-6 flex items-center gap-4">
            <div className="bg-purple-500/20 p-3 rounded-xl"><MessageSquare className="w-6 h-6 text-purple-500" /></div>
            <div>
              <p className="text-sm text-muted-foreground">Форум</p>
              <p className="text-2xl font-bold">{stats?.totalThreads || 0}</p>
              <p className="text-xs text-muted-foreground mt-1">Тем создано</p>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-card/50 border-border">
          <CardContent className="p-6 flex items-center gap-4">
            <div className="bg-yellow-500/20 p-3 rounded-xl"><ShoppingCart className="w-6 h-6 text-yellow-500" /></div>
            <div>
              <p className="text-sm text-muted-foreground">Донат товары</p>
              <p className="text-2xl font-bold">{stats?.totalDonationProducts || 0}</p>
              <p className="text-xs text-muted-foreground mt-1">Активных</p>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-card/50 border-border">
          <CardContent className="p-6 flex items-center gap-4">
            <div className="bg-red-500/20 p-3 rounded-xl"><Ban className="w-6 h-6 text-red-500" /></div>
            <div>
              <p className="text-sm text-muted-foreground">Баны</p>
              <p className="text-2xl font-bold text-red-500">{stats?.activeBans || 0}</p>
              <p className="text-xs text-muted-foreground mt-1">Активные блокировки</p>
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-8">
          <Card className="bg-card/50 border-border">
            <CardHeader>
              <CardTitle>Активность пользователей</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="h-[300px] w-full">
                {stats?.activityByDay && stats.activityByDay.length > 0 ? (
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={stats.activityByDay}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#333" />
                      <XAxis dataKey="date" stroke="#888" tickFormatter={(val) => val.substring(5)} />
                      <YAxis stroke="#888" />
                      <Tooltip contentStyle={{ backgroundColor: '#111', borderColor: '#333' }} />
                      <Line type="monotone" dataKey="posts" stroke="#22c55e" strokeWidth={2} name="Посты" />
                      <Line type="monotone" dataKey="newUsers" stroke="#3b82f6" strokeWidth={2} name="Новые юзеры" />
                    </LineChart>
                  </ResponsiveContainer>
                ) : (
                  <div className="flex h-full items-center justify-center text-muted-foreground">
                    Нет данных для графика
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        </div>

        <div className="space-y-4">
          <h3 className="font-bold text-lg mb-4">Управление</h3>
          {links.map(link => {
            const Icon = link.icon;
            return (
              <Link key={link.href} href={link.href}>
                <Card className="bg-card hover:bg-accent transition-colors cursor-pointer border-border group">
                  <CardContent className="p-4 flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className={`p-2 rounded-lg bg-background ${link.color}`}>
                        <Icon className="w-5 h-5" />
                      </div>
                      <span className="font-medium">{link.title}</span>
                    </div>
                    <ArrowRight className="w-4 h-4 text-muted-foreground group-hover:text-primary transition-colors" />
                  </CardContent>
                </Card>
              </Link>
            )
          })}

          <Card className="bg-card/50 border-border mt-8">
            <CardHeader>
              <CardTitle className="text-sm">Распределение ролей</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="flex justify-between items-center text-sm">
                <span>Игроки</span>
                <span className="font-mono">{stats?.usersByRole?.user || 0}</span>
              </div>
              <div className="flex justify-between items-center text-sm text-blue-400">
                <span>Модераторы</span>
                <span className="font-mono">{stats?.usersByRole?.moderator || 0}</span>
              </div>
              <div className="flex justify-between items-center text-sm text-orange-400">
                <span>Админы</span>
                <span className="font-mono">{stats?.usersByRole?.admin || 0}</span>
              </div>
              <div className="flex justify-between items-center text-sm text-red-500">
                <span>Супер Админы</span>
                <span className="font-mono">{stats?.usersByRole?.super_admin || 0}</span>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
