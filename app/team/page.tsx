import type { Metadata } from 'next'
import Image from 'next/image'
import Link from 'next/link'
import { PageHero } from '@/components/layout/PageHero'
import { TEAM_MEMBER } from '@/lib/constants'

export const metadata: Metadata = {
  title: 'فريق العمل',
  description: `${TEAM_MEMBER.name} — ${TEAM_MEMBER.position}.`,
  alternates: { canonical: '/team' },
}

// Content comes from approved business information (lib/constants.ts), not
// from the database, so stale demo rows can never appear on this page.
export default function TeamPage() {
  return (
    <>
      <PageHero eyebrow="فريق العمل" title="فريق العمل" description={TEAM_MEMBER.position} />

      <section className="section-py bg-background">
        <div className="container-content grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          <Link href={`/team/${TEAM_MEMBER.slug}`} className="card bg-white hover:border-gold">
            <div className="relative flex aspect-[4/5] w-full items-center justify-center overflow-hidden rounded bg-primary">
              <div className="relative h-20 w-20">
                <Image src="/images/mizan-mark-256.png" alt="" fill sizes="80px" unoptimized className="object-contain" />
              </div>
            </div>
            <h2 className="mt-4 text-lg font-semibold text-ink">{TEAM_MEMBER.name}</h2>
            <p className="text-sm text-goldDark">{TEAM_MEMBER.position}</p>
          </Link>
        </div>
      </section>
    </>
  )
}
