import { useEffect } from 'react'
import { Outlet, useLocation, useMatches } from 'react-router-dom'

export interface RouteMeta {
  title?: string
  description?: string
  robots?: 'index, follow' | 'noindex, nofollow'
}

const DEFAULT_META: Required<RouteMeta> = {
  title: 'Mira',
  description:
    'Organize seus estudos, acompanhe objetivos, cursos, leituras e sessões com consistência.',
  robots: 'noindex, nofollow',
}

function upsertHead<K extends 'meta' | 'link'>(
  selector: string,
  tag: K,
  attrs: Record<string, string>,
) {
  const el =
    document.querySelector(selector) ??
    document.head.appendChild(document.createElement(tag))
  Object.assign(el, attrs)
}

export function RouteMetadataLayout() {
  const { pathname } = useLocation()
  const matches = useMatches()

  useEffect(() => {
    const handle = [...matches].reverse().find((m) => m.handle)?.handle as
      | RouteMeta
      | undefined
    const meta = { ...DEFAULT_META, ...handle }

    document.title = meta.title
    upsertHead('meta[name="description"]', 'meta', {
      name: 'description',
      content: meta.description,
    })
    upsertHead('meta[name="robots"]', 'meta', {
      name: 'robots',
      content: meta.robots,
    })
    upsertHead('link[rel="canonical"]', 'link', {
      rel: 'canonical',
      href: `${window.location.origin}${pathname}`,
    })
  }, [matches, pathname])

  return <Outlet />
}
