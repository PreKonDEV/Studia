"use client";

import React from "react";
import {
  Code,
  Database,
  ListChecks,
  Triangle,
  Move,
  FileText,
  Smile,
  UserCheck,
  Wind,
  Type,
} from "lucide-react";

import { FaReact } from "react-icons/fa";
import { useTranslations } from "next-intl";

type Technology = {
  name: string;
  category: string;
  description: string;
  iconKey: keyof typeof ICONS;
  icon?: React.ElementType;
  iconColor?: string;
};

const ICONS = {
  triangle: Triangle,
  react: FaReact,
  type: Type,
  wind: Wind,
  database: Database,
  listChecks: ListChecks,
  userCheck: UserCheck,
  move: Move,
  fileText: FileText,
  smile: Smile,
  code: Code,
};

const CategoryBadge = ({ text }: { text: string }) => (
  <span className="ml-2 bg-landingpage text-white px-2 py-0.5 rounded-full text-xs font-medium">
    {text}
  </span>
);

export default function StackLandingpage() {
  const t = useTranslations("landing.stack");
  const technologies =
    (t.raw("technologies") as Technology[])?.map((tech) => ({
      ...tech,
      icon: ICONS[tech.iconKey] ?? Code,
      iconColor:
        tech.iconKey === "react" ? "text-blue-400" : "text-landingpage",
    })) ?? [];

  return (
    <section className="text-foreground py-20 sm:py-28" id="stack">
      <div className="container max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center">
          <span className="text-sm font-semibold text-primary uppercase tracking-wider">
            {t("eyebrow")}
          </span>
          <h2 className="mt-2 text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight text-landingpage">
            {t("title")}
          </h2>
          <p className="mt-6 text-lg max-w-3xl mx-auto text-muted-foreground">
            {t("subtitle")}
          </p>
        </div>

        {/* Technologies Grid */}
        <div className="mt-12 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {technologies.map((tech) => {
            const IconComponent = tech.icon;
            return (
              <div
                key={tech.name}
                className="p-5 bg-accent transition-all hover:bg-landingpage_hover rounded"
              >
                <div className="flex items-center gap-3">
                  <IconComponent
                    size={22}
                    className={tech.iconColor || "text-landingpage"}
                  />
                  <h3 className="font-semibold text-base text-foreground">
                    {tech.name}
                  </h3>
                  <CategoryBadge text={tech.category} />
                </div>
                <p className="mt-3 text-sm text-muted-foreground">
                  {tech.description}
                </p>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
