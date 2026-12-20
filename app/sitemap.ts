import type { MetadataRoute } from 'next'
import { prisma } from '@/lib/prisma'
import { SITE } from '@/lib/site'

export const dynamic = 'force-dynamic'

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const pages = ['', '/offres', '/hotels', '/a-propos', '/faq', '/contact', '/cgv', '/confidentialite', '/mentions-legales']
  const statiques = pages.map((p) => ({ url: `${SITE.url}${p}`, lastModified: new Date() }))
  try {
    const offres = await prisma.offre.findMany({ where: { actif: true }, select: { slug: true, updatedAt: true } })
    return [...statiques, ...offres.map((o) => ({ url: `${SITE.url}/offres/${o.slug}`, lastModified: o.updatedAt }))]
  } catch {
    return statiques
  }
}