import { createContext, useContext, useState, ReactNode } from "react";

type Language = "KZ" | "RU";

interface LanguageContextType {
  language: Language;
  setLanguage: (lang: Language) => void;
  t: (kz: string, ru?: string | null) => string;
}

const LanguageContext = createContext<LanguageContextType | undefined>(undefined);

export function LanguageProvider({ children }: { children: ReactNode }) {
  const [language, setLanguage] = useState<Language>("KZ");

  const t = (kz: string, ru?: string | null) => {
    if (language === "RU" && ru) return ru;
    return kz;
  };

  return (
    <LanguageContext.Provider value={{ language, setLanguage, t }}>
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage() {
  const context = useContext(LanguageContext);
  if (context === undefined) {
    throw new Error("useLanguage must be used within a LanguageProvider");
  }
  return context;
}
