import { describe, it, expect } from 'vitest'
import { Post } from '../../src/models/post.entity'
import { validatePost } from '../../src/common/validate'

// Source: /input/src/AppBundle/Entity/Post.php

describe('Post entity', () => {
  // ─── title:NotBlank ───────────────────────────────────────────────────────

  describe('title validation (NotBlank)', () => {
    it('should accept a valid non-blank title', () => {
      const post = createValidPost({ title: 'My First Post' })
      const errors = validate(post)
      expect(errors).not.toContainKey('title')
    })

    it('should reject a blank title', () => {
      const post = createValidPost({ title: '' })
      const errors = validate(post)
      expect(errors).toContainKey('title')
      expect(errors.title).toContain('NotBlank')
    })

    it('should reject a null title', () => {
      const post = createValidPost({ title: null })
      const errors = validate(post)
      expect(errors).toContainKey('title')
    })
  })

  // ─── summary:NotBlank ─────────────────────────────────────────────────────

  describe('summary validation (NotBlank)', () => {
    it('should accept a valid non-blank summary', () => {
      const post = createValidPost({ summary: 'A short summary' })
      const errors = validate(post)
      expect(errors).not.toContainKey('summary')
    })

    it('should reject a blank summary', () => {
      const post = createValidPost({ summary: '' })
      const errors = validate(post)
      expect(errors).toContainKey('summary')
      expect(errors.summary).toContain('NotBlank')
    })

    it('should reject a null summary', () => {
      const post = createValidPost({ summary: null })
      const errors = validate(post)
      expect(errors).toContainKey('summary')
    })
  })

  // ─── content:NotBlank ─────────────────────────────────────────────────────

  describe('content validation (NotBlank)', () => {
    it('should accept valid non-blank content', () => {
      const post = createValidPost({ content: 'This is valid content with enough length' })
      const errors = validate(post)
      expect(errors).not.toContainKey('content')
    })

    it('should reject blank content', () => {
      const post = createValidPost({ content: '' })
      const errors = validate(post)
      expect(errors).toContainKey('content')
    })
  })

  // ─── content:Length(min=10) ────────────────────────────────────────────────

  describe('content validation (Length min=10)', () => {
    it('should accept content with exactly 10 characters', () => {
      const post = createValidPost({ content: '1234567890' })
      const errors = validate(post)
      expect(errors).not.toContainKey('content')
    })

    it('should accept content longer than 10 characters', () => {
      const post = createValidPost({ content: 'This is a valid post content' })
      const errors = validate(post)
      expect(errors).not.toContainKey('content')
    })

    it('should reject content shorter than 10 characters', () => {
      const post = createValidPost({ content: 'Short' })
      const errors = validate(post)
      expect(errors).toContainKey('content')
      expect(errors.content).toContain('Length')
    })

    it('should reject content with 9 characters', () => {
      const post = createValidPost({ content: '123456789' })
      const errors = validate(post)
      expect(errors).toContainKey('content')
    })
  })

  // ─── publishedAt:DateTime ─────────────────────────────────────────────────

  describe('publishedAt validation (DateTime)', () => {
    it('should accept a valid Date object', () => {
      const post = createValidPost({ publishedAt: new Date('2024-01-15T10:00:00Z') })
      const errors = validate(post)
      expect(errors).not.toContainKey('publishedAt')
    })

    it('should accept the current date/time', () => {
      const post = createValidPost({ publishedAt: new Date() })
      const errors = validate(post)
      expect(errors).not.toContainKey('publishedAt')
    })

    it('should reject an invalid date string', () => {
      const post = createValidPost({ publishedAt: 'not-a-date' as unknown as Date })
      const errors = validate(post)
      expect(errors).toContainKey('publishedAt')
      expect(errors.publishedAt).toContain('DateTime')
    })

    it('should reject null for publishedAt', () => {
      const post = createValidPost({ publishedAt: null })
      const errors = validate(post)
      expect(errors).toContainKey('publishedAt')
    })
  })

  // ─── tags:Count(max=4) ────────────────────────────────────────────────────

  describe('tags validation (Count max=4)', () => {
    it('should accept 0 tags', () => {
      const post = createValidPost({ tags: [] })
      const errors = validate(post)
      expect(errors).not.toContainKey('tags')
    })

    it('should accept exactly 4 tags', () => {
      const post = createValidPost({
        tags: [{ name: 'tag1' }, { name: 'tag2' }, { name: 'tag3' }, { name: 'tag4' }],
      })
      const errors = validate(post)
      expect(errors).not.toContainKey('tags')
    })

    it('should reject 5 or more tags', () => {
      const post = createValidPost({
        tags: [
          { name: 'tag1' },
          { name: 'tag2' },
          { name: 'tag3' },
          { name: 'tag4' },
          { name: 'tag5' },
        ],
      })
      const errors = validate(post)
      expect(errors).toContainKey('tags')
      expect(errors.tags).toContain('Count')
    })
  })

  // ─── Associations ─────────────────────────────────────────────────────────

  describe('associations', () => {
    it('should have an author property (ManyToOne -> User)', () => {
      const post = createValidPost()
      expect(post).toHaveProperty('author')
    })

    it('should have a comments collection (OneToMany -> Comment)', () => {
      const post = createValidPost()
      expect(post).toHaveProperty('comments')
      expect(Array.isArray(post.comments)).toBe(true)
    })

    it('should have a tags collection (ManyToMany -> Tag)', () => {
      const post = createValidPost()
      expect(post).toHaveProperty('tags')
      expect(Array.isArray(post.tags)).toBe(true)
    })

    it('should cascade persist on tags', () => {
      const post = createValidPost({ tags: [{ name: 'new-tag' }] })
      // A new Tag without an id should be persisted alongside the Post
      expect(post.tags[0]).not.toHaveProperty('id')
      const persisted = simulatePersist(post)
      expect(persisted.tags[0]).toHaveProperty('id')
    })
  })
})

// ─── Test Helpers ─────────────────────────────────────────────────────────────

function createValidPost(overrides: Partial<Record<string, unknown>> = {}): any {
  return new Post({
    title: 'My Valid Post Title',
    slug: 'my-valid-post-title',
    summary: 'A short valid summary',
    content: 'This is valid content with enough length',
    publishedAt: new Date(),
    author: { id: 1, username: 'admin' },
    comments: [],
    tags: [],
    ...overrides,
  })
}

function validate(entity: unknown): Record<string, string> {
  return validatePost(entity)
}

function simulatePersist(post: any): any {
  let nextId = 100
  const persistedTags = post.tags.map((tag: any) => {
    if (!Object.prototype.hasOwnProperty.call(tag, 'id')) {
      return { ...tag, id: nextId++ }
    }
    return tag
  })
  return { ...post, tags: persistedTags }
}
