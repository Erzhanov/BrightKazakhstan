import { useState } from "react";
import { useAuth } from "@/contexts/AuthContext";
import { useLanguage } from "@/contexts/LanguageContext";
import { useQuery } from "@tanstack/react-query";
import { customFetch } from "@workspace/api-client-react";
import type { DonationProduct } from "@workspace/api-client-react";
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { motion } from "framer-motion";
import { ShoppingCart, Star, Zap, Car } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

export default function Donate() {
  const { t } = useLanguage();
  const { isAuthenticated } = useAuth();
  const { toast } = useToast();
  const [activeCategory, setActiveCategory] = useState<string>("all");

  const { data: products, isLoading } = useQuery<DonationProduct[]>({
    queryKey: ["/api/donations/products"],
    queryFn: () => customFetch<DonationProduct[]>("/api/donations/products"),
  });

  const handlePurchase = (product: DonationProduct) => {
    if (!isAuthenticated) {
      toast({
        title: t("Қате", "Ошибка"),
        description: t("Сатып алу үшін жүйеге кіріңіз", "Войдите в систему для покупки"),
        variant: "destructive"
      });
      return;
    }
    
    // In a real app, this would open a payment modal or redirect to payment gateway
    toast({
      title: t("Сатып алу сәтті аяқталды", "Покупка успешно завершена"),
      description: `${t(product.name, product.nameRu)} - ${product.price} ${product.currency}`,
      className: "border-primary bg-primary/10 text-primary-foreground",
    });
  };

  const categories = [
    { id: "all", label: t("Барлығы", "Все"), icon: ShoppingCart },
    { id: "vip", label: "VIP Статус", icon: Star },
    { id: "currency", label: t("Валюта", "Валюта"), icon: Zap },
    { id: "vehicle", label: t("Көліктер", "Транспорт"), icon: Car },
  ];

  const filteredProducts = products?.filter(p => activeCategory === "all" || p.category === activeCategory)
    .sort((a, b) => {
      if (a.isFeatured && !b.isFeatured) return -1;
      if (!a.isFeatured && b.isFeatured) return 1;
      return a.order - b.order;
    });

  return (
    <div className="container max-w-7xl mx-auto py-12 px-4">
      <div className="text-center mb-12">
        <h1 className="text-5xl font-black tracking-tight text-white mb-4 uppercase drop-shadow-[0_0_15px_rgba(234,179,8,0.5)]">
          ДОНАТ <span className="text-secondary">МАРКЕТ</span>
        </h1>
        <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
          {t("Серверді қолдап, ерекше мүмкіндіктерге ие болыңыз", "Поддержите сервер и получите уникальные возможности")}
        </p>
      </div>

      <div className="flex flex-wrap justify-center gap-4 mb-12">
        {categories.map(cat => {
          const Icon = cat.icon;
          const isActive = activeCategory === cat.id;
          return (
            <Button
              key={cat.id}
              variant={isActive ? "default" : "outline"}
              onClick={() => setActiveCategory(cat.id)}
              className={`h-12 px-6 rounded-full font-bold text-sm md:text-base transition-all ${
                isActive 
                  ? "bg-secondary text-secondary-foreground hover:bg-secondary/90 shadow-[0_0_15px_rgba(234,179,8,0.4)]" 
                  : "hover:border-secondary hover:text-secondary"
              }`}
            >
              <Icon className="w-5 h-5 mr-2" />
              {cat.label}
            </Button>
          );
        })}
      </div>

      {isLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {[1, 2, 3, 4].map(i => (
            <Skeleton key={i} className="h-[400px] w-full rounded-2xl bg-card/50" />
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {filteredProducts?.map((product, index) => (
            <motion.div
              key={product.id}
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: index * 0.1 }}
            >
              <Card className={`h-full flex flex-col bg-card/80 backdrop-blur border overflow-hidden relative group transition-all duration-300 ${
                product.isFeatured 
                  ? "border-secondary shadow-[0_0_20px_rgba(234,179,8,0.15)] hover:shadow-[0_0_30px_rgba(234,179,8,0.3)]" 
                  : "border-border hover:border-primary/50"
              }`}>
                {product.isFeatured && (
                  <div className="absolute top-0 right-0 bg-secondary text-secondary-foreground px-4 py-1 rounded-bl-xl font-bold text-xs z-10">
                    ХИТ ПРОДАЖ
                  </div>
                )}
                
                <div className="h-48 bg-muted relative overflow-hidden flex items-center justify-center p-4">
                  {product.image ? (
                    <img src={product.image} alt={product.name} className="max-w-full max-h-full object-contain group-hover:scale-110 transition-transform duration-500" />
                  ) : (
                    <div className="w-24 h-24 rounded-full bg-background/50 flex items-center justify-center border-2 border-dashed border-muted-foreground/30">
                      <ShoppingCart className="w-10 h-10 text-muted-foreground/50" />
                    </div>
                  )}
                  {product.isFeatured && <div className="absolute inset-0 bg-gradient-to-t from-card to-transparent" />}
                </div>

                <CardHeader className="text-center pt-6 pb-2">
                  <CardTitle className={`text-xl font-bold ${product.isFeatured ? "text-secondary" : ""}`}>
                    {t(product.name, product.nameRu)}
                  </CardTitle>
                </CardHeader>
                
                <CardContent className="text-center flex-1">
                  <p className="text-muted-foreground text-sm">
                    {t(product.description, product.descriptionRu)}
                  </p>
                </CardContent>

                <CardFooter className="flex flex-col items-center p-6 pt-0 gap-4">
                  <div className="text-3xl font-black text-white">
                    {product.price.toLocaleString('ru-RU')} <span className="text-lg text-primary">{product.currency}</span>
                  </div>
                  <Button 
                    onClick={() => handlePurchase(product)}
                    className={`w-full h-12 font-bold text-lg transition-all ${
                      product.isFeatured 
                        ? "bg-secondary text-secondary-foreground hover:bg-secondary/90" 
                        : "bg-primary text-primary-foreground hover:bg-primary/90"
                    }`}
                  >
                    {t("Сатып алу", "Купить")}
                  </Button>
                </CardFooter>
              </Card>
            </motion.div>
          ))}
        </div>
      )}
    </div>
  );
}
