import { HomePortal } from '@/components/HomePortal'

interface PlayPageProps {
  searchParams: Promise<{ p?: string | string[] }>
}

export default async function PlayPage({ searchParams }: PlayPageProps) {
  const params = await searchParams
  const raw = Array.isArray(params.p) ? params.p[0] : params.p

  return <HomePortal initialPlayerParam={raw} />
}
