import { defineConfig } from 'astro/config'
import { site, base } from './src/utils/paths.mjs'

export default defineConfig({
  site, base,
  output: 'static',
  trailingSlash: 'always',
  publicDir: './.generated/public',
  build: { format: 'directory' }
})
