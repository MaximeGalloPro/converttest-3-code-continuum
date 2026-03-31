import { describe, it, expect } from 'vitest'
import { Comment } from '../../src/models/comment.entity'
import { validateComment } from '../../src/common/validate'

// Source: /input/src/AppBundle/Entity/Comment.php

describe('Comment entity', () => {
  // ─── content:NotBlank ─────────────────────────────────────────────────────

  describe('content validation (NotBlank)', () => {
    it('should accept valid non-blank content', () => {
      const comment = createValidComment({ content: 'This is a valid comment' })
      const errors = validate(comment)
      expect(errors).not.toContainKey('content')
    })

    it('should reject blank content', () => {
      const comment = createValidComment({ content: '' })
      const errors = validate(comment)
      expect(errors).toContainKey('content')
      expect(errors.content).toContain('NotBlank')
    })

    it('should reject null content', () => {
      const comment = createValidComment({ content: null })
      const errors = validate(comment)
      expect(errors).toContainKey('content')
    })
  })

  // ─── content:Length(min=5) ────────────────────────────────────────────────

  describe('content validation (Length min=5)', () => {
    it('should accept content with exactly 5 characters', () => {
      const comment = createValidComment({ content: 'Hello' })
      const errors = validate(comment)
      expect(errors).not.toContainKey('content')
    })

    it('should accept content longer than 5 characters', () => {
      const comment = createValidComment({ content: 'This is a valid comment' })
      const errors = validate(comment)
      expect(errors).not.toContainKey('content')
    })

    it('should reject content shorter than 5 characters', () => {
      const comment = createValidComment({ content: 'Hi' })
      const errors = validate(comment)
      expect(errors).toContainKey('content')
      expect(errors.content).toContain('Length')
    })

    it('should reject content with 4 characters', () => {
      const comment = createValidComment({ content: 'Bye!' })
      const errors = validate(comment)
      expect(errors).toContainKey('content')
    })
  })

  // ─── content:Length(max=10000) ────────────────────────────────────────────

  describe('content validation (Length max=10000)', () => {
    it('should accept content with exactly 10000 characters', () => {
      const comment = createValidComment({ content: 'A'.repeat(10000) })
      const errors = validate(comment)
      expect(errors).not.toContainKey('content')
    })

    it('should reject content with 10001 characters', () => {
      const comment = createValidComment({ content: 'A'.repeat(10001) })
      const errors = validate(comment)
      expect(errors).toContainKey('content')
      expect(errors.content).toContain('Length')
    })

    it('should reject content longer than 10000 characters', () => {
      const comment = createValidComment({ content: 'A'.repeat(15000) })
      const errors = validate(comment)
      expect(errors).toContainKey('content')
    })
  })

  // ─── isLegitComment:IsTrue (anti-spam — rejects "@") ─────────────────────

  describe('isLegitComment validation (IsTrue — anti-spam)', () => {
    it('should accept content without "@"', () => {
      const comment = createValidComment({ content: 'This is a perfectly normal comment' })
      const errors = validate(comment)
      expect(errors).not.toContainKey('isLegitComment')
    })

    it('should reject content containing "@"', () => {
      const comment = createValidComment({ content: 'Please contact me@example.com for more' })
      const errors = validate(comment)
      expect(errors).toContainKey('isLegitComment')
      expect(errors.isLegitComment).toContain('IsTrue')
    })

    it('should reject content that is only an email address', () => {
      const comment = createValidComment({ content: 'spammer@domain.com' })
      const errors = validate(comment)
      expect(errors).toContainKey('isLegitComment')
    })

    it('should reject content with "@" anywhere in the string', () => {
      const comment = createValidComment({ content: 'Follow me @user on social media' })
      const errors = validate(comment)
      expect(errors).toContainKey('isLegitComment')
    })
  })

  // ─── publishedAt auto-timestamp ───────────────────────────────────────────

  describe('publishedAt auto-timestamp', () => {
    it('should automatically set publishedAt on creation', () => {
      const before = new Date()
      const comment = createValidComment({ content: 'Valid comment' })
      const after = new Date()

      expect(comment.publishedAt).toBeInstanceOf(Date)
      expect(comment.publishedAt.getTime()).toBeGreaterThanOrEqual(before.getTime())
      expect(comment.publishedAt.getTime()).toBeLessThanOrEqual(after.getTime())
    })

    it('should not allow a null publishedAt after creation', () => {
      const comment = createValidComment({ content: 'Valid comment' })
      expect(comment.publishedAt).not.toBeNull()
      expect(comment.publishedAt).not.toBeUndefined()
    })
  })

  // ─── Associations ─────────────────────────────────────────────────────────

  describe('associations', () => {
    it('should have a post property (ManyToOne -> Post)', () => {
      const comment = createValidComment()
      expect(comment).toHaveProperty('post')
      expect(comment.post).not.toBeNull()
    })

    it('should have an author property (ManyToOne -> User)', () => {
      const comment = createValidComment()
      expect(comment).toHaveProperty('author')
      expect(comment.author).not.toBeNull()
    })
  })
})

// ─── Test Helpers ─────────────────────────────────────────────────────────────

function createValidComment(overrides: Partial<Record<string, unknown>> = {}): any {
  return new Comment({
    content: 'This is a valid comment',
    post: { id: 1, title: 'Test Post' },
    author: { id: 1, username: 'testuser' },
    ...overrides,
  })
}

function validate(entity: unknown): Record<string, string> {
  return validateComment(entity)
}
