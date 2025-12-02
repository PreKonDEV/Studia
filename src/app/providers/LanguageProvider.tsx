"use client";

import { createContext, useContext, useState, useEffect } from "react";
import Cookies from "js-cookie";

export type Lang = "FR" | "EN" | "ES";

interface LangContextType {
  lang: Lang;
  setLang: (l: Lang) => void;
}

const LanguageContext = createContext<LangContextType | null>(null);

export function LanguageProvider({
  children,
  initialLang = "FR",
}: {
  children: React.ReactNode;
  initialLang?: Lang;
}) {
  const [lang, setLangState] = useState<Lang>(initialLang);

  useEffect(() => {
    const saved = Cookies.get("lang") as Lang;
    if (saved) {
      setLangState(saved);
    } else {
      setLangState(initialLang);
    }
  }, [initialLang]);

  useEffect(() => {
    Cookies.set("lang", lang, { expires: 365 });
  }, [lang]);

  const setLang = (l: Lang) => {
    setLangState(l);
  };

  return (
    <LanguageContext.Provider value={{ lang, setLang }}>
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage() {
  const ctx = useContext(LanguageContext);
  if (!ctx) throw new Error("useLanguage must be used inside LanguageProvider");
  return ctx;
}
