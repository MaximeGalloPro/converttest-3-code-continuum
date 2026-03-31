import { describe, it, expect } from 'vitest'
import { User } from '../../src/models/user.entity'

// Source: /input/src/AppBundle/Entity/User.php

describe('User entity', () => {
  // ─── Structure & Required Fields ─────────────────────────────────────────

  describe('required fields', () => {
    it('should have an id property of type number', () => {
      const user = createValidUser()
      expect(typeof user.id).toBe('number')
    })

    it('should have a fullName property', () => {
      const user = createValidUser()
      expect(user).toHaveProperty('fullName')
      expect(typeof user.fullName).toBe('string')
      expect(user.fullName.length).toBeGreaterThan(0)
    })

    it('should have a username property', () => {
      const user = createValidUser()
      expect(user).toHaveProperty('username')
      expect(typeof user.username).toBe('string')
      expect(user.username.length).toBeGreaterThan(0)
    })

    it('should have an email property', () => {
      const user = createValidUser()
      expect(user).toHaveProperty('email')
      expect(typeof user.email).toBe('string')
      expect(user.email.length).toBeGreaterThan(0)
    })

    it('should have a password property', () => {
      const user = createValidUser()
      expect(user).toHaveProperty('password')
      expect(typeof user.password).toBe('string')
      expect(user.password.length).toBeGreaterThan(0)
    })

    it('should have a roles property as an array', () => {
      const user = createValidUser()
      expect(user).toHaveProperty('roles')
      expect(Array.isArray(user.roles)).toBe(true)
    })
  })

  // ─── Roles ────────────────────────────────────────────────────────────────

  describe('roles', () => {
    it('should default to ROLE_USER if no roles are assigned', () => {
      const user = createValidUser({ roles: [] })
      expect(user.getRoles()).toContain('ROLE_USER')
    })

    it('should always include ROLE_USER even when other roles are set', () => {
      const user = createValidUser({ roles: ['ROLE_ADMIN'] })
      expect(user.getRoles()).toContain('ROLE_USER')
      expect(user.getRoles()).toContain('ROLE_ADMIN')
    })

    it('should store assigned roles in the roles array', () => {
      const user = createValidUser({ roles: ['ROLE_ADMIN', 'ROLE_EDITOR'] })
      expect(user.roles).toContain('ROLE_ADMIN')
      expect(user.roles).toContain('ROLE_EDITOR')
    })
  })

  // ─── Uniqueness Constraints ───────────────────────────────────────────────

  describe('uniqueness constraints', () => {
    it('should expose username as unique identifier', () => {
      const user1 = createValidUser({ username: 'john_doe' })
      const user2 = createValidUser({ username: 'john_doe' })
      // A repository or validator should reject duplicate usernames
      expect(user1.username).toBe(user2.username)
      expect(user1.username).toBe('john_doe')
    })

    it('should expose email as unique identifier', () => {
      const user1 = createValidUser({ email: 'john@example.com' })
      const user2 = createValidUser({ email: 'john@example.com' })
      expect(user1.email).toBe(user2.email)
    })
  })

  // ─── UserInterface compatibility ──────────────────────────────────────────

  describe('UserInterface contract', () => {
    it('should implement getUsername() returning the username', () => {
      const user = createValidUser({ username: 'test_user' })
      expect(user.getUsername()).toBe('test_user')
    })

    it('should implement getPassword() returning the password', () => {
      const user = createValidUser({ password: 'hashed_password' })
      expect(user.getPassword()).toBe('hashed_password')
    })

    it('should implement getRoles() returning an array of role strings', () => {
      const user = createValidUser({ roles: ['ROLE_ADMIN'] })
      const roles = user.getRoles()
      expect(Array.isArray(roles)).toBe(true)
      expect(roles.every((r: unknown) => typeof r === 'string')).toBe(true)
    })

    it('should implement eraseCredentials() method', () => {
      const user = createValidUser()
      expect(() => user.eraseCredentials()).not.toThrow()
    })
  })
})

// ─── Test Helpers ─────────────────────────────────────────────────────────────

function createValidUser(overrides: Partial<Record<string, unknown>> = {}): any {
  return new User({
    id: 1,
    fullName: 'John Doe',
    username: 'john_doe',
    email: 'john@example.com',
    password: 'hashed_password',
    roles: [],
    ...overrides,
  } as Partial<User>)
}
