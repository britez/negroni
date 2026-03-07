import { useMutation } from '@tanstack/react-query'
import { useNavigate } from 'react-router-dom'
import { useAuthStore } from '@/store/use-auth-store'

export function useLogout() {
  const navigate = useNavigate()

  const { mutate, isPending } = useMutation({
    // Logout is stateless — no backend endpoint (JWT). Local-only.
    mutationFn: () => Promise.resolve(),
    onSettled: () => {
      useAuthStore.getState().clearAuth()
      navigate('/login')
    },
  })

  return {
    logout: () => mutate(),
    isPending,
  }
}
