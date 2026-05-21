import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { customFetch } from "@workspace/api-client-react";
import type { DonationProduct, DonationProductInput } from "@workspace/api-client-react";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { Switch } from "@/components/ui/switch";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { useToast } from "@/hooks/use-toast";
import { Plus, Trash2, Edit } from "lucide-react";
import { useQueryClient, useMutation } from "@tanstack/react-query";

const productSchema = z.object({
  name: z.string().min(2),
  nameRu: z.string(),
  description: z.string(),
  descriptionRu: z.string().optional(),
  price: z.coerce.number().min(1),
  currency: z.string(),
  category: z.string(),
  image: z.string().optional(),
  order: z.coerce.number(),
  isFeatured: z.boolean().default(false),
});

export default function AdminDonations() {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [isCreateOpen, setIsCreateOpen] = useState(false);

  const { data: products, isLoading } = useQuery<DonationProduct[]>({
    queryKey: ["/api/donations/products"],
    queryFn: () => customFetch<DonationProduct[]>("/api/donations/products"),
  });

  const form = useForm<z.infer<typeof productSchema>>({
    resolver: zodResolver(productSchema),
    defaultValues: { name: "", nameRu: "", description: "", descriptionRu: "", price: 100, currency: "KZT", category: "vip", order: 0, isFeatured: false, image: "" }
  });

  const createProduct = useMutation({
    mutationFn: (data: DonationProductInput) => customFetch("/api/donations/products", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data)
    }),
    onSuccess: () => {
      toast({ title: "Товар добавлен" });
      setIsCreateOpen(false);
      form.reset();
      queryClient.invalidateQueries({ queryKey: ["/api/donations/products"] });
    }
  });

  const deleteProduct = useMutation({
    mutationFn: (id: number) => customFetch(`/api/donations/products/${id}`, { method: "DELETE" }),
    onSuccess: () => {
      toast({ title: "Товар удален" });
      queryClient.invalidateQueries({ queryKey: ["/api/donations/products"] });
    }
  });

  const toggleActive = useMutation({
    mutationFn: ({ id, isActive }: { id: number, isActive: boolean }) => customFetch(`/api/donations/products/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ isActive })
    }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/donations/products"] });
    }
  });

  const onSubmit = (values: z.infer<typeof productSchema>) => {
    createProduct.mutate(values);
  };

  return (
    <div className="container max-w-7xl mx-auto py-8 px-4">
      <div className="flex justify-between items-center mb-8">
        <h1 className="text-3xl font-bold">Донат маркет</h1>
        <Dialog open={isCreateOpen} onOpenChange={setIsCreateOpen}>
          <DialogTrigger asChild>
            <Button className="bg-primary text-primary-foreground"><Plus className="w-4 h-4 mr-2" /> Добавить товар</Button>
          </DialogTrigger>
          <DialogContent className="max-w-xl bg-card border-border">
            <DialogHeader><DialogTitle>Новый товар</DialogTitle></DialogHeader>
            <Form {...form}>
              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <FormField control={form.control} name="name" render={({ field }) => (
                    <FormItem><FormLabel>Название (KZ)</FormLabel><FormControl><Input {...field} /></FormControl></FormItem>
                  )} />
                  <FormField control={form.control} name="nameRu" render={({ field }) => (
                    <FormItem><FormLabel>Название (RU)</FormLabel><FormControl><Input {...field} /></FormControl></FormItem>
                  )} />
                  <FormField control={form.control} name="price" render={({ field }) => (
                    <FormItem><FormLabel>Цена</FormLabel><FormControl><Input type="number" {...field} /></FormControl></FormItem>
                  )} />
                  <FormField control={form.control} name="category" render={({ field }) => (
                    <FormItem>
                      <FormLabel>Категория</FormLabel>
                      <Select onValueChange={field.onChange} defaultValue={field.value}>
                        <FormControl><SelectTrigger><SelectValue/></SelectTrigger></FormControl>
                        <SelectContent>
                          <SelectItem value="vip">VIP Статус</SelectItem>
                          <SelectItem value="currency">Валюта</SelectItem>
                          <SelectItem value="vehicle">Көліктер (Транспорт)</SelectItem>
                        </SelectContent>
                      </Select>
                    </FormItem>
                  )} />
                  <FormField control={form.control} name="currency" render={({ field }) => (
                    <FormItem><FormLabel>Валюта</FormLabel><FormControl><Input {...field} /></FormControl></FormItem>
                  )} />
                  <FormField control={form.control} name="order" render={({ field }) => (
                    <FormItem><FormLabel>Сортировка</FormLabel><FormControl><Input type="number" {...field} /></FormControl></FormItem>
                  )} />
                </div>
                <FormField control={form.control} name="image" render={({ field }) => (
                  <FormItem><FormLabel>Изображение (URL)</FormLabel><FormControl><Input {...field} /></FormControl></FormItem>
                )} />
                <FormField control={form.control} name="description" render={({ field }) => (
                  <FormItem><FormLabel>Описание (KZ)</FormLabel><FormControl><Textarea {...field} /></FormControl></FormItem>
                )} />
                <FormField control={form.control} name="isFeatured" render={({ field }) => (
                  <FormItem className="flex flex-row items-start space-x-3 space-y-0 p-4 border rounded-md">
                    <FormControl><Checkbox checked={field.value} onCheckedChange={field.onChange} /></FormControl>
                    <div className="space-y-1 leading-none"><FormLabel>Популярный товар (Хит продаж)</FormLabel></div>
                  </FormItem>
                )} />
                <Button type="submit" disabled={createProduct.isPending} className="w-full">
                  Создать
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
              <TableHead>Название</TableHead>
              <TableHead>Категория</TableHead>
              <TableHead>Цена</TableHead>
              <TableHead>Хит</TableHead>
              <TableHead>Активен</TableHead>
              <TableHead className="text-right">Действия</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {isLoading ? (
              Array(5).fill(0).map((_, i) => (
                <TableRow key={i}>
                  <TableCell><Skeleton className="h-4 w-32" /></TableCell>
                  <TableCell><Skeleton className="h-4 w-24" /></TableCell>
                  <TableCell><Skeleton className="h-4 w-16" /></TableCell>
                  <TableCell><Skeleton className="h-4 w-8" /></TableCell>
                  <TableCell><Skeleton className="h-4 w-12" /></TableCell>
                  <TableCell><Skeleton className="h-8 w-16 ml-auto" /></TableCell>
                </TableRow>
              ))
            ) : products?.map(p => (
              <TableRow key={p.id}>
                <TableCell className="font-medium">{p.nameRu || p.name}</TableCell>
                <TableCell>{p.category}</TableCell>
                <TableCell>{p.price} {p.currency}</TableCell>
                <TableCell>{p.isFeatured ? "Да" : "Нет"}</TableCell>
                <TableCell>
                  <Switch 
                    checked={p.isActive !== false} // Assuming default is true if undefined
                    onCheckedChange={(val) => toggleActive.mutate({ id: p.id, isActive: val })}
                  />
                </TableCell>
                <TableCell className="text-right">
                  <Button variant="ghost" size="icon" className="text-red-500 hover:text-red-600" onClick={() => { if(confirm("Удалить товар?")) deleteProduct.mutate(p.id) }}>
                    <Trash2 className="w-4 h-4" />
                  </Button>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}
