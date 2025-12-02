"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useTranslations } from "next-intl";
import { Shield, Bot, Clock, FileText, Files } from "lucide-react";

type FeatureItem = {
  title: string;
  description: string;
  iconKey: keyof typeof ICONS;
};

const ICONS = {
  bot: Bot,
  fileText: FileText,
  files: Files,
  quiz: FileText,
  clock: Clock,
  shield: Shield,
};

export default function FeaturesSection() {
  const t = useTranslations("landing.features");
  const features = (t.raw("items") as FeatureItem[]).map((item) => ({
    ...item,
    icon: ICONS[item.iconKey] ?? Shield,
  }));

  return (
    <section
      id="features"
      className="relative mx-auto max-w-7xl px-6 py-12 sm:py-24"
    >
      <div className="mx-auto max-w-3xl text-center mb-16">
        <h2 className="text-4xl font-bold tracking-tight sm:text-5xl text-landingpage">
          {t("title")}
        </h2>
        <p className="mt-4 text-base text-black dark:text-white/70">
          {t("subtitle")}
        </p>
      </div>

      <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
        {features.map((feature) => (
          <Card
            key={feature.title}
            className="relative bg-accent backdrop-blur transition hover:bg-landingpage_hover"
          >
            <CardHeader>
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-background">
                  <feature.icon className="h-5 w-5 text-landingpage" />
                </div>
                <CardTitle className="text-lg text-primary dark:text-foreground">
                  {feature.title}
                </CardTitle>
              </div>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-primary/70">{feature.description}</p>
            </CardContent>
          </Card>
        ))}
      </div>
    </section>
  );
}
