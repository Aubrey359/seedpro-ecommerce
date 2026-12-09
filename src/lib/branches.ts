import { useEffect, useState } from 'react'

export type BranchMap = {
  default: string
  branches: string[]
  counties: Record<string, string>
}

// The ERP's branches and the counties each serves. Fetched once per visit.
let request: Promise<BranchMap> | null = null

function load(): Promise<BranchMap> {
  request ??= fetch('/api/branches', { signal: AbortSignal.timeout(8000) })
    .then((r) => (r.ok ? (r.json() as Promise<BranchMap>) : Promise.reject(new Error(String(r.status)))))
    .catch((err) => {
      request = null // try again next time
      throw err
    })
  return request
}

export function useBranchMap(enabled = true): {
  map: BranchMap | null
  failed: boolean
} {
  const [map, setMap] = useState<BranchMap | null>(null)
  const [failed, setFailed] = useState(false)
  useEffect(() => {
    if (!enabled || map) return
    let live = true
    setFailed(false)
    load()
      .then((m) => live && setMap(m))
      .catch(() => live && setFailed(true))
    return () => {
      live = false
    }
  }, [enabled, map])
  return { map, failed }
}

export function branchFor(map: BranchMap | null, county: string | null): string | null {
  if (!map || !county) return null
  return map.counties[county] ?? map.default
}
