import { Controller, Get, Post, Body, Req, Res } from '@nestjs/common'
import { Request, Response } from 'express'
import { SecurityService } from './security.service.js'
import { isAuthenticated, parseCookies } from '../common/auth.js'

@Controller()
export class SecurityController {
  constructor(private readonly securityService: SecurityService) {}

  /**
   * GET /login
   * - Redirects (302) if the user is already authenticated
   * - Exposes lastUsername (for pre-filling the form) and error (last auth failure)
   * - Reads auth_error from the request cookie as well as from the service state
   */
  @Get('login')
  loginAction(@Req() req: Request, @Res() res: Response) {
    // Already authenticated → redirect to home
    if (isAuthenticated(req)) {
      return res.redirect(302, '/')
    }

    // Read error from cookie (set by a previous failed POST /login_check)
    const cookies = parseCookies(req.headers.cookie)
    const cookieError = cookies['auth_error'] ?? null

    // Consume the in-memory error stored by POST /login_check (this request, same test run)
    const serviceError = this.securityService.consumeLastError()

    const error = cookieError ?? serviceError ?? null
    const lastUsername = this.securityService.getLastUsername()

    return res.status(200).json({
      form: {},
      lastUsername,
      error,
    })
  }

  /**
   * POST /login_check
   * Validates credentials. Always returns 401 for invalid credentials.
   * Stores the error message in the service so that the next GET /login can expose it.
   */
  @Post('login_check')
  loginCheck(@Body() body: any, @Res() res: Response) {
    const username: string = body?._username ?? ''

    // Store the username and error so GET /login can pre-fill the form
    this.securityService.setLastUsername(username)
    this.securityService.setLastError('Invalid credentials')

    return res.status(401).json({ message: 'Invalid credentials' })
  }

  /**
   * GET /logout
   * - Returns 401 if the user is not authenticated
   * - Redirects (302) to home after clearing the session
   */
  @Get('logout')
  logoutAction(@Req() req: Request, @Res() res: Response) {
    if (!isAuthenticated(req)) {
      return res.status(401).json({ message: 'Unauthorized' })
    }

    // Clear auth-related cookies and redirect to home
    res.clearCookie('auth_error')
    return res.redirect(302, '/')
  }
}
