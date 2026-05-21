import { useState } from "react";
import { useGetUsers } from "@workspace/api-client-react";
import { useLanguage } from "@/contexts/LanguageContext";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { format } from "date-fns";
import { useToast } from "@/hooks/use-toast";
import { Search, Ban, Shield, ShieldAlert, CheckCircle } from "lucide-react";
import { useQueryClient, useMutation } from "@tanstack/react-query";
import { customFetch } from "@workspace/api-client-react";

export default function AdminUsers() {
  const { t } = useLanguage();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [search, setSearch] = useState("");
  const [role, setRole] = useState<string>("all");
  const [page, setPage] = useState(1);

  const { data: usersData, isLoading } = useGetUsers({
    search: search || undefined,
    role: role !== "all" ? role : undefined,
    page,
    limit: 20
  });

  const banUser = useMutation({
    mutationFn: ({ id, reason }: { id: number, reason: string }) => customFetch(`/api/users/${id}/ban`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ reason })
    }),
    onSuccess: () => {
      toast({ title: "Пользователь забанен" });
      queryClient.invalidateQueries({ queryKey: ["/api/users"] });
    }
  });

  const unbanUser = useMutation({
    mutationFn: ({ id }: { id: number }) => customFetch(`/api/users/${id}/unban`, {
      method: "POST"
    }),
    onSuccess: () => {
      toast({ title: "Пользователь разбанен" });
      queryClient.invalidateQueries({ queryKey: ["/api/users"] });
    }
  });

  const changeRole = useMutation({
    mutationFn: ({ id, newRole }: { id: number, newRole: string }) => customFetch(`/api/users/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ role: newRole })
    }),
    onSuccess: () => {
      toast({ title: "Роль изменена" });
      queryClient.invalidateQueries({ queryKey: ["/api/users"] });
    }
  });

  const handleBan = (id: number) => {
    const reason = prompt("Причина бана:");
    if (reason) {
      banUser.mutate({ id, reason });
    }
  };

  const handleUnban = (id: number) => {
    if (confirm("Разбанить пользователя?")) {
      unbanUser.mutate({ id });
    }
  };

  return (
    <div className="container max-w-7xl mx-auto py-8 px-4">
      <h1 className="text-3xl font-bold mb-8">Управление пользователями</h1>

      <div className="flex flex-col sm:flex-row gap-4 mb-6">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input 
            placeholder="Поиск по имени или email..." 
            value={search}
            onChange={e => setSearch(e.target.value)}
            className="pl-10 bg-card/50"
          />
        </div>
        <Select value={role} onValueChange={setRole}>
          <SelectTrigger className="w-[200px] bg-card/50">
            <SelectValue placeholder="Все роли" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Все роли</SelectItem>
            <SelectItem value="user">Игроки</SelectItem>
            <SelectItem value="moderator">Модераторы</SelectItem>
            <SelectItem value="admin">Админы</SelectItem>
            <SelectItem value="super_admin">Супер Админы</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <div className="rounded-md border border-border overflow-hidden bg-card/50">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Имя</TableHead>
              <TableHead>Email</TableHead>
              <TableHead>Роль</TableHead>
              <TableHead>Посты</TableHead>
              <TableHead>Статус</TableHead>
              <TableHead>Дата регистрации</TableHead>
              <TableHead className="text-right">Действия</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {isLoading ? (
              Array(5).fill(0).map((_, i) => (
                <TableRow key={i}>
                  <TableCell><Skeleton className="h-4 w-24" /></TableCell>
                  <TableCell><Skeleton className="h-4 w-32" /></TableCell>
                  <TableCell><Skeleton className="h-4 w-20" /></TableCell>
                  <TableCell><Skeleton className="h-4 w-12" /></TableCell>
                  <TableCell><Skeleton className="h-4 w-16" /></TableCell>
                  <TableCell><Skeleton className="h-4 w-24" /></TableCell>
                  <TableCell><Skeleton className="h-8 w-20 ml-auto" /></TableCell>
                </TableRow>
              ))
            ) : usersData?.users.length === 0 ? (
              <TableRow>
                <TableCell colSpan={7} className="text-center py-8 text-muted-foreground">
                  Пользователи не найдены
                </TableCell>
              </TableRow>
            ) : (
              usersData?.users.map(u => (
                <TableRow key={u.id}>
                  <TableCell className="font-medium">{u.username}</TableCell>
                  <TableCell className="text-muted-foreground">{u.email}</TableCell>
                  <TableCell>
                    <Select 
                      defaultValue={u.role} 
                      onValueChange={(val) => changeRole.mutate({ id: u.id, newRole: val })}
                    >
                      <SelectTrigger className="w-[130px] h-8 bg-background">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="user">User</SelectItem>
                        <SelectItem value="moderator">Moderator</SelectItem>
                        <SelectItem value="admin">Admin</SelectItem>
                        <SelectItem value="super_admin">Super Admin</SelectItem>
                      </SelectContent>
                    </Select>
                  </TableCell>
                  <TableCell>{u.postCount}</TableCell>
                  <TableCell>
                    {u.isBanned ? (
                      <Badge variant="destructive">Забанен</Badge>
                    ) : (
                      <Badge variant="outline" className="text-green-500 border-green-500/20">Активен</Badge>
                    )}
                  </TableCell>
                  <TableCell className="text-muted-foreground">
                    {format(new Date(u.createdAt), "dd.MM.yyyy")}
                  </TableCell>
                  <TableCell className="text-right">
                    {u.isBanned ? (
                      <Button variant="outline" size="sm" onClick={() => handleUnban(u.id)} className="text-green-500">
                        <CheckCircle className="w-4 h-4 mr-1" /> Разбанить
                      </Button>
                    ) : (
                      <Button variant="destructive" size="sm" onClick={() => handleBan(u.id)}>
                        <Ban className="w-4 h-4 mr-1" /> Забанить
                      </Button>
                    )}
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>

      <div className="flex items-center justify-between mt-4">
        <div className="text-sm text-muted-foreground">
          Всего: {usersData?.total || 0} пользователей
        </div>
        <div className="flex gap-2">
          <Button 
            variant="outline" 
            size="sm" 
            onClick={() => setPage(p => Math.max(1, p - 1))}
            disabled={page === 1}
          >
            Пред.
          </Button>
          <Button 
            variant="outline" 
            size="sm" 
            onClick={() => setPage(p => p + 1)}
            disabled={!usersData || page >= Math.ceil(usersData.total / usersData.limit)}
          >
            След.
          </Button>
        </div>
      </div>
    </div>
  );
}
