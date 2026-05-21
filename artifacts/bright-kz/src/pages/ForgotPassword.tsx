import { Link } from "wouter";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { motion } from "framer-motion";
import { useForgotPassword } from "@workspace/api-client-react";
import { useLanguage } from "@/contexts/LanguageContext";
import { useToast } from "@/hooks/use-toast";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import logo from "@assets/photo_2026-05-16_00-47-56_1778874592828.jpg";

const forgotPasswordSchema = z.object({
  email: z.string().email("Invalid email address"),
});

export default function ForgotPassword() {
  const { t } = useLanguage();
  const { toast } = useToast();
  const forgotPasswordMutation = useForgotPassword();

  const form = useForm<z.infer<typeof forgotPasswordSchema>>({
    resolver: zodResolver(forgotPasswordSchema),
    defaultValues: {
      email: "",
    },
  });

  const onSubmit = (values: z.infer<typeof forgotPasswordSchema>) => {
    forgotPasswordMutation.mutate({ data: values }, {
      onSuccess: () => {
        toast({
          title: t("Сілтеме жіберілді", "Ссылка отправлена"),
          description: t("Поштаңызды тексеріңіз", "Проверьте вашу почту"),
        });
        form.reset();
      },
      onError: (error: any) => {
        toast({
          title: t("Қате", "Ошибка"),
          description: error?.message || "Failed to process request",
          variant: "destructive",
        });
      }
    });
  };

  return (
    <div className="container relative min-h-[calc(100vh-4rem)] flex-col items-center justify-center grid lg:max-w-none lg:grid-cols-1 lg:px-0">
      <div className="mx-auto flex w-full flex-col justify-center space-y-6 sm:w-[350px]">
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex flex-col space-y-2 text-center items-center"
        >
          <img src={logo} alt="Logo" className="w-24 h-24 rounded-2xl mb-4 shadow-[0_0_30px_rgba(34,197,94,0.2)]" />
          <h1 className="text-2xl font-semibold tracking-tight">
            {t("Құпия сөзді қалпына келтіру", "Восстановление пароля")}
          </h1>
          <p className="text-sm text-muted-foreground">
            {t("Электрондық поштаңызды енгізіңіз", "Введите ваш email")}
          </p>
        </motion.div>

        <motion.div 
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.1 }}
          className="grid gap-6"
        >
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
              <FormField
                control={form.control}
                name="email"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Email</FormLabel>
                    <FormControl>
                      <Input 
                        placeholder="name@example.com" 
                        {...field} 
                        className="focus-visible:ring-primary focus-visible:border-primary transition-all bg-black/50"
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <Button 
                type="submit" 
                className="w-full bg-primary hover:bg-primary/90 text-primary-foreground font-semibold shadow-[0_0_15px_rgba(34,197,94,0.3)] transition-all"
                disabled={forgotPasswordMutation.isPending}
              >
                {forgotPasswordMutation.isPending ? t("Күте тұрыңыз...", "Ожидайте...") : t("Жіберу", "Отправить")}
              </Button>
            </form>
          </Form>

          <div className="flex flex-col space-y-2 text-center text-sm">
            <Link href="/login" className="text-muted-foreground hover:text-primary transition-colors">
              {t("Кіру бетіне оралу", "Вернуться на страницу входа")}
            </Link>
          </div>
        </motion.div>
      </div>
    </div>
  );
}
