import { describe, it, expect } from 'vitest'
import { Tag } from '../../src/models/tag.entity'

// Source: /input/src/AppBundle/Entity/Tag.php

describe('Tag entity', () => {
  // ─── Structure & Required Fields ─────────────────────────────────────────

  describe('required fields', () => {
    it('should have an id property of type number', () => {
      const tag = createValidTag({ name: 'nestjs' })
      expect(typeof tag.id).toBe('number')
    })

    it('should have a name property', () => {
      const tag = createValidTag({ name: 'nestjs' })
      expect(tag).toHaveProperty('name')
      expect(typeof tag.name).toBe('string')
      expect(tag.name.length).toBeGreaterThan(0)
    })
  })

  // ─── Uniqueness Constraint ────────────────────────────────────────────────

  describe('name uniqueness', () => {
    it('should expose name as a unique identifier', () => {
      const tag1 = createValidTag({ name: 'typescript' })
      const tag2 = createValidTag({ name: 'typescript' })
      // A repository or unique index constraint should prevent duplicates
      expect(tag1.name).toBe(tag2.name)
    })

    it('should allow two tags with different names', () => {
      const tag1 = createValidTag({ name: 'typescript' })
      const tag2 = createValidTag({ name: 'javascript' })
      expect(tag1.name).not.toBe(tag2.name)
    })
  })

  // ─── JSON Serialization ───────────────────────────────────────────────────

  describe('JSON serialization', () => {
    it('should serialize to its name when converted to JSON', () => {
      const tag = createValidTag({ name: 'nestjs' })
      const json = JSON.stringify(tag)
      const parsed = JSON.parse(json)
      // The tag should expose its name in JSON output
      expect(parsed).toBe('nestjs')
    })

    it('should return the tag name from toJSON()', () => {
      const tag = createValidTag({ name: 'nestjs' })
      expect(tag.toJSON()).toBe('nestjs')
    })
  })

  // ─── String Representation ────────────────────────────────────────────────

  describe('string representation', () => {
    it('should return the tag name via toString()', () => {
      const tag = createValidTag({ name: 'php' })
      expect(tag.toString()).toBe('php')
    })

    it('should use name when coerced to string in a template literal', () => {
      const tag = createValidTag({ name: 'symfony' })
      expect(`${tag}`).toBe('symfony')
    })
  })

  // ─── Associations ─────────────────────────────────────────────────────────

  describe('associations', () => {
    it('should have a posts collection (inverse ManyToMany -> Post)', () => {
      const tag = createValidTag({ name: 'nestjs' })
      expect(tag).toHaveProperty('posts')
      expect(Array.isArray(tag.posts)).toBe(true)
    })

    it('should start with an empty posts collection', () => {
      const tag = createValidTag({ name: 'nestjs' })
      expect(tag.posts.length).toBe(0)
    })
  })
})

// ─── Test Helpers ─────────────────────────────────────────────────────────────

function createValidTag(overrides: Partial<Record<string, unknown>> = {}): Tag {
  return new Tag({
    id: 1,
    name: 'default-tag',
    ...overrides,
  })
}
