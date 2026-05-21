import { Link, useLocation } from "wouter";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { motion } from "framer-motion";
import { useRegister } from "@workspace/api-client-react";
import { useLanguage } from "@/contexts/LanguageContext";
import { setAuthToken } from "@/lib/api";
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
import { Gamepad2, Star, Zap, ChevronRight } from "lucide-react";
import logo from "@assets/photo_2026-05-16_00-47-56_1778874592828.jpg";

const registerSchema = z.object({
  username: z.string().min(3, "Username must be at least 3 characters"),
  email: z.string().email("Invalid email address"),
  password: z.string().min(6, "Password must be at least 6 characters"),
});

export default function Register() {
  const { t } = useLanguage();
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const registerMutation = useRegister();

  const form = useForm<z.infer<typeof registerSchema>>({
    resolver: zodResolver(registerSchema),
    defaultValues: { username: "", email: "", password: "" },
  });

  const onSubmit = (values: z.infer<typeof registerSchema>) => {
    registerMutation.mutate({ data: values }, {
      onSuccess: (response) => {
        setAuthToken(response.token);
        toast({ title: t("Тіркелу сәтті аяқталды!", "Регистрация успешно завершена!") });
        window.location.href = "/forum";
      },
      onError: (error: any) => {
        toast({
          title: t("Тіркелу сәтсіз болды", "Ошибка регистрации"),
          description: error?.message || t("Бұл email немесе атау бұрыннан бар", "Этот email или имя уже занят"),
          variant: "destructive",
        });
      },
    });
  };

  const perks = [
    { icon: Gamepad2, text: t("Барлық сервер мүмкіндіктеріне қол жеткізу", "Доступ ко всем возможностям сервера") },
    { icon: Star, text: t("Форумда талқылауларға қатысу", "Участие в форумных обсуждениях") },
    { icon: Zap, text: t("Арнайы іс-шараларға шақыру", "Приглашения на специальные мероприятия") },
  ];

  return (
    <div className="min-h-[calc(100vh-4rem)] flex">
      <motion.div
        initial={{ opacity: 0, x: -30 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ duration: 0.5 }}
        className="hidden lg:flex lg:w-3/5 relative flex-col items-center justify-center overflow-hidden"
        style={{
          background:
            "linear-gradient(135deg, rgba(234,179,8,0.05) 0%, rgba(0,0,0,0) 50%, rgba(34,197,94,0.05) 100%)",
        }}
      >
        <div className="absolute inset-0 bg-[url('https://images.unsplash.com/photo-1542382122-7314707dc87d?q=80&w=2070')] bg-cover bg-center opacity-10" />
        <div className="absolute inset-0 bg-gradient-to-r from-background via-background/80 to-background/40" />
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[500px] bg-secondary/4 blur-[120px] rounded-full pointer-events-none" />

        <div className="relative z-10 flex flex-col items-center text-center max-w-md px-8">
          <motion.img
            initial={{ scale: 0.8, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ delay: 0.2, duration: 0.5 }}
            src={logo}
            alt="Bright KZ"
            className="w-36 h-36 rounded-3xl object-cover mb-8 shadow-[0_0_60px_rgba(234,179,8,0.25)] ring-2 ring-secondary/30"
          />
          <h2 className="text-4xl font-black text-white mb-2 tracking-tight">
            BRIGHT <span className="text-primary">KAZAKHSTAN</span>
          </h2>
          <p className="text-muted-foreground mb-3 text-base">
            {t("Қауымдастыққа қосылыңыз", "Присоединяйтесь к сообществу")}
          </p>
          <div className="inline-flex items-center gap-2 bg-secondary/10 border border-secondary/30 rounded-full px-4 py-1.5 text-xs font-bold text-secondary mb-8">
            <Zap className="w-3.5 h-3.5" />
            {t("Тіркелу тегін!", "Регистрация бесплатна!")}
          </div>

          <div className="w-full space-y-3">
            {perks.map(({ icon: Icon, text }, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.3 + i * 0.1 }}
                className="flex items-center gap-3 bg-card/40 backdrop-blur border border-border/50 rounded-xl px-4 py-3 text-left"
              >
                <div className="w-8 h-8 rounded-lg bg-secondary/10 border border-secondary/25 flex items-center justify-center shrink-0">
                  <Icon className="w-4 h-4 text-secondary" />
                </div>
                <span className="text-sm text-foreground/80">{text}</span>
                <ChevronRight className="w-4 h-4 text-muted-foreground ml-auto shrink-0" />
              </motion.div>
            ))}
          </div>
        </div>
      </motion.div>

      <motion.div
        initial={{ opacity: 0, x: 30 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ duration: 0.5 }}
        className="flex-1 flex items-center justify-center p-8"
      >
        <div className="w-full max-w-sm">
          <div className="mb-8 lg:hidden flex flex-col items-center">
            <img src={logo} alt="Logo" className="w-20 h-20 rounded-2xl object-cover shadow-[0_0_30px_rgba(34,197,94,0.3)] ring-1 ring-primary/30 mb-4" />
          </div>

          <div className="bg-card/60 backdrop-blur border border-primary/15 rounded-2xl p-8 shadow-[0_0_50px_rgba(34,197,94,0.07)]">
            <div className="h-px bg-gradient-to-r from-transparent via-secondary/60 to-transparent mb-7" />

            <div className="mb-6">
              <h1 className="text-2xl font-black text-white mb-1">
                {t("Тіркелу", "Регистрация")}
              </h1>
              <p className="text-sm text-muted-foreground">
                {t("Жаңа аккаунт жасаңыз", "Создайте новый аккаунт")}
              </p>
            </div>

            <Form {...form}>
              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                <FormField
                  control={form.control}
                  name="username"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="text-sm font-medium">{t("Ойыншы аты", "Имя игрока")}</FormLabel>
                      <FormControl>
                        <Input
                          placeholder="John_Doe"
                          {...field}
                          className="h-11 bg-background/80 border-border/80 focus-visible:border-primary focus-visible:ring-primary/20 transition-all"
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="email"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="text-sm font-medium">Email</FormLabel>
                      <FormControl>
                        <Input
                          placeholder="name@example.com"
                          {...field}
                          className="h-11 bg-background/80 border-border/80 focus-visible:border-primary focus-visible:ring-primary/20 transition-all"
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="password"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="text-sm font-medium">{t("Құпия сөз", "Пароль")}</FormLabel>
                      <FormControl>
                        <Input
                          type="password"
                          {...field}
                          className="h-11 bg-background/80 border-border/80 focus-visible:border-primary focus-visible:ring-primary/20 transition-all"
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <Button
                  type="submit"
                  className="w-full h-11 bg-primary text-primary-foreground hover:bg-primary/90 font-bold text-base shadow-[0_0_20px_rgba(34,197,94,0.3)] hover:shadow-[0_0_30px_rgba(34,197,94,0.4)] transition-all"
                  disabled={registerMutation.isPending}
                >
                  {registerMutation.isPending ? t("Тіркелуде...", "Регистрация...") : t("Тіркелу", "Зарегистрироваться")}
                </Button>
              </form>
            </Form>

            <div className="mt-6 text-center text-sm text-muted-foreground">
              {t("Аккаунтыңыз бар ма?", "Уже есть аккаунт?")}{" "}
              <Link href="/login" className="text-primary hover:underline font-medium">
                {t("Кіру", "Войти")}
              </Link>
            </div>
          </div>
        </div>
      </motion.div>
    </div>
  );
}
