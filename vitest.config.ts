import { defineConfig, mergeConfig } from 'vitest/config'
import viteConfig from './vite.config.ts'

process.env.TZ = 'Europe/Kyiv'

export default mergeConfig(
  viteConfig,
  defineConfig({
    test: {
      environment: 'jsdom',
      setupFiles: ['./tests/setup.ts'],
      include: ['tests/{unit,integration,ui}/**/*.test.{ts,tsx}'],
      css: false,
      restoreMocks: true,
      coverage: {
        provider: 'v8',
        include: ['src/**/*.{ts,tsx}'],
        exclude: ['src/main.tsx', 'src/mocks/**', 'src/**/index.ts'],
        reporter: ['text', 'html'],
      },
    },
  }),
)
