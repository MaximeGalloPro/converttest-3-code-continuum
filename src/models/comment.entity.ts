export class Comment {
  id: number
  content: string | null
  publishedAt: Date
  post: any
  author: any

  constructor(data: Partial<Record<string, any>> = {}) {
    this.id = data.id ?? 0
    this.content = data.content !== undefined ? data.content : null
    this.publishedAt = new Date()
    this.post = data.post ?? null
    this.author = data.author ?? null
  }

  isLegitComment(): boolean {
    if (!this.content) return true
    return !this.content.includes('@')
  }
}
