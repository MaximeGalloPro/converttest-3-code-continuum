import { Controller, Get, Post, Param, Body, Req, Res } from '@nestjs/common'
import { Request, Response } from 'express'
import { PrismaService } from '../common/prisma.service.js'
import { isAuthenticated, getAuthRole } from '../common/auth.js'
import { validateComment } from '../common/validate.js'

const NUM_ITEMS = 10

@Controller('blog')
export class BlogController {
  constructor(private readonly prisma: PrismaService) {}

  // ─── GET /blog/ ──────────────────────────────────────────────────────────────

  @Get('/')
  async indexAction(@Req() req: Request, @Res() res: Response) {
    return this.getPaginatedPosts(1, res)
  }

  // ─── GET /blog/rss.xml ────────────────────────────────────────────────────────

  @Get('rss.xml')
  async rssAction(@Res() res: Response) {
    const now = new Date()
    const posts = await this.prisma.post.findMany({
      where: { publishedAt: { lte: now } },
      orderBy: { publishedAt: 'desc' },
      take: NUM_ITEMS,
      include: { author: true },
    })

    const items = posts
      .map((post) => {
        const pubDate = new Date(post.publishedAt).toUTCString()
        return `    <item>
      <title>${escapeXml(post.title)}</title>
      <description>${escapeXml(post.summary)}</description>
      <pubDate>${pubDate}</pubDate>
      <link>/blog/${escapeXml(post.slug)}</link>
    </item>`
      })
      .join('\n')

    const xml = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0">
  <channel>
    <title>Blog RSS Feed</title>
    <link>/blog/</link>
    <description>Latest blog posts</description>
${items}
  </channel>
</rss>`

    res.setHeader('Content-Type', 'application/rss+xml; charset=utf-8')
    return res.status(200).send(xml)
  }

  // ─── GET /blog/page/:page ─────────────────────────────────────────────────────

  @Get('page/:page')
  async paginatedIndexAction(@Param('page') page: string, @Res() res: Response) {
    // Validate numeric
    const pageNum = parseInt(page, 10)
    if (isNaN(pageNum) || page.trim() !== String(pageNum)) {
      return res.status(400).json({ message: 'Invalid page parameter' })
    }

    if (pageNum <= 0) {
      return res.status(404).json({ message: 'Page not found' })
    }

    return this.getPaginatedPosts(pageNum, res)
  }

  // ─── POST /blog/comment/:postSlug/new ─────────────────────────────────────────

  @Post('comment/:postSlug/new')
  async commentNewAction(
    @Param('postSlug') postSlug: string,
    @Body() body: any,
    @Req() req: Request,
    @Res() res: Response,
  ) {
    // Auth check
    if (!isAuthenticated(req)) {
      return res.status(401).json({ message: 'Unauthorized' })
    }

    // Find post by slug
    const post = await this.prisma.post.findUnique({ where: { slug: postSlug } })
    if (!post) {
      return res.status(404).json({ message: 'Post not found' })
    }

    // Validate comment content
    const errors = validateComment(body)
    if (Object.keys(errors).length > 0) {
      return res.status(422).json({ errors })
    }

    // Resolve the authenticated user
    const role = getAuthRole(req)
    const user = await this.prisma.user.findFirst({
      where:
        role === 'admin'
          ? { roles: { array_contains: 'ROLE_ADMIN' } }
          : { roles: { equals: [] } },
    })

    if (!user) {
      return res.status(500).json({ message: 'User not found' })
    }

    // Create comment
    const comment = await this.prisma.comment.create({
      data: {
        content: body.content,
        publishedAt: new Date(),
        postId: post.id,
        authorId: user.id,
      },
      include: { author: true },
    })

    return res.status(201).json(comment)
  }

  // ─── Helper: paginate published posts ────────────────────────────────────────

  private async getPaginatedPosts(page: number, res: Response) {
    const now = new Date()

    const totalCount = await this.prisma.post.count({
      where: { publishedAt: { lte: now } },
    })

    const totalPages = Math.ceil(totalCount / NUM_ITEMS)

    // For page > 1, return 404 if beyond total pages (but allow page 1 even if 0 posts)
    if (page > 1 && page > totalPages) {
      return res.status(404).json({ message: 'Page not found' })
    }

    const posts = await this.prisma.post.findMany({
      where: { publishedAt: { lte: now } },
      orderBy: { publishedAt: 'desc' },
      skip: (page - 1) * NUM_ITEMS,
      take: NUM_ITEMS,
      include: { author: true, tags: true },
    })

    return res.status(200).json({
      posts,
      currentPage: page,
      totalPages: totalPages || 1,
    })
  }
}

// ─── XML escape helper ────────────────────────────────────────────────────────

function escapeXml(str: string): string {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;')
}
