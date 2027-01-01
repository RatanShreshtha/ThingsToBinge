// https://nuxt.com/docs/api/configuration/nuxt-config
export default defineNuxtConfig({
  modules: ['nuxt-gtag', '@nuxt/image', '@vite-pwa/nuxt', '@vueuse/nuxt'],
  app: {
    head: {
      title: 'ThingsToBinge',
      meta: [
        { name: 'viewport', content: 'width=device-width, initial-scale=1' },
        {
          name: 'description',
          content: 'ThingsToBinge portal suggests movie and tv content to binge on from many genres at random.'
        }
      ]
    }
  },
  css: ['assets/main.scss', '@fortawesome/fontawesome-free/css/all.css'],
  // Inlining would repeat all of Bulma and Font Awesome in every page; a linked file is cached once.
  features: { inlineStyles: false },
  routeRules: {
    '/': { prerender: true },
    '/genres/**': { ssr: true },
    '/share/**': { ssr: true },
    '/suggestion/**': { ssr: false },
    '/about': { prerender: true }
  },
  image: { provider: 'netlify' },
  pwa: {
    registerType: 'autoUpdate',
    manifest: {
      name: 'ThingsToBinge',
      short_name: 'ThingsToBinge',
      theme_color: '#ffffff',
      description: 'ThingsToBinge portal suggests movie and tv content to binge on from many genres at random.',
      icons: [
        {
          src: 'images/icons/android-launchericon-48-48.png',
          sizes: '48x48',
          type: 'image/png'
        },
        {
          src: 'images/icons/android-launchericon-72-72.png',
          sizes: '72x72',
          type: 'image/png'
        },
        {
          src: 'images/icons/android-launchericon-96-96.png',
          sizes: '96x96',
          type: 'image/png'
        },
        {
          src: 'images/icons/android-launchericon-144-144.png',
          sizes: '144x144',
          type: 'image/png'
        },
        {
          src: 'images/icons/android-launchericon-192-192.png',
          sizes: '192x192',
          type: 'image/png'
        },
        {
          src: 'images/icons/android-launchericon-512-512.png',
          sizes: '512x512',
          type: 'image/png'
        }
      ]
    },
    workbox: {
      // Pages need the server, and '/' is not precached, so there is nothing to fall back to.
      navigateFallback: null,
      // Keep scripts and styles for repeat visits; newer versions of the module save none by default.
      globPatterns: ['**/*.{js,css}']
    },
    devOptions: {
      enabled: true,
      type: 'module'
    }
  },
  runtimeConfig: {
    tmdbApiKey: process.env.TMDB_API_KEY,
    tmdbApiBaseUrl: process.env.TMDB_API_BASE_URL
  }
});
