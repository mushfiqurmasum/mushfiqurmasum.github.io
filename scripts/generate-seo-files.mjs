#!/usr/bin/env node
/**
 * Writes public/robots.txt (always) and public/sitemap.xml (only when the
 * public site URL is known).
 *
 * Set the canonical URL in the environment before building:
 *   SITE_URL=https://mushfiqurmasum.com npm run build
 * On Vercel, VERCEL_PROJECT_PRODUCTION_URL is used automatically.
 *
 * Without a URL the sitemap is skipped rather than published with a guess.
 */
import { existsSync, writeFileSync, rmSync } from 'node:fs'
import { resolve } from 'node:path'

const root = resolve(import.meta.dirname, '..')
const raw = process.env.SITE_URL || (process.env.VERCEL_PROJECT_PRODUCTION_URL ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}` : '')
const siteUrl = raw.replace(/\/+$/, '')
const sitemapPath = resolve(root, 'public/sitemap.xml')

const robots = [
  'User-agent: *',
  'Allow: /',
  ...(siteUrl ? ['', `Sitemap: ${siteUrl}/sitemap.xml`] : []),
  '',
].join('\n')
writeFileSync(resolve(root, 'public/robots.txt'), robots)

if (siteUrl) {
  const today = new Date().toISOString().slice(0, 10)
  writeFileSync(
    sitemapPath,
    `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
  <url>
    <loc>${siteUrl}/</loc>
    <lastmod>${today}</lastmod>
    <changefreq>monthly</changefreq>
    <priority>1.0</priority>
  </url>
</urlset>
`,
  )
  console.log(`[seo] sitemap written for ${siteUrl}`)
} else {
  if (existsSync(sitemapPath)) rmSync(sitemapPath)
  console.log('[seo] SITE_URL not set — sitemap skipped')
}
