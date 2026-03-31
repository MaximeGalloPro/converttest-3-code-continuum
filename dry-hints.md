# Alertes DRY pour les prochains agents Coder

> Généré le 2026-03-31T21:12:46.375Z par l'agent etienne
> Fichiers analysés: 19

Ces alertes seront injectées dans les prompts des prochains agents Coder pour les informer des duplications détectées.

# Rapport d'analyse DRY — Projet NestJS

---

## Vue d'ensemble

L'analyse révèle **6 problèmes significatifs** de duplication ou d'abstraction manquante, classés par impact décroissant.

---

## 🔴 Problème 1 — `validatePost` et `validatePostInput` partagent 90 % de leur code

**Fichiers concernés :** `src/common/validate.ts` (lignes 1–55 et 57–95)

### Code dupliqué

Les deux fonctions répètent exactement les mêmes vérifications pour `title`, `summary`, `content` et `tags` :

```typescript
// Répété dans validatePost ET validatePostInput :
if (data.title === null || data.title === undefined || data.title === '') {
  errors.title = 'NotBlank'
}
if (data.summary === null || data.summary === undefined || data.summary === '') {
  errors.summary = 'NotBlank'
}
if (data.content === null || data.content === undefined || data.content === '') {
  errors.content = 'NotBlank'
} else if (typeof data.content === 'string' && data.content.length < 10) {
  errors.content = 'Length'
}
if (Array.isArray(data.tags) && data.tags.length > 4) {
  errors.tags = 'Count'
}
```

De plus, le test `=== null || === undefined || === ''` est répété **5 fois** dans le fichier.

### Refactoring proposé

```typescript
// src/common/validate.ts

/** Retourne true si la valeur est vide (null, undefined ou chaîne vide). */
function isBlank(value: unknown): boolean {
  return value === null || value === undefined || value === ''
}

/**
 * Valide les champs communs d'un post soumis par l'utilisateur.
 * Retourne un Record<champ, contrainte> pour chaque violation.
 */
function validatePostFields(data: any): Record<string, string> {
  const errors: Record<string, string> = {}

  if (isBlank(data.title))   errors.title   = 'NotBlank'
  if (isBlank(data.summary)) errors.summary = 'NotBlank'

  if (isBlank(data.content)) {
    errors.content = 'NotBlank'
  } else if (typeof data.content === 'string' && data.content.length < 10) {
    errors.content = 'Length'
  }

  if (Array.isArray(data.tags) && data.tags.length > 4) {
    errors.tags = 'Count'
  }

  return errors
}

/** Valide l'entité Post complète (inclut publishedAt). */
export function validatePost(post: any): Record<string, string> {
  const errors = validatePostFields(post)

  if (
    isBlank(post.publishedAt) ||
    !(post.publishedAt instanceof Date) ||
    isNaN(post.publishedAt.getTime())
  ) {
    errors.publishedAt = 'DateTime'
  }

  return errors
}

/** Valide les données soumises pour créer/modifier un post (sans publishedAt). */
export function validatePostInput(data: any): Record<string, string> {
  return validatePostFields(data)
}
```

---

## 🔴 Problème 2 — Upsert des tags dupliqué entre `createPost` et `updatePost`

**Fichiers concernés :** `src/admin/admin.controller.ts`
- `createPost` : lignes ~74–83
- `updatePost` : lignes ~128–137

### Code dupliqué

```typescript
// Identique dans createPost ET updatePost :
const tagRecords = await Promise.all(
  (tags as string[]).map((name: string) =>
    this.prisma.tag.upsert({
      where: { name },
      update: {},
      create: { name },
    }),
  ),
)
```

### Refactoring proposé

Extraire dans une méthode privée du contrôleur (ou dans un service `PostService`) :

```typescript
// Dans AdminController ou un PostService :
private async upsertTags(names: string[]) {
  return Promise.all(
    names.map((name) =>
      this.prisma.tag.upsert({
        where: { name },
        update: {},
        create: { name },
      }),
    ),
  )
}

// Utilisation dans createPost et updatePost :
const tagRecords = await this.upsertTags(tags as string[])
```

---

## 🟠 Problème 3 — Pattern "findUnique + 404" répété 4 fois

**Fichiers concernés :** `src/admin/admin.controller.ts`
- `editPostForm` : lignes ~95–103
- `updatePost` : lignes ~115–120
- `deletePost` : lignes ~148–152
- `getPost` : lignes ~160–170

### Code dupliqué

```typescript
// Variante 1 (sans include) — updatePost, deletePost :
const postId = parseInt(id, 10)
const existing = await this.prisma.post.findUnique({ where: { id: postId } })
if (!existing) {
  return res.status(404).json({ message: 'Post not found' })
}

// Variante 2 (avec include) — editPostForm, getPost :
const postId = parseInt(id, 10)
const post = await this.prisma.post.findUnique({
  where: { id: postId },
  include: { author: true, tags: true },
})
if (!post) {
  return res.status(404).json({ message: 'Post not found' })
}
```

### Refactoring proposé

```typescript
// Dans AdminController :
private readonly POST_INCLUDE = { author: true, tags: true } as const

/**
 * Récupère un post par son ID ou lance une réponse 404.
 * Retourne null si le post n'existe pas (la réponse est déjà envoyée).
 */
private async findPostOrNotFound(
  id: string,
  res: Response,
  include?: { author?: boolean; tags?: boolean },
) {
  const postId = parseInt(id, 10)
  const post = await this.prisma.post.findUnique({
    where: { id: postId },
    ...(include && { include }),
  })
  if (!post) {
    res.status(404).json({ message: 'Post not found' })
    return null
  }
  return post
}

// Utilisation dans editPostForm :
const post = await this.findPostOrNotFound(id, res, this.POST_INCLUDE)
if (!post) return

// Utilisation dans updatePost / deletePost :
const existing = await this.findPostOrNotFound(id, res)
if (!existing) return
```

---

## 🟠 Problème 4 — Pattern de réponse aux erreurs de validation dupliqué

**Fichiers concernés :**
- `src/admin/admin.controller.ts` : `createPost` (l. ~63–65) et `updatePost` (l. ~122–124)
- `src/blog/blog.controller.ts` : `commentNewAction` (l. ~82–84)

### Code dupliqué

```typescript
// Répété 3 fois avec des fonctions de validation différentes :
const errors = validateXxx(body)
if (Object.keys(errors).length > 0) {
  return res.status(422).json({ errors })
}
```

### Refactoring proposé

```typescript
// src/common/validate.ts — ajouter :

/**
 * Retourne true si le record d'erreurs est vide (pas de violation).
 */
export function hasValidationErrors(errors: Record<string, string>): boolean {
  return Object.keys(errors).length > 0
}
```

```typescript
// Utilisation dans les contrôleurs :
const errors = validatePostInput(body)
if (hasValidationErrors(errors)) {
  return res.status(422).json({ errors })
}
```

> **Variante NestJS idiomatique :** remplacer ce pattern par des DTOs avec `class-validator` et le `ValidationPipe` global déjà configuré dans `main.ts` — ce qui supprimerait entièrement les fonctions `validateXxx` manuelles.

---

## 🟡 Problème 5 — `guardAdmin` devrait être un NestJS Guard, et le check d'auth est dispersé

**Fichiers concernés :**
- `src/admin/admin.controller.ts` : méthode privée `guardAdmin` + appel `if (!this.guardAdmin(req, res)) return` × 7
- `src/blog/blog.controller.ts` : `if (!isAuthenticated(req)) { return res.status(401)... }`
- `src/security/security.controller.ts` : même pattern ligne ~47 et ~62

### Patterns répétitifs

```typescript
// admin.controller.ts — appelé 7 fois :
if (!this.guardAdmin(req, res)) return

// blog.controller.ts et security.controller.ts :
if (!isAuthenticated(req)) {
  return res.status(401).json({ message: 'Unauthorized' })
}
```

### Refactoring proposé (NestJS idiomatique)

```typescript
// src/common/guards/auth.guard.ts
import { CanActivate, ExecutionContext, Injectable, UnauthorizedException } from '@nestjs/common'
import { getAuthRole } from '../auth.js'

@Injectable()
export class AuthGuard implements CanActivate {
  canActivate(context: ExecutionContext): boolean {
    const req = context.switchToHttp().getRequest()
    if (getAuthRole(req) === null) throw new UnauthorizedException()
    return true
  }
}

// src/common/guards/admin.guard.ts
import { CanActivate, ExecutionContext, Injectable, ForbiddenException, UnauthorizedException } from '@nestjs/common'
import { getAuthRole } from '../auth.js'

@Injectable()
export class AdminGuard implements CanActivate {
  canActivate(context: ExecutionContext): boolean {
    const req = context.switchToHttp().getRequest()
    const role = getAuthRole(req)
    if (role === null)      throw new UnauthorizedException()
    if (role !== 'admin')   throw new ForbiddenException()
    return true
  }
}
```

```typescript
// Utilisation dans AdminController — supprime guardAdmin + tous les if (!this.guardAdmin(...)) :
@UseGuards(AdminGuard)
@Controller('admin/post')
export class AdminController { ... }

// Utilisation dans BlogController sur la route commentaire uniquement :
@UseGuards(AuthGuard)
@Post('comment/:postSlug/new')
async commentNewAction(...) { ... }
```

---

## 🟡 Problème 6 — `PrismaService` déclaré comme provider dans chaque module

**Fichiers concernés :**
- `src/admin/admin.module.ts` (ligne 8)
- `src/blog/blog.module.ts` (ligne 8)

### Code dupliqué

```typescript
// Identique dans AdminModule et BlogModule :
providers: [PrismaService],
```

### Refactoring proposé

```typescript
// src/common/prisma.module.ts
import { Global, Module } from '@nestjs/common'
import { PrismaService } from './prisma.service.js'

@Global()   // Rend PrismaService disponible partout sans import explicite
@Module({
  providers: [PrismaService],
  exports:   [PrismaService],
})
export class PrismaModule {}
```

```typescript
// src/app.module.ts — ajouter PrismaModule aux imports :
@Module({
  imports: [PrismaModule, HealthModule, SecurityModule, AdminModule, BlogModule],
})
export class AppModule {}
```

```typescript
// admin.module.ts et blog.module.ts — supprimer la ligne providers: [PrismaService] :
@Module({ controllers: [AdminController] })
export class AdminModule {}
```

---

## Résumé des actions

| # | Problème | Fichiers impactés | Effort | Gain |
|---|----------|-------------------|--------|------|
| 1 | `validatePost`/`validatePostInput` — extraire `isBlank` + `validatePostFields` | `validate.ts` | Faible | Élevé |
| 2 | Upsert des tags — extraire `upsertTags()` | `admin.controller.ts` | Faible | Moyen |
| 3 | findUnique + 404 — extraire `findPostOrNotFound()` | `admin.controller.ts` | Faible | Moyen |
| 4 | Pattern réponse validation — extraire `hasValidationErrors()` | `validate.ts`, 2 controllers | Très faible | Moyen |
| 5 | `guardAdmin` + checks auth manuels → NestJS Guards | `admin/blog/security.controller.ts` | Moyen | Très élevé |
| 6 | `PrismaService` dans chaque module → `@Global() PrismaModule` | `*.module.ts` | Faible | Faible |

**Priorité recommandée :** Commencer par les points **5** (Guards NestJS) et **1** (validate.ts) qui ont le meilleur rapport effort/qualité, puis enchaîner les extractions de méthodes privées (points 2–4).