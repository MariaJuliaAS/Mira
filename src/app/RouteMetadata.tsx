import { useEffect } from 'react'
import { Outlet, useLocation } from 'react-router-dom'

interface RouteMeta {
  title: string
  description: string
  robots: 'index, follow' | 'noindex, nofollow'
}

const DEFAULT_META: RouteMeta = {
  title: 'Mira — Assistente pessoal de estudos',
  description:
    'Organize seus estudos, acompanhe objetivos, cursos, leituras e sessões com consistência.',
  robots: 'noindex, nofollow',
}

function getRouteMeta(pathname: string): RouteMeta {
  if (pathname === '/login') {
    return {
      title: 'Entrar — Mira',
      description:
        'Acesse sua conta na Mira para acompanhar objetivos, cursos, leituras e sessões de estudo.',
      robots: 'index, follow',
    }
  }
  if (pathname === '/signup') {
    return {
      title: 'Criar conta — Mira',
      description:
        'Crie sua conta gratuita na Mira e organize seus estudos com consistência.',
      robots: 'index, follow',
    }
  }
  if (pathname === '/verificar-email' || pathname === '/auth/callback') {
    return { ...DEFAULT_META, title: 'Verificação de e-mail — Mira' }
  }
  if (pathname === '/onboarding') {
    return { ...DEFAULT_META, title: 'Primeiros passos — Mira' }
  }
  if (pathname === '/dashboard') {
    return { ...DEFAULT_META, title: 'Dashboard — Mira' }
  }
  if (pathname.startsWith('/objetivos')) {
    return { ...DEFAULT_META, title: 'Objetivos — Mira' }
  }
  if (pathname.startsWith('/cursos')) {
    return { ...DEFAULT_META, title: 'Cursos — Mira' }
  }
  if (pathname.startsWith('/biblioteca')) {
    return { ...DEFAULT_META, title: 'Biblioteca — Mira' }
  }
  if (pathname.startsWith('/planejamento')) {
    return { ...DEFAULT_META, title: 'Planejamento — Mira' }
  }
  if (pathname === '/sessoes/nova') {
    return { ...DEFAULT_META, title: 'Nova sessão de estudo — Mira' }
  }
  if (pathname.startsWith('/sessoes')) {
    return { ...DEFAULT_META, title: 'Sessões — Mira' }
  }
  if (pathname.startsWith('/progresso')) {
    return { ...DEFAULT_META, title: 'Progresso — Mira' }
  }
  if (pathname.startsWith('/perfil')) {
    return { ...DEFAULT_META, title: 'Perfil e configurações — Mira' }
  }
  return DEFAULT_META
}

function upsertMetaTag(name: string, content: string) {
  let tag = document.querySelector<HTMLMetaElement>(`meta[name="${name}"]`)
  if (!tag) {
    tag = document.createElement('meta')
    tag.name = name
    document.head.appendChild(tag)
  }
  tag.content = content
}

function upsertCanonical(href: string) {
  let link = document.querySelector<HTMLLinkElement>('link[rel="canonical"]')
  if (!link) {
    link = document.createElement('link')
    link.rel = 'canonical'
    document.head.appendChild(link)
  }
  link.href = href
}

export function RouteMetadataLayout() {
  const { pathname } = useLocation()

  useEffect(() => {
    const meta = getRouteMeta(pathname)
    document.title = meta.title
    upsertMetaTag('description', meta.description)
    upsertMetaTag('robots', meta.robots)
    upsertCanonical(`${window.location.origin}${pathname}`)
  }, [pathname])

  return <Outlet />
}
