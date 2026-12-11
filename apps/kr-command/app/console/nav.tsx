'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'

export type NavItem = { href: string; label: string; note?: string }

export function Nav({ groups }: { groups: { title?: string; items: NavItem[] }[] }) {
  const path = usePathname()
  return (
    <>
      {groups.map((g, i) => (
        <div key={g.title ?? i} className={i > 0 ? 'navgroup' : undefined}>
          {g.title ? (
            <p className="mono" style={{ margin: '0 0 0.45rem 0.8rem' }}>
              {g.title}
            </p>
          ) : null}
          <nav>
            {g.items.map((it) => {
              const active = path === it.href || (it.href !== '/console' && path.startsWith(it.href))
              return (
                <Link key={it.href} href={it.href} aria-current={active ? 'page' : undefined}>
                  <span>{it.label}</span>
                  {it.note ? (
                    <span className="tiny muted" aria-hidden>
                      {it.note}
                    </span>
                  ) : null}
                </Link>
              )
            })}
          </nav>
        </div>
      ))}
    </>
  )
}
