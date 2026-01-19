import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vite.dev/config/
export default defineConfig({
  plugins: [
    react({
      babel: {
        plugins: [['babel-plugin-react-compiler']],
      },
    }),
  ],
  server: {
    host: '0.0.0.0',
    port: 5173,
    // This part allows the ngrok tunnel to talk to Vite
    allowedHosts: ['postdepressive-deena-separative.ngrok-free.dev'], 
    cors: true,
    hmr: {
      clientPort: 443 // Forces hot module replacement to work over HTTPS
    }
  }
})
