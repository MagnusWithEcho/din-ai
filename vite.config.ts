import { defineConfig } from 'vitest/config'
import react from '@vitejs/plugin-react'
import type { PluginOption } from 'vite'
import { sites } from './build/sites-vite-plugin.ts'

export default defineConfig(async ({ mode }) => {
  const plugins: PluginOption[] = [react()]

  if (mode !== 'test') {
    const { cloudflare } = await import('@cloudflare/vite-plugin')

    plugins.push(
      sites(),
      cloudflare({
        viteEnvironment: { name: 'server' },
        config: {
          name: 'din-ai',
          main: './worker/index.js',
          compatibility_date: '2026-05-22',
          assets: {
            binding: 'ASSETS',
            not_found_handling: 'single-page-application',
          },
        },
      }),
    )
  }

  return {
    plugins,
    test: {
      environment: 'jsdom',
      setupFiles: './src/test/setup.ts',
      css: true,
    },
  }
})
