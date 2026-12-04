import rss from '@astrojs/rss'
import type { APIContext } from 'astro'
import { getPosts } from '../lib/blog'

export async function GET({ site }: APIContext) {
  return rss({
    title: 'Kunal Varkekar — Engineering, AI & Physics',
    description:
      'Notes on software, agent infrastructure, and physics by Kunal Varkekar.',
    site: site!,
    items: (await getPosts(false)).map((post) => ({
      title: post.data.title,
      description: post.data.description,
      pubDate: post.data.published,
      link: `/blog/${post.id}/`
    }))
  })
}
