import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()

async function main() {
  // Create admin user – maps to 'Bearer admin-token'
  const admin = await prisma.user.create({
    data: {
      fullName: 'Jane Admin',
      username: 'jane_admin',
      email: 'jane_admin@example.com',
      password: 'admin_password',
      roles: ['ROLE_ADMIN'],
    },
  })

  // Create regular user – maps to 'Bearer user-token'
  const regularUser = await prisma.user.create({
    data: {
      fullName: 'John User',
      username: 'john_user',
      email: 'john_user@example.com',
      password: 'user_password',
      roles: [],
    },
  })

  // Create seed post (id=1 after fresh DB reset) used by admin tests
  await prisma.post.create({
    data: {
      title: 'My First Post',
      slug: 'my-first-post',
      summary: 'This is the summary of the first post.',
      content: 'This is the full content of my first post with more than ten characters.',
      publishedAt: new Date('2023-06-15T10:00:00Z'),
      authorId: admin.id,
    },
  })

  // Create additional posts so blog pagination tests have enough data
  for (let i = 2; i <= 12; i++) {
    await prisma.post.create({
      data: {
        title: `Post Number ${i}`,
        slug: `post-number-${i}`,
        summary: `Summary of post number ${i}.`,
        content: `This is the full content of post number ${i} — enough characters here.`,
        publishedAt: new Date(Date.now() - i * 24 * 60 * 60 * 1000),
        authorId: admin.id,
      },
    })
  }

  console.log('[seed] Created admin user:', admin.username)
  console.log('[seed] Created regular user:', regularUser.username)
  console.log('[seed] Created 12 posts')
}

main()
  .catch((e) => {
    console.error('[seed] Error:', e)
    process.exit(1)
  })
  .finally(() => prisma.$disconnect())
