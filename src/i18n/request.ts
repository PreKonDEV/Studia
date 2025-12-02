import { getRequestConfig } from "next-intl/server";

const locales = ["fr", "en", "es"] as const;
const defaultLocale = "fr";
const timeZone = "UTC";

export default getRequestConfig(async ({ locale }) => {
  const resolvedLocale = locales.includes(locale as (typeof locales)[number])
    ? locale
    : defaultLocale;

  return {
    locale: resolvedLocale,
    timeZone,
    messages: (await import(`../messages/${resolvedLocale}.json`)).default,
  };
});
