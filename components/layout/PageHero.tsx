export function PageHero({ eyebrow, title, description }: { eyebrow: string; title: string; description?: string }) {
  return (
    <section className="border-b border-line bg-primary text-white">
      <div className="container-content py-16 sm:py-20">
        <p className="eyebrow eyebrow-dark">{eyebrow}</p>
        <h1 className="heading-lg mt-3 text-white">{title}</h1>
        {description && <p className="mt-4 max-w-2xl text-white/65 leading-relaxed">{description}</p>}
      </div>
    </section>
  )
}
