import { useLocation } from "wouter";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { 
  useGetForumCategories, 
  useCreateForumThread 
} from "@workspace/api-client-react";
import { useLanguage } from "@/contexts/LanguageContext";
import { useToast } from "@/hooks/use-toast";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";

const createThreadSchema = z.object({
  title: z.string().min(5, "Title must be at least 5 characters").max(200, "Title is too long"),
  categoryId: z.number({ required_error: "Please select a category" }),
  content: z.string().min(10, "Content must be at least 10 characters"),
});

export default function CreateThread() {
  const { t, language } = useLanguage();
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  
  const { data: categories, isLoading: isCatsLoading } = useGetForumCategories();
  const createThread = useCreateForumThread();

  const searchParams = new URLSearchParams(window.location.search);
  const defaultCategoryId = searchParams.get("category") ? parseInt(searchParams.get("category")!) : undefined;

  const form = useForm<z.infer<typeof createThreadSchema>>({
    resolver: zodResolver(createThreadSchema),
    defaultValues: {
      title: "",
      categoryId: defaultCategoryId,
      content: "",
    },
  });

  const onSubmit = (values: z.infer<typeof createThreadSchema>) => {
    createThread.mutate({ data: values }, {
      onSuccess: (newThread) => {
        toast({ title: t("Тақырып жасалды", "Тема создана") });
        setLocation(`/forum/thread/${newThread.id}`);
      },
      onError: (error: any) => {
        toast({
          title: t("Қате", "Ошибка"),
          description: error?.message || "Failed to create thread",
          variant: "destructive",
        });
      }
    });
  };

  if (isCatsLoading) {
    return <div className="container py-8"><Skeleton className="h-[500px] w-full max-w-3xl mx-auto" /></div>;
  }

  return (
    <div className="container max-w-3xl mx-auto py-8 px-4">
      <Card className="bg-card border-border shadow-lg">
        <CardHeader>
          <CardTitle className="text-2xl text-white">{t("Жаңа тақырып", "Новая тема")}</CardTitle>
        </CardHeader>
        <CardContent>
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
              <FormField
                control={form.control}
                name="categoryId"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>{t("Санат", "Категория")}</FormLabel>
                    <Select 
                      onValueChange={(val) => field.onChange(parseInt(val))} 
                      defaultValue={field.value?.toString()}
                    >
                      <FormControl>
                        <SelectTrigger className="bg-background">
                          <SelectValue placeholder={t("Санатты таңдаңыз", "Выберите категорию")} />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        {categories?.map((cat) => (
                          <SelectItem key={cat.id} value={cat.id.toString()}>
                            {language === "RU" && cat.nameRu ? cat.nameRu : cat.name}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="title"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>{t("Тақырып аты", "Название темы")}</FormLabel>
                    <FormControl>
                      <Input placeholder={t("Қысқа әрі нұсқа...", "Коротко и ясно...")} {...field} className="bg-background" />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="content"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>{t("Мазмұны", "Содержимое")}</FormLabel>
                    <FormControl>
                      <Textarea 
                        placeholder={t("Тақырыптың толық мазмұны...", "Полное описание темы...")} 
                        className="min-h-[200px] bg-background" 
                        {...field} 
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <div className="flex justify-end gap-4">
                <Button type="button" variant="outline" onClick={() => window.history.back()}>
                  {t("Болдырмау", "Отмена")}
                </Button>
                <Button type="submit" className="bg-primary hover:bg-primary/90 text-primary-foreground font-bold" disabled={createThread.isPending}>
                  {createThread.isPending ? t("Жасалуда...", "Создание...") : t("Жасау", "Создать")}
                </Button>
              </div>
            </form>
          </Form>
        </CardContent>
      </Card>
    </div>
  );
}
