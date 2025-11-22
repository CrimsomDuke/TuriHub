import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'
import path from 'path'
import { fileURLToPath } from 'url'

const __dirname = path.dirname(fileURLToPath(import.meta.url))

// https://vite.dev/config/
export default defineConfig(({ mode }) => {
    const env = loadEnv(mode, process.cwd(), '')

    console.log("Available env vars: ", Object.keys(env));
        return {
            plugins: [
                    react()
                ],
            resolve: {
                alias: {
                '@': path.resolve(__dirname, 'src')
                }
            },
            server: {
                port: 3000
            },
            define: {
                'import.meta.env.VITE_API_BASE_URL': JSON.stringify(env.VITE_API_BASE_URL),
                'import.meta.env.VITE_STRIPE_PUBLIC_KEY': JSON.stringify(env.VITE_STRIPE_PUBLIC_KEY),
                'import.meta.env.VITE_GOOGLE_MAPS_API_KEY': JSON.stringify(env.VITE_GOOGLE_MAPS_API_KEY),
                'import.meta.env.VITE_NODE_ENV': JSON.stringify(env.VITE_NODE_ENV),
            },
            build: {
                outDir: 'dist',
                sourcemap: false
            }
        }
    }
)
