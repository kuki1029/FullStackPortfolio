import type { APIContext } from 'astro'
import { getPosts } from '../lib/blog'
import { author } from '../lib/site'

export async function GET({ site }: APIContext) {
  const posts = await getPosts(false)
  return new Response([
    `# ${author.name}`,
    '',
    `> ${author.description}`,
    '',
    '## Portfolio',
    `- [About and experience](${site}#about): Background, experience, and projects.`,
    `- [Blog](${new URL('/blog/', site)}): Engineering, AI, and physics.`,
    `- [RSS](${new URL('/rss.xml', site)}): Published articles.`,
    `- [GitHub](${author.links[0]}): Source code and projects.`,
    '',
    '## Articles',
    ...posts.map((post) => `- [${post.data.title}](${new URL(`/blog/${post.id}/`, site)}): ${post.data.description}`),
    ''
  ].join('\n'), { headers: { 'Content-Type': 'text/plain; charset=utf-8' } })
}
