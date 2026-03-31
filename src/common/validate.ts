/**
 * Validate a Post entity against its business rules.
 * Returns a Record<field, constraintName> for each violation.
 */
export function validatePost(post: any): Record<string, string> {
  const errors: Record<string, string> = {}

  // title: NotBlank
  if (post.title === null || post.title === undefined || post.title === '') {
    errors.title = 'NotBlank'
  }

  // summary: NotBlank
  if (post.summary === null || post.summary === undefined || post.summary === '') {
    errors.summary = 'NotBlank'
  }

  // content: NotBlank
  if (post.content === null || post.content === undefined || post.content === '') {
    errors.content = 'NotBlank'
  } else if (typeof post.content === 'string' && post.content.length < 10) {
    // content: Length(min=10)
    errors.content = 'Length'
  }

  // publishedAt: DateTime (must be a valid Date instance)
  if (
    post.publishedAt === null ||
    post.publishedAt === undefined ||
    !(post.publishedAt instanceof Date) ||
    isNaN(post.publishedAt.getTime())
  ) {
    errors.publishedAt = 'DateTime'
  }

  // tags: Count(max=4)
  if (Array.isArray(post.tags) && post.tags.length > 4) {
    errors.tags = 'Count'
  }

  return errors
}

/**
 * Validate user-submitted post input (title, summary, content, tags).
 * Does NOT validate publishedAt as it is auto-set server-side.
 * Returns a Record<field, constraintName> for each violation.
 */
export function validatePostInput(data: any): Record<string, string> {
  const errors: Record<string, string> = {}

  // title: NotBlank
  if (data.title === null || data.title === undefined || data.title === '') {
    errors.title = 'NotBlank'
  }

  // summary: NotBlank
  if (data.summary === null || data.summary === undefined || data.summary === '') {
    errors.summary = 'NotBlank'
  }

  // content: NotBlank + Length(min=10)
  if (data.content === null || data.content === undefined || data.content === '') {
    errors.content = 'NotBlank'
  } else if (typeof data.content === 'string' && data.content.length < 10) {
    errors.content = 'Length'
  }

  // tags: Count(max=4)
  if (Array.isArray(data.tags) && data.tags.length > 4) {
    errors.tags = 'Count'
  }

  return errors
}

/**
 * Validate a Comment entity against its business rules.
 * Returns a Record<field, constraintName> for each violation.
 */
export function validateComment(comment: any): Record<string, string> {
  const errors: Record<string, string> = {}
  const content = comment.content

  // content: NotBlank
  if (content === null || content === undefined || content === '') {
    errors.content = 'NotBlank'
    return errors
  }

  // content: Length(min=5, max=10000)
  if (content.length < 5 || content.length > 10000) {
    errors.content = 'Length'
  }

  // isLegitComment: IsTrue (anti-spam — rejects "@")
  if (typeof content === 'string' && content.includes('@')) {
    errors.isLegitComment = 'IsTrue'
  }

  return errors
}
