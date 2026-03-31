export class Tag {
  id: number
  name: string
  posts: any[]

  constructor(data: Partial<Record<string, any>> = {}) {
    this.id = data.id ?? 0
    this.name = data.name ?? ''
    this.posts = data.posts ?? []
  }

  toJSON(): string {
    return this.name
  }

  toString(): string {
    return this.name
  }
}
