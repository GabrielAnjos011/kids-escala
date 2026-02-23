import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  // IMPORTANTE: troque 'kids-escala' pelo nome exato do seu repositório no GitHub
  base: '/kids-escala/',
})
