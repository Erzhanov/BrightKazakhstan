import { useState } from "react";
import { useGetForumThreads } from "@workspace/api-client-react";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { format } from "date-fns";
import { useToast } from "@/hooks/use-toast";
import { Pin, Trash2 } from "lucide-react";
import { useQueryClient, useMutation } from "@tanstack/react-query";
import { customFetch } from "@workspace/api-client-react";
import { Link } from "wouter";

export default function AdminForum() {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [page, setPage] = useState(1);

  const { data: threadsData, isLoading } = useGetForumThreads({ page, limit: 20 });

  const deleteThread = useMutation({
    mutationFn: (id: number) => customFetch(`/api/forum/threads/${id}`, { method: "DELETE" }),
    onSuccess: () => {
      toast({ title: "Тема удалена" });
      queryClient.invalidateQueries({ queryKey: ["/api/forum/threads"] });
    }
  });

  const pinThread = useMutation({
    mutationFn: (id: number) => customFetch(`/api/forum/threads/${id}/pin`, { method: "POST" }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/forum/threads"] });
    }
  });

  const handleDelete = (id: number) => {
    if (confirm("Удалить эту тему и все ответы?")) {
      deleteThread.mutate(id);
    }
  };

  return (
    <div className="container max-w-7xl mx-auto py-8 px-4">
      <h1 className="text-3xl font-bold mb-8">Управление форумом</h1>

      <div className="rounded-md border border-border bg-card/50">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Заголовок</TableHead>
              <TableHead>Категория</TableHead>
              <TableHead>Автор</TableHead>
              <TableHead>Создана</TableHead>
              <TableHead className="text-right">Действия</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {isLoading ? (
              Array(5).fill(0).map((_, i) => (
                <TableRow key={i}>
                  <TableCell><Skeleton className="h-4 w-48" /></TableCell>
                  <TableCell><Skeleton className="h-4 w-24" /></TableCell>
                  <TableCell><Skeleton className="h-4 w-24" /></TableCell>
                  <TableCell><Skeleton className="h-4 w-32" /></TableCell>
                  <TableCell><Skeleton className="h-8 w-20 ml-auto" /></TableCell>
                </TableRow>
              ))
            ) : threadsData?.threads.length === 0 ? (
              <TableRow>
                <TableCell colSpan={5} className="text-center py-8 text-muted-foreground">Темы не найдены</TableCell>
              </TableRow>
            ) : (
              threadsData?.threads.map(t => (
                <TableRow key={t.id}>
                  <TableCell className="font-medium">
                    <div className="flex items-center gap-2">
                      {t.isPinned && <Pin className="w-4 h-4 text-secondary" />}
                      <Link href={`/forum/thread/${t.id}`} className="hover:text-primary">
                        {t.title}
                      </Link>
                    </div>
                  </TableCell>
                  <TableCell>{t.categoryName}</TableCell>
                  <TableCell>{t.authorName}</TableCell>
                  <TableCell>{format(new Date(t.createdAt), "dd.MM.yyyy HH:mm")}</TableCell>
                  <TableCell className="text-right">
                    <Button variant="ghost" size="icon" onClick={() => pinThread.mutate(t.id)} className={t.isPinned ? "text-secondary" : "text-muted-foreground"}>
                      <Pin className="w-4 h-4" />
                    </Button>
                    <Button variant="ghost" size="icon" className="text-red-500 hover:text-red-600" onClick={() => handleDelete(t.id)}>
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}
