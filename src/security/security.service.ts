import { Injectable } from '@nestjs/common'

/**
 * Holds transient authentication state between requests
 * (last authentication error and last attempted username),
 * mirroring Symfony's AuthenticationUtils / session storage.
 */
@Injectable()
export class SecurityService {
  private lastAuthError: string | null = null
  private lastUsername: string = ''

  setLastError(error: string): void {
    this.lastAuthError = error
  }

  setLastUsername(username: string): void {
    this.lastUsername = username
  }

  /**
   * Returns the last auth error and resets it (consume-once semantics).
   */
  consumeLastError(): string | null {
    const error = this.lastAuthError
    this.lastAuthError = null
    return error
  }

  getLastUsername(): string {
    return this.lastUsername
  }
}
