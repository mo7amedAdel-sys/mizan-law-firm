import type { Metadata } from 'next'
import Image from 'next/image'
import { notFound } from 'next/navigation'
import { PageHero } from '@/components/layout/PageHero'
import { TEAM_MEMBER } from '@/lib/constants'

export async function generateMetadata({ params }: { params: { slug: string } }): Promise<Metadata> {
  if (params.slug !== TEAM_MEMBER.slug) return {}
  return {
    title: TEAM_MEMBER.name,
    description: `${TEAM_MEMBER.name} — ${TEAM_MEMBER.position}.`,
    alternates: { canonical: `/team/${TEAM_MEMBER.slug}` },
  }
}

export default function LawyerDetailPage({ params }: { params: { slug: string } }) {
  if (params.slug !== TEAM_MEMBER.slug) notFound()

  return (
    <>
      <PageHero eyebrow="فريق العمل" title={TEAM_MEMBER.name} description={TEAM_MEMBER.position} />
      <section className="section-py bg-white">
        <div className="container-content grid gap-12 lg:grid-cols-[320px_1fr]">
          <div className="relative flex aspect-[4/5] w-full items-center justify-center overflow-hidden rounded bg-primary">
            <div className="relative h-24 w-24">
              <Image src="/images/mizan-mark-256.png" alt="" fill sizes="96px" unoptimized className="object-contain" />
            </div>
          </div>
          <div>
            <h2 className="heading-md">نبذة</h2>
            <p className="body-muted mt-4 leading-relaxed">{TEAM_MEMBER.bio}</p>
          </div>
        </div>
      </section>
    </>
  )
}
