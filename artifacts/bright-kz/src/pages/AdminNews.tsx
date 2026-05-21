import { useState } from "react";
import { useGetNews } from "@workspace/api-client-react";
import { useLanguage } from "@/contexts/LanguageContext";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Textarea } from "@/components/ui/textarea";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { format } from "date-fns";
import { useToast } from "@/hooks/use-toast";
import { Plus, Trash2, Edit } from "lucide-react";
import { useQueryClient, useMutation } from "@tanstack/react-query";
import { customFetch } from "@workspace/api-client-react";
import type { NewsInput } from "@workspace/api-client-react";

const newsSchema = z.object({
  title: z.string().min(5),
  titleRu: z.string().optional(),
  content: z.string().min(10),
  contentRu: z.string().optional(),
  excerpt: z.string().optional(),
  coverImage: z.string().optional(),
});

export default function AdminNews() {
  const { t } = useLanguage();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [page, setPage] = useState(1);
  const [isCreateOpen, setIsCreateOpen] = useState(false);

  const { data: newsData, isLoading } = useGetNews({ page, limit: 20 });

  const form = useForm<z.infer<typeof newsSchema>>({
    resolver: zodResolver(newsSchema),
    defaultValues: { title: "", content: "", titleRu: "", contentRu: "", excerpt: "", coverImage: "" }
  });

  const createNews = useMutation({
    mutationFn: (data: NewsInput) => customFetch("/api/news", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data)
    }),
    onSuccess: () => {
      toast({ title: "Новость создана" });
      setIsCreateOpen(false);
      form.reset();
      queryClient.invalidateQueries({ queryKey: ["/api/news"] });
    }
  });

  const deleteNews = useMutation({
    mutationFn: (id: number) => customFetch(`/api/news/${id}`, { method: "DELETE" }),
    onSuccess: () => {
      toast({ title: "Новость удалена" });
      queryClient.invalidateQueries({ queryKey: ["/api/news"] });
    }
  });

  const onSubmit = (values: z.infer<typeof newsSchema>) => {
    createNews.mutate(values);
  };

  const handleDelete = (id: number) => {
    if (confirm("Точно удалить новость?")) {
      deleteNews.mutate(id);
    }
  };

  return (
    <div className="container max-w-7xl mx-auto py-8 px-4">
      <div className="flex justify-between items-center mb-8">
        <h1 className="text-3xl font-bold">Управление новостями</h1>
        <Dialog open={isCreateOpen} onOpenChange={setIsCreateOpen}>
          <DialogTrigger asChild>
            <Button className="bg-primary hover:bg-primary/90 text-primary-foreground">
              <Plus className="w-4 h-4 mr-2" /> Добавить новость
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-2xl bg-card border-border">
            <DialogHeader>
              <DialogTitle>Новая новость</DialogTitle>
            </DialogHeader>
            <Form {...form}>
              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <FormField control={form.control} name="title" render={({ field }) => (
                    <FormItem><FormLabel>Заголовок (KZ)</FormLabel><FormControl><Input {...field} /></FormControl></FormItem>
                  )} />
                  <FormField control={form.control} name="titleRu" render={({ field }) => (
                    <FormItem><FormLabel>Заголовок (RU)</FormLabel><FormControl><Input {...field} /></FormControl></FormItem>
                  )} />
                </div>
                <FormField control={form.control} name="coverImage" render={({ field }) => (
                  <FormItem><FormLabel>Обложка (URL)</FormLabel><FormControl><Input {...field} /></FormControl></FormItem>
                )} />
                <FormField control={form.control} name="excerpt" render={({ field }) => (
                  <FormItem><FormLabel>Краткое описание</FormLabel><FormControl><Textarea {...field} /></FormControl></FormItem>
                )} />
                <div className="grid grid-cols-2 gap-4">
                  <FormField control={form.control} name="content" render={({ field }) => (
                    <FormItem><FormLabel>Контент (KZ)</FormLabel><FormControl><Textarea className="h-32" {...field} /></FormControl></FormItem>
                  )} />
                  <FormField control={form.control} name="contentRu" render={({ field }) => (
                    <FormItem><FormLabel>Контент (RU)</FormLabel><FormControl><Textarea className="h-32" {...field} /></FormControl></FormItem>
                  )} />
                </div>
                <Button type="submit" disabled={createNews.isPending} className="w-full">
                  {createNews.isPending ? "Сохранение..." : "Создать"}
                </Button>
              </form>
            </Form>
          </DialogContent>
        </Dialog>
      </div>

      <div className="rounded-md border border-border bg-card/50">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Заголовок</TableHead>
              <TableHead>Автор</TableHead>
              <TableHead>Дата публикации</TableHead>
              <TableHead className="text-right">Действия</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {isLoading ? (
              Array(5).fill(0).map((_, i) => (
                <TableRow key={i}>
                  <TableCell><Skeleton className="h-4 w-48" /></TableCell>
                  <TableCell><Skeleton className="h-4 w-24" /></TableCell>
                  <TableCell><Skeleton className="h-4 w-32" /></TableCell>
                  <TableCell><Skeleton className="h-8 w-20 ml-auto" /></TableCell>
                </TableRow>
              ))
            ) : newsData?.news.length === 0 ? (
              <TableRow>
                <TableCell colSpan={4} className="text-center py-8 text-muted-foreground">Новости не найдены</TableCell>
              </TableRow>
            ) : (
              newsData?.news.map(n => (
                <TableRow key={n.id}>
                  <TableCell className="font-medium">{n.title}</TableCell>
                  <TableCell>{n.authorName}</TableCell>
                  <TableCell>{format(new Date(n.publishedAt), "dd.MM.yyyy HH:mm")}</TableCell>
                  <TableCell className="text-right">
                    <Button variant="ghost" size="icon" className="text-red-500 hover:text-red-600 hover:bg-red-500/10" onClick={() => handleDelete(n.id)}>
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
