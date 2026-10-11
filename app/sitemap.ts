import type { MetadataRoute } from 'next'
import { db } from '@/lib/db'
import { SITE, BLOG_ACTIVE, TEAM_MEMBER } from '@/lib/constants'

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const staticRoutes = [
    '',
    '/about',
    '/services',
    '/team',
    ...(BLOG_ACTIVE ? ['/blog'] : []),
    '/faq',
    '/contact',
    '/consultation',
    '/ai-assistant',
    '/privacy',
    '/terms',
  ].map((path) => ({
    url: `${SITE.url}${path}`,
    lastModified: new Date(),
    changeFrequency: 'weekly' as const,
    priority: path === '' ? 1 : 0.7,
  }))

  const [services, articles] = await Promise.all([
    db.service.findMany({ select: { slug: true } }).catch(() => []),
    db.article.findMany({ where: { status: 'PUBLISHED' }, select: { slug: true, updatedAt: true } }).catch(() => []),
  ])

  const serviceRoutes = services.map((s) => ({
    url: `${SITE.url}/services/${s.slug}`,
    lastModified: new Date(),
    changeFrequency: 'monthly' as const,
    priority: 0.6,
  }))

  const lawyerRoutes = [
    {
      url: `${SITE.url}/team/${TEAM_MEMBER.slug}`,
      lastModified: new Date(),
      changeFrequency: 'monthly' as const,
      priority: 0.4,
    },
  ]

  const articleRoutes = articles.map((a) => ({
    url: `${SITE.url}/blog/${a.slug}`,
    lastModified: a.updatedAt,
    changeFrequency: 'monthly' as const,
    priority: 0.5,
  }))

  return [...staticRoutes, ...serviceRoutes, ...lawyerRoutes, ...articleRoutes]
}
