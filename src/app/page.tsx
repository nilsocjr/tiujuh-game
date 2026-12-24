import { HomePortal } from '@/components/HomePortal'

interface HomePageProps {
  searchParams: Promise<{ p?: string | string[] }>
}

export default async function HomePage({ searchParams }: HomePageProps) {
  const params = await searchParams
  const raw = Array.isArray(params.p) ? params.p[0] : params.p

  return <HomePortal initialPlayerParam={raw} />
}
