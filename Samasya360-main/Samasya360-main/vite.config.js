import os from 'node:os'
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
export default defineConfig(({ command }) => {
  const ip = Object.values(os.networkInterfaces()).flat().find(n => n.family === 'IPv4' && !n.internal)?.address
  return { plugins: [react()], define: { __LAN_URL__: JSON.stringify(command === 'serve' && ip ? `http://${ip}:5173` : '') } }
})
