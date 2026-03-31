export class Post {
  id?: number
  title: string | null
  slug: string
  summary: string | null
  content: string | null
  publishedAt: Date | null
  author: any
  comments: any[]
  tags: any[]

  constructor(data: Partial<Record<string, any>> = {}) {
    this.id = data.id
    this.title = data.title !== undefined ? data.title : null
    this.slug = data.slug ?? ''
    this.summary = data.summary !== undefined ? data.summary : null
    this.content = data.content !== undefined ? data.content : null
    this.publishedAt = data.publishedAt !== undefined ? data.publishedAt : new Date()
    this.author = data.author ?? null
    this.comments = data.comments ?? []
    this.tags = data.tags ?? []
  }
}
