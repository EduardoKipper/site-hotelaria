import type { ReactNode } from 'react'

export function AdminPage({ title, action, children }: { title: string; action?: ReactNode; children: ReactNode }) {
  return (
    <>
      <title>{`${title} | Admin`}</title>
      <div className="admin-heading">
        <h1>{title}</h1>
        {action}
      </div>
      {children}
    </>
  )
}
