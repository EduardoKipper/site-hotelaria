import { site } from '../data/site.ts'

export function PageHeader({ title, intro }: { title: string; intro: string }) {
  return (
    <div className="page-header">
      <title>{`${title} | ${site.brand}`}</title>
      <div className="wrap">
        <h1>{title}</h1>
        <p>{intro}</p>
      </div>
    </div>
  )
}
