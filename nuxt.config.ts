import tailwindcss from "@tailwindcss/vite";

export default defineNuxtConfig({
  compatibilityDate: "2026-12-01",
  devtools: { enabled: false },
  modules: ["motion-v/nuxt", "@nuxtjs/color-mode", "@nuxt/image", "@nuxt/fonts"],
  css: ["~/assets/css/main.css"],
  app: {
    head: {
      link: [{ rel: "icon", type: "image/svg+xml", href: "/icon.svg" }],
    },
  },
  vite: { plugins: [tailwindcss()] },
  colorMode: { classSuffix: "", preference: "dark", fallback: "dark" },
  fonts: {
    families: [
      { name: "Instrument Sans", provider: "google", weights: [400, 500, 600, 700] },
      { name: "Geist", provider: "google", weights: [400, 500] },
    ],
  },
  runtimeConfig: {
    resendApiKey: process.env.RESEND_API_KEY ?? "",
    resendFrom: process.env.RESEND_FROM ?? "",
  },
  routeRules: {
    "/fr/developpeur-vue-js-freelance-paris": {
      redirect: { to: "/fr/services/creation-site-web", statusCode: 301 },
    },
    "/fr/developpeur-react-freelance-paris": {
      redirect: { to: "/fr/services/creation-site-web", statusCode: 301 },
    },
    "/en/freelance-vue-js-developer-paris": {
      redirect: { to: "/en/services/website-development", statusCode: 301 },
    },
    "/en/freelance-react-developer-paris": {
      redirect: { to: "/en/services/website-development", statusCode: 301 },
    },
  },
});
