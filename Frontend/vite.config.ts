import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import path from 'path'
import { fileURLToPath } from 'url'

import EnvironmentPlugin from 'vite-plugin-environment';

const __dirname = path.dirname(fileURLToPath(import.meta.url))

// https://vite.dev/config/
export default defineConfig({
  plugins: [
        react(),
        EnvironmentPlugin(['VITE_API_BASE_URL', 'VITE_GOOGLE_MAPS_API_KEY', 'VITE_STRIPE_PUBLIC_KEY',
            'NODE_ENV', 'TS_NODE_TRANSPILE_ONLY'
        ])
    ],
  resolve: {
    alias: {
      '@': path.resolve(__dirname, 'src')
    }
  },
  server: {
    port: 5173, // <-- Añadir: forzar Vite a usar el puerto 5173 (coincide con allowedOrigins)
  },
  esbuild: {
    drop: process.env.NODE_ENV === 'production' ? ['console', 'debugger'] : []
  }
})
