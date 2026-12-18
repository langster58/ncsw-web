import Image from 'next/image'
import { examples, serviceLabel } from '@/lib/examples'

const asset = (id: string) => (process.env.DIRECTUS_URL ?? 'https://directus-latest-g9tm.onrender.com').replace(/\/$/, '') + '/assets/' + encodeURIComponent(id)

export async function FabricationGallery() {
  const rows = await examples().catch(err => {
    console.warn('Installation examples unavailable', err)
    return []
  })
  if (!rows.length) return null
  return (
    <section id="fabrication" className="mt-12 border-t border-border pt-10">
      <h2 className="text-3xl font-semibold tracking-tight">A-pillar fabrication</h2>
      {rows.map(row => (
        <article key={row.id} className="mt-6 grid items-center gap-6 md:grid-cols-2">
          {row.hero_image && <figure>
            <Image unoptimized width={960} height={640} className="aspect-[3/2] w-full rounded-2xl object-cover" src={asset(row.hero_image)} alt={row.title} />
            {row.enhanced && <figcaption className="mt-2 text-sm text-neutral-500">Enhanced photograph</figcaption>}
          </figure>}
          <div>
            <p className="text-sm text-blue-700">{serviceLabel(row)}</p>
            <h3 className="mt-2 text-2xl font-semibold">{row.title}</h3>
            <p className="mt-3 leading-relaxed text-neutral-700">{row.summary}</p>
            {row.video && <a className="mt-5 inline-block rounded-full bg-black px-5 py-3 text-white" href={asset(row.video)}>Watch the fabrication</a>}
          </div>
        </article>
      ))}
    </section>
  )
}
