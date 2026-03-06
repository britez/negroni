import { useMutation } from '@tanstack/react-query'
import type { RegisterFormValues } from '../schemas'

export interface RegisterPayload extends Omit<RegisterFormValues, 'acceptTerms'> {
  acceptTerms: true
}

// TODO Fase 1: replace stub with POST /api/v1/auth/register via axios
async function registerStub(_payload: RegisterPayload): Promise<void> {
  // Fase 0: no-op — UI shows "¡Gracias!" message on success
}

export function useRegister() {
  return useMutation({ mutationFn: registerStub })
}
