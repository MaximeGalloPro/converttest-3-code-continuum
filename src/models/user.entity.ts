export class User {
  id: number
  fullName: string
  username: string
  email: string
  password: string
  roles: string[]

  constructor(data: Partial<User> = {}) {
    this.id = data.id ?? 0
    this.fullName = data.fullName ?? ''
    this.username = data.username ?? ''
    this.email = data.email ?? ''
    this.password = data.password ?? ''
    this.roles = data.roles ?? []
  }

  getUsername(): string {
    return this.username
  }

  getPassword(): string {
    return this.password
  }

  getRoles(): string[] {
    const roles = [...this.roles]
    if (!roles.includes('ROLE_USER')) {
      roles.push('ROLE_USER')
    }
    return [...new Set(roles)]
  }

  setRoles(roles: string[]): void {
    this.roles = roles
  }

  eraseCredentials(): void {
    // no-op: would nullify plainPassword if it existed
  }
}
