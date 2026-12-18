import { defineConfig, Plugin } from 'vite'
import react from '@vitejs/plugin-react'

const EXTERNAL_DEPS = [
  'react',
  'react-dom',
  'react-dom/client',
  'react/jsx-runtime',
  'gsap',
  'gsap/ScrollTrigger',
  'lenis',
  'lucide-react',
]

function injectImportMapPlugin(): Plugin {
  const importMap = {
    imports: {
      react: 'https://esm.sh/react@19.0.0',
      'react/jsx-runtime': 'https://esm.sh/react@19.0.0/jsx-runtime?external=react',
      'react-dom': 'https://esm.sh/react-dom@19.0.0?external=react',
      'react-dom/client': 'https://esm.sh/react-dom@19.0.0/client?external=react',
      gsap: 'https://esm.sh/gsap@3.12.7',
      'gsap/ScrollTrigger': 'https://esm.sh/gsap@3.12.7/ScrollTrigger?external=gsap',
      lenis: 'https://esm.sh/lenis@1.2.3',
      'lucide-react': 'https://esm.sh/lucide-react@0.475.0?external=react',
    },
  }

  return {
    name: 'inject-cdn-importmap',
    apply: 'build',
    transformIndexHtml(html) {
      return {
        html,
        tags: [
          {
            tag: 'script',
            attrs: { type: 'importmap' },
            children: JSON.stringify(importMap),
            injectTo: 'head-prepend',
          },
        ],
      }
    },
  }
}

const useWixExternals = process.env.WIX_BUILD === '1'

export default defineConfig({
  plugins: useWixExternals ? [react(), injectImportMapPlugin()] : [react()],
  build: useWixExternals
    ? {
        rollupOptions: {
          external: EXTERNAL_DEPS,
        },
      }
    : undefined,
  server: {
    proxy: {
      '/api': 'http://127.0.0.1:4174',
      '/uploads': 'http://127.0.0.1:4174',
    },
  },
})
