import { useQuery } from '@tanstack/react-query'
import { useState, useMemo } from 'react'
import { api } from '@/lib/axios'
import type { Client } from '@/types/client'

export function useClients(studioId: string) {
  const [searchTerm, setSearchTerm] = useState('')

  const query = useQuery({
    queryKey: ['clients', studioId],
    queryFn: async () => {
      const r = await api.get<{ data: Client[] }>(`/studios/${studioId}/clients`)
      return r.data.data
    },
    enabled: Boolean(studioId),
  })

  const filteredClients = useMemo(() => {
    const list = query.data ?? []
    if (!searchTerm.trim()) return list
    const term = searchTerm.toLowerCase()
    return list.filter(
      (c) =>
        c.fullName.toLowerCase().includes(term) ||
        (c.email?.toLowerCase().includes(term) ?? false),
    )
  }, [query.data, searchTerm])

  return {
    ...query,
    searchTerm,
    setSearchTerm,
    filteredClients,
  }
}
