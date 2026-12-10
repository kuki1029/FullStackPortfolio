declare global {
  interface Window {
    dataLayer: unknown[]
    gtag: (...args: unknown[]) => void
  }
}

export function initAnalytics(root: HTMLElement) {
  const id = root.dataset.analyticsId
  if (!id || !/^G-[A-Z0-9]+$/.test(id)) return
  const banner = root.querySelector<HTMLElement>('.analytics-banner')!
  const settings = root.querySelector<HTMLButtonElement>('[data-analytics-settings]')!
  const status = root.querySelector<HTMLElement>('[data-analytics-status]')!
  const article = document.querySelector<HTMLElement>('[data-article-slug]')
  const body = article?.querySelector<HTMLElement>('.article-body')
  const publicHost = ['imkunal.ca', 'www.imkunal.ca'].includes(location.hostname)
  let allowed = false
  let configured = false
  let tagRequested = false
  let openedFromSettings = false
  let readSent = false
  let visibleTime = 0
  let lastTick = Date.now()
  let readTimer: ReturnType<typeof setInterval> | undefined

  window.dataLayer = window.dataLayer || []
  window.gtag = function() { window.dataLayer.push(arguments) }
  window.gtag('consent', 'default', {
    analytics_storage: 'denied', ad_storage: 'denied',
    ad_user_data: 'denied', ad_personalization: 'denied'
  })

  const loadTag = () => {
    if (!allowed || tagRequested || !publicHost) return
    tagRequested = true
    const script = document.createElement('script')
    script.async = true
    script.src = `https://www.googletagmanager.com/gtag/js?id=${id}`
    document.head.append(script)
  }

  const send = (name: string, parameters: Record<string, string | number> = {}) => {
    if (!allowed) return
    window.gtag('event', name, {
      ...(article && { article_slug: article.dataset.articleSlug }),
      ...parameters
    })
  }

  const grant = () => {
    allowed = true
    Object.assign(window, { [`ga-disable-${id}`]: false })
    window.gtag('consent', 'update', { analytics_storage: 'granted' })
    if (!configured) {
      configured = true
      window.gtag('js', new Date())
      window.gtag('config', id, {
        allow_google_signals: false,
        allow_ad_personalization_signals: false,
        content_group: article ? 'Articles' : 'Portfolio'
      })
    }
    const schedule = () => {
      if ('requestIdleCallback' in window) window.requestIdleCallback(loadTag, { timeout: 2000 })
      else setTimeout(loadTag, 1000)
    }
    if (document.readyState === 'complete') schedule()
    else window.addEventListener('load', schedule, { once: true })
    if (body && !readSent && !readTimer) {
      visibleTime = 0
      lastTick = Date.now()
      readTimer = setInterval(() => {
        const now = Date.now()
        if (document.visibilityState === 'visible') visibleTime += now - lastTick
        lastTick = now
        const bounds = body.getBoundingClientRect()
        if (document.visibilityState === 'visible' && visibleTime >= 30_000 && bounds.height > 0 && (innerHeight - bounds.top) / bounds.height >= .75) {
          send('article_read', { visible_seconds: Math.floor(visibleTime / 1000), percent_scrolled: 75 })
          readSent = true
          clearInterval(readTimer)
          readTimer = undefined
        }
      }, 1000)
    }
  }

  const deny = () => {
    allowed = false
    Object.assign(window, { [`ga-disable-${id}`]: true })
    window.gtag('consent', 'update', { analytics_storage: 'denied' })
    clearInterval(readTimer)
    readTimer = undefined
    for (const cookie of document.cookie.split(';')) {
      const name = cookie.split('=')[0].trim()
      if (name === '_ga' || name.startsWith('_ga_')) {
        document.cookie = `${name}=;Max-Age=0;path=/`
        document.cookie = `${name}=;Max-Age=0;path=/;domain=imkunal.ca`
      }
    }
  }

  settings.hidden = false
  settings.addEventListener('click', () => {
    openedFromSettings = true
    banner.hidden = false
    banner.querySelector<HTMLButtonElement>('button')?.focus()
  })
  root.querySelectorAll<HTMLButtonElement>('[data-analytics-choice]').forEach((button) => {
    button.addEventListener('click', () => {
      const choice = button.dataset.analyticsChoice!
      try { localStorage.setItem('analytics-consent', choice) } catch { /* Keep this page's choice when storage is unavailable. */ }
      if (choice === 'granted') grant()
      else deny()
      banner.hidden = true
      status.textContent = choice === 'granted' ? 'Analytics enabled.' : 'Analytics disabled.'
      if (openedFromSettings) settings.focus({ preventScroll: true })
      openedFromSettings = false
    })
  })
  document.addEventListener('visibilitychange', () => { lastTick = Date.now() })
  document.addEventListener('click', (event) => {
    const link = event.target instanceof Element ? event.target.closest<HTMLAnchorElement>('a[href^="mailto:"]') : null
    if (link && allowed) {
      loadTag()
      send('contact_click', { contact_method: 'email' })
    }
  })
  let saved: string | null = null
  try { saved = localStorage.getItem('analytics-consent') } catch { /* Ask without persisting a choice. */ }
  if (saved === 'granted') grant()
  else if (saved !== 'denied') banner.hidden = false
}
