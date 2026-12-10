import { execFileSync } from 'node:child_process'
import {
  existsSync,
  mkdtempSync,
  readFileSync,
  rmSync,
  writeFileSync
} from 'node:fs'
import { tmpdir } from 'node:os'
import { basename, join, resolve } from 'node:path'
import { Window } from 'happy-dom'
import axe from 'axe-core'
import { afterAll, beforeAll, describe, expect, it } from 'vitest'

const root = resolve('.')
const output = mkdtempSync(join(tmpdir(), 'portfolio-build-'))
const fixture = mkdtempSync(join(root, 'src/content/blog/verification-'))
const fixtureId = basename(fixture).toLowerCase()
const slug = `blog/${fixtureId}/published/`

function page(path: string) {
  const window = new Window()
  window.document.write(readFileSync(join(output, path), 'utf8'))
  return window.document
}

beforeAll(() => {
  const buildEnv: NodeJS.ProcessEnv = {
    ...process.env,
    NODE_ENV: 'production',
    PUBLIC_GA_MEASUREMENT_ID: 'G-TEST123456',
    ASTRO_TELEMETRY_DISABLED: '1'
  }
  // Vitest mirrors import.meta.env into process.env; do not leak its dev flags into the build.
  for (const key of ['DEV', 'PROD', 'MODE', 'SSR']) delete buildEnv[key]
  const post = `---
title: "Published article"
description: "A publishing verification fixture."
published: 2020-01-01
draft: true
---
## An accessible section

The article content is present before JavaScript runs.
`
  writeFileSync(
    join(fixture, 'published.md'),
    post.replace('draft: true', 'draft: false')
  )
  writeFileSync(join(fixture, 'draft.md'), post)
  writeFileSync(
    join(fixture, 'future.md'),
    post
      .replace('draft: true', 'draft: false')
      .replace('published: 2020-01-01', 'published: 2099-01-01')
  )
  execFileSync(
    process.execPath,
    ['node_modules/astro/bin/astro.mjs', 'build', '--outDir', output],
    {
      cwd: root,
      env: buildEnv,
      stdio: 'pipe'
    }
  )
}, 30000)

afterAll(() => {
  rmSync(fixture, { recursive: true, force: true })
  rmSync(output, { recursive: true, force: true })
})

describe('production publishing and discovery', () => {
  it('uses accessible HTML structure across every page type', () => {
    for (const path of [
      'index.html',
      'blog/index.html',
      'privacy/index.html',
      '404.html',
      `${slug}index.html`
    ]) {
      const document = page(path)
      expect(document.documentElement.lang, path).toBe('en')
      expect(document.querySelectorAll('h1'), path).toHaveLength(1)
      expect(document.querySelectorAll('main'), path).toHaveLength(1)
      expect(
        document.querySelector('main')?.getAttribute('tabindex'),
        path
      ).toBe('-1')
      expect(
        document.querySelector('.skip-link')?.getAttribute('href'),
        path
      ).toBe('#main')
      expect(document.querySelector('#main'), path).not.toBeNull()
      const ids = [...document.querySelectorAll('[id]')].map(
        (element) => element.id
      )
      expect(new Set(ids).size, path).toBe(ids.length)
      expect(
        document.querySelectorAll('a a, a button, button a, button button'),
        path
      ).toHaveLength(0)
      expect(
        document.querySelectorAll(
          'a[href=""], a[href="http://www.google.com"]'
        ),
        path
      ).toHaveLength(0)
      expect(document.querySelectorAll('img:not([alt])'), path).toHaveLength(0)
      let previous = 0
      for (const heading of document.querySelectorAll(
        'h1, h2, h3, h4, h5, h6'
      )) {
        const level = Number(heading.tagName[1])
        expect(level, `${path}: ${heading.textContent}`).toBeLessThanOrEqual(
          previous + 1
        )
        previous = level
      }
      expect(
        document
          .querySelector('meta[name="description"]')
          ?.getAttribute('content')
          ?.trim().length,
        path
      ).toBeGreaterThan(0)
      expect(
        document
          .querySelector('meta[property="og:url"]')
          ?.getAttribute('content'),
        path
      ).toBe(
        document.querySelector('link[rel="canonical"]')?.getAttribute('href')
      )
    }
  })

  it('passes automated axe checks that do not require browser layout', async () => {
    for (const path of [
      'index.html',
      'blog/index.html',
      'privacy/index.html',
      '404.html',
      `${slug}index.html`
    ]) {
      const window = new Window({ url: 'https://imkunal.ca/' })
      try {
        window.document.write(readFileSync(join(output, path), 'utf8'))
        window.eval(axe.source)
        const result = await (window as unknown as { axe: typeof axe }).axe.run(
          window.document as unknown as Document,
          {
            runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21aa'] },
            rules: { 'color-contrast': { enabled: false } }
          }
        )
        expect(
          result.violations.map((violation) => ({
            id: violation.id,
            targets: violation.nodes.map((node) => node.target)
          })),
          path
        ).toEqual([])
      } finally {
        await window.happyDOM.close()
      }
    }
  }, 15000)

  it('ships the portfolio and article text in the HTML before JavaScript runs', () => {
    const home = page('index.html')
    expect(home.querySelector('#experience')?.textContent).toContain(
      'Member of Technical Staff'
    )
    expect(home.querySelector('#project')?.textContent).toContain('Tom')
    const article = page(`${slug}index.html`)
    expect(article.querySelector('h1')?.textContent).toContain(
      'Published article'
    )
    expect(article.querySelector('.article-body')?.textContent).toContain(
      'The article content is present before JavaScript runs.'
    )
  })

  it('keeps reading pages free of hydration and excludes the retired freelance site', () => {
    for (const path of ['blog/index.html', `${slug}index.html`]) {
      expect(page(path).querySelectorAll('astro-island')).toHaveLength(0)
    }
    expect(existsSync(join(output, 'hireme/index.html'))).toBe(false)
    expect(readFileSync(join(output, 'sitemap-0.xml'), 'utf8')).not.toContain('/hireme')
  })

  it('gives published articles their own canonical, social metadata, and author identity', () => {
    const article = page(`${slug}index.html`)
    const canonical = `https://imkunal.ca/${slug}`
    expect(
      article.querySelector('link[rel="canonical"]')?.getAttribute('href')
    ).toBe(canonical)
    expect(
      article.querySelector('meta[property="og:type"]')?.getAttribute('content')
    ).toBe('article')
    expect(
      article.querySelector('meta[name="robots"]')?.getAttribute('content')
    ).not.toContain('noindex')
    const { '@graph': graph } = JSON.parse(
      article.querySelector('script[type="application/ld+json"]')!.textContent!
    )
    const post = graph.find(
      (entry: Record<string, unknown>) => entry['@type'] === 'BlogPosting'
    )
    const person = graph.find(
      (entry: Record<string, unknown>) => entry['@type'] === 'Person'
    )
    expect(post.mainEntityOfPage).toBe(canonical)
    expect(post.author['@id']).toBe(person['@id'])
    expect(post.author.name).toBe(person.name)
    expect(person.name).toBe('Kunal Varkekar')
    expect(post.headline).toBe(article.querySelector('h1')?.textContent)
    expect(post.datePublished).toBe('2020-01-01T00:00:00.000Z')
  })

  it('excludes drafts and future posts from pages and every discovery surface', () => {
    expect(existsSync(join(output, `blog/${fixtureId}/draft/index.html`))).toBe(
      false
    )
    expect(
      existsSync(join(output, `blog/${fixtureId}/future/index.html`))
    ).toBe(false)
    const surfaces = ['blog/index.html', 'rss.xml', 'sitemap-0.xml', 'llms.txt']
    for (const path of surfaces) {
      const content = readFileSync(join(output, path), 'utf8')
      expect(content).toContain(slug)
      expect(content).not.toContain(`${fixtureId}/draft/`)
      expect(content).not.toContain(`${fixtureId}/future/`)
    }
  })

  it('keeps missing pages out of search and the sitemap', () => {
    expect(
      page('404.html')
        .querySelector('meta[name="robots"]')
        ?.getAttribute('content')
    ).toContain('noindex')
    expect(readFileSync(join(output, 'sitemap-0.xml'), 'utf8')).not.toContain(
      '404'
    )
  })

  it('ships usable social previews and allows search crawlers', () => {
    const document = page(`${slug}index.html`)
    const imageUrl = new URL(
      document
        .querySelector('meta[property="og:image"]')!
        .getAttribute('content')!
    )
    expect(imageUrl.origin).toBe('https://imkunal.ca')
    const image = readFileSync(join(output, imageUrl.pathname))
    expect(image.subarray(1, 4).toString()).toBe('PNG')
    expect(image.readUInt32BE(16)).toBe(
      Number(
        document
          .querySelector('meta[property="og:image:width"]')!
          .getAttribute('content')
      )
    )
    expect(image.readUInt32BE(20)).toBe(
      Number(
        document
          .querySelector('meta[property="og:image:height"]')!
          .getAttribute('content')
      )
    )
    expect(
      document
        .querySelector('meta[name="twitter:image:alt"]')
        ?.getAttribute('content')
    ).toBeTruthy()
    const robots = readFileSync(join(output, 'robots.txt'), 'utf8')
    expect(robots).toContain('User-agent: OAI-SearchBot\nAllow: /')
    expect(robots).toContain('Sitemap: https://imkunal.ca/sitemap-index.xml')
    expect(
      document.querySelectorAll('script[src*="AccessibilityAudit"]')
    ).toHaveLength(0)
  })
})
