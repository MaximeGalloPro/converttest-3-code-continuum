import { Controller, Get, Post, Param, Body, Req, Res } from '@nestjs/common'
import { Request, Response } from 'express'
import { getAuthRole } from '../common/auth.js'
import { PrismaService } from '../common/prisma.service.js'
import { slugify } from '../common/slugger.js'
import { validatePostInput } from '../common/validate.js'

/**
 * Admin\\BlogController — manages blog posts from the admin area.
 * All routes require ROLE_ADMIN (enforced by guardAdmin).
 */
@Controller('admin/post')
export class AdminController {
  constructor(private readonly prisma: PrismaService) {}

  /**
   * Helper: enforce authentication and admin role.
   * Sends 401 / 403 and returns false when access is denied.
   */
  private guardAdmin(req: Request, res: Response): boolean {
    const role = getAuthRole(req)
    if (role === null) {
      res.status(401).json({ message: 'Unauthorized' })
      return false
    }
    if (role !== 'admin') {
      res.status(403).json({ message: 'Forbidden' })
      return false
    }
    return true
  }

  // ─── GET /admin/post/ ────────────────────────────────────────────────────────

  @Get('/')
  async listPosts(@Req() req: Request, @Res() res: Response) {
    if (!this.guardAdmin(req, res)) return

    const posts = await this.prisma.post.findMany({
      orderBy: { publishedAt: 'desc' },
      include: { author: true, tags: true },
    })

    return res.status(200).json({ posts })
  }

  // ─── GET /admin/post/new ──────────────────────────────────────────────────────

  @Get('new')
  newPostForm(@Req() req: Request, @Res() res: Response) {
    if (!this.guardAdmin(req, res)) return
    return res.status(200).json({ form: {} })
  }

  // ─── POST /admin/post/new ─────────────────────────────────────────────────────

  @Post('new')
  async createPost(@Req() req: Request, @Res() res: Response, @Body() body: any) {
    if (!this.guardAdmin(req, res)) return

    const errors = validatePostInput(body)
    if (Object.keys(errors).length > 0) {
      return res.status(422).json({ errors })
    }

    const { title, summary, content, tags = [] } = body
    const slug = slugify(title)

    // Resolve the admin user from DB to set as author
    const author = await this.prisma.user.findFirst({
      where: { roles: { array_contains: 'ROLE_ADMIN' } },
    })

    if (!author) {
      return res.status(500).json({ message: 'No admin user found in database' })
    }

    // Upsert tags and get their ids
    const tagRecords = await Promise.all(
      (tags as string[]).map((name: string) =>
        this.prisma.tag.upsert({
          where: { name },
          update: {},
          create: { name },
        }),
      ),
    )

    const post = await this.prisma.post.create({
      data: {
        title,
        slug,
        summary,
        content,
        publishedAt: new Date(),
        authorId: author.id,
        tags: { connect: tagRecords.map((t) => ({ id: t.id })) },
      },
      include: { author: true, tags: true },
    })

    return res.status(201).json(post)
  }

  // ─── GET /admin/post/:id/edit ─────────────────────────────────────────────────

  @Get(':id/edit')
  async editPostForm(
    @Req() req: Request,
    @Res() res: Response,
    @Param('id') id: string,
  ) {
    if (!this.guardAdmin(req, res)) return

    const postId = parseInt(id, 10)
    const post = await this.prisma.post.findUnique({
      where: { id: postId },
      include: { author: true, tags: true },
    })

    if (!post) {
      return res.status(404).json({ message: 'Post not found' })
    }

    return res.status(200).json({ post, form: {} })
  }

  // ─── POST /admin/post/:id/edit ────────────────────────────────────────────────

  @Post(':id/edit')
  async updatePost(
    @Req() req: Request,
    @Res() res: Response,
    @Param('id') id: string,
    @Body() body: any,
  ) {
    if (!this.guardAdmin(req, res)) return

    const postId = parseInt(id, 10)
    const existing = await this.prisma.post.findUnique({ where: { id: postId } })
    if (!existing) {
      return res.status(404).json({ message: 'Post not found' })
    }

    const errors = validatePostInput(body)
    if (Object.keys(errors).length > 0) {
      return res.status(422).json({ errors })
    }

    const { title, summary, content, tags = [] } = body
    const slug = slugify(title)

    // Upsert tags and get their ids
    const tagRecords = await Promise.all(
      (tags as string[]).map((name: string) =>
        this.prisma.tag.upsert({
          where: { name },
          update: {},
          create: { name },
        }),
      ),
    )

    const post = await this.prisma.post.update({
      where: { id: postId },
      data: {
        title,
        slug,
        summary,
        content,
        tags: { set: tagRecords.map((t) => ({ id: t.id })) },
      },
      include: { author: true, tags: true },
    })

    return res.status(200).json(post)
  }

  // ─── POST /admin/post/:id/delete ──────────────────────────────────────────────

  @Post(':id/delete')
  async deletePost(@Req() req: Request, @Res() res: Response, @Param('id') id: string) {
    if (!this.guardAdmin(req, res)) return

    const postId = parseInt(id, 10)
    const existing = await this.prisma.post.findUnique({ where: { id: postId } })
    if (!existing) {
      return res.status(404).json({ message: 'Post not found' })
    }

    await this.prisma.post.delete({ where: { id: postId } })
    return res.status(204).send()
  }

  // ─── GET /admin/post/:id ──────────────────────────────────────────────────────

  @Get(':id')
  async getPost(@Req() req: Request, @Res() res: Response, @Param('id') id: string) {
    if (!this.guardAdmin(req, res)) return

    const postId = parseInt(id, 10)
    const post = await this.prisma.post.findUnique({
      where: { id: postId },
      include: { author: true, tags: true },
    })

    if (!post) {
      return res.status(404).json({ message: 'Post not found' })
    }

    return res.status(200).json(post)
  }
}
