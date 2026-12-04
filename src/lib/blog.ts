import { getCollection } from 'astro:content'

export async function getPosts(includeDrafts = import.meta.env.DEV) {
  return (
    await getCollection(
      'blog',
      ({ data }) =>
        includeDrafts || (!data.draft && data.published <= new Date())
    )
  ).sort((a, b) => b.data.published.getTime() - a.data.published.getTime())
}

export const postDate = new Intl.DateTimeFormat('en', {
  month: 'short',
  day: 'numeric',
  year: 'numeric',
  timeZone: 'UTC'
})
