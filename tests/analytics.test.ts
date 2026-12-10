import { Window } from 'happy-dom'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { initAnalytics } from '../src/scripts/analytics'

let browser: Window
const measurementId = 'G-TEST123456'

function start(host = 'imkunal.ca', choice?: string) {
  browser = new Window({ url: `https://${host}/blog/example/?utm_source=linkedin`, settings: { disableJavaScriptFileLoading: true } })
  for (const [name, value] of Object.entries({ window: browser, document: browser.document, localStorage: browser.localStorage, location: browser.location, Element: browser.Element, innerHeight: 800 })) vi.stubGlobal(name, value)
  Object.defineProperty(browser.document, 'readyState', { value: 'complete', configurable: true })
  Object.defineProperty(browser.document, 'visibilityState', { value: 'visible', configurable: true })
  Object.assign(browser, { requestIdleCallback: (callback: () => void) => setTimeout(callback, 50) })
  browser.document.body.innerHTML = `<main><article data-article-slug="example"><div class="article-body">Article</div><a href="mailto:private@example.com">Contact</a></article></main>
    <div data-analytics-id="${measurementId}"><section class="analytics-banner" hidden><button data-analytics-choice="granted">Allow</button><button data-analytics-choice="denied">Decline</button></section><button data-analytics-settings hidden>Preferences</button><span data-analytics-status></span></div>`
  vi.spyOn(browser.document.querySelector('.article-body')!, 'getBoundingClientRect').mockReturnValue({ top: 0, height: 1000 } as DOMRect)
  if (choice) browser.localStorage.setItem('analytics-consent', choice)
  initAnalytics(browser.document.querySelector('[data-analytics-id]')! as unknown as HTMLElement)
}

function choose(choice: 'granted' | 'denied') {
  browser.document.querySelector<HTMLButtonElement>(`[data-analytics-choice="${choice}"]`)!.click()
}

function events(name: string) {
  return (Reflect.get(browser, 'dataLayer') as ArrayLike<unknown>[]).filter((entry) => entry[0] === 'event' && entry[1] === name)
}

beforeEach(() => { vi.useFakeTimers() })
afterEach(async () => {
  vi.clearAllTimers()
  vi.useRealTimers()
  vi.unstubAllGlobals()
  vi.restoreAllMocks()
  await browser?.happyDOM.close()
})

describe('optional analytics', () => {
  it('makes no Google tag request before consent or after declining', () => {
    start()
    vi.advanceTimersByTime(60_000)
    expect(browser.document.querySelector('script')).toBeNull()
    choose('denied')
    vi.advanceTimersByTime(60_000)
    expect(browser.document.querySelector('script')).toBeNull()
    expect(browser.localStorage.getItem('analytics-consent')).toBe('denied')
    expect(events('article_read')).toHaveLength(0)
  })

  it('loads one asynchronous tag during idle after consent and keeps standard attribution', () => {
    start('imkunal.ca', 'granted')
    expect(browser.document.querySelector('script')).toBeNull()
    vi.advanceTimersByTime(50)
    const script = browser.document.querySelector('script')!
    expect(script.async).toBe(true)
    expect(script.src).toBe(`https://www.googletagmanager.com/gtag/js?id=${measurementId}`)
    const config = (Reflect.get(browser, 'dataLayer') as ArrayLike<unknown>[]).find((entry) => entry[0] === 'config')!
    expect(config[2]).toMatchObject({ allow_google_signals: false, allow_ad_personalization_signals: false, content_group: 'Articles' })
    expect(config[2]).not.toHaveProperty('page_location')
    expect(config[2]).not.toHaveProperty('page_referrer')
    choose('granted')
    vi.advanceTimersByTime(50)
    expect(browser.document.querySelectorAll('script')).toHaveLength(1)
  })

  it('requires 30 visible seconds and article progress, then counts the engaged read once', () => {
    start('imkunal.ca', 'granted')
    vi.advanceTimersByTime(29_000)
    expect(events('article_read')).toHaveLength(0)
    Object.defineProperty(browser.document, 'visibilityState', { value: 'hidden', configurable: true })
    browser.document.dispatchEvent(new browser.Event('visibilitychange'))
    vi.advanceTimersByTime(60_000)
    expect(events('article_read')).toHaveLength(0)
    Object.defineProperty(browser.document, 'visibilityState', { value: 'visible', configurable: true })
    browser.document.dispatchEvent(new browser.Event('visibilitychange'))
    vi.advanceTimersByTime(1000)
    expect(events('article_read')).toHaveLength(1)
    expect(events('article_read')[0][2]).toMatchObject({ article_slug: 'example', visible_seconds: 30, percent_scrolled: 75 })
    vi.advanceTimersByTime(60_000)
    expect(events('article_read')).toHaveLength(1)
  })

  it('does not call an unread article engaged just because the tab remains open', () => {
    start('imkunal.ca', 'granted')
    vi.mocked(browser.document.querySelector('.article-body')!.getBoundingClientRect).mockReturnValue({ top: 0, height: 2000 } as DOMRect)
    vi.advanceTimersByTime(60_000)
    expect(events('article_read')).toHaveLength(0)
  })

  it('tracks contact intent without sending the email address', () => {
    start()
    const link = browser.document.querySelector('a')!
    link.addEventListener('click', (event) => event.preventDefault())
    link.click()
    expect(events('contact_click')).toHaveLength(0)
    choose('granted')
    link.click()
    expect(events('contact_click')).toHaveLength(1)
    expect(events('contact_click')[0][2]).toEqual({ article_slug: 'example', contact_method: 'email' })
    expect(JSON.stringify(Reflect.get(browser, 'dataLayer'))).not.toContain('private@example.com')
  })

  it('withdraws consent, clears analytics cookies, and stops further events', () => {
    start('imkunal.ca', 'granted')
    browser.document.cookie = '_ga=visitor;path=/;domain=imkunal.ca'
    browser.document.cookie = '_ga_TEST=session;path=/'
    choose('denied')
    vi.advanceTimersByTime(60_000)
    expect(browser.document.querySelector('script')).toBeNull()
    expect(browser.document.cookie).not.toContain('_ga')
    expect(Reflect.get(browser, `ga-disable-${measurementId}`)).toBe(true)
    expect(events('article_read')).toHaveLength(0)
  })

  it('never loads the Google tag on local preview hosts', () => {
    start('127.0.0.1', 'granted')
    vi.advanceTimersByTime(60_000)
    expect(browser.document.querySelector('script')).toBeNull()
  })
})
