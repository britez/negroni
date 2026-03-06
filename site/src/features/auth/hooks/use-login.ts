import { useMutation } from '@tanstack/react-query'
import type { LoginFormValues } from '../schemas'

// TODO Fase 1: replace stub with POST /api/v1/auth/login via axios
async function loginStub(_payload: LoginFormValues): Promise<void> {
  // Fase 0: no-op — UI shows "Próximamente" message on success
}

export function useLogin() {
  return useMutation({ mutationFn: loginStub })
}
