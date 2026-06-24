import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  // 상대 경로 — GitHub Pages 프로젝트 사이트(/<repo>/) 어디에 올려도 자산이 로드됨
  base: './',
  plugins: [react()],
  server: { port: 5173, open: true },
})
