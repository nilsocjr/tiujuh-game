import { TreasureMapView } from '@/components/TreasureMapView'

interface MapaPageProps {
  searchParams: Promise<{ p?: string | string[] }>
}

export default async function MapaPage({ searchParams }: MapaPageProps) {
  const params = await searchParams
  const raw = Array.isArray(params.p) ? params.p[0] : params.p

  return <TreasureMapView playerParam={raw} />
}
