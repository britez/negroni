import { useMutation } from '@tanstack/react-query'
import type { LoginFormValues, RegisterFormValues } from '../schemas'

// TODO Fase 1: replace stubs with real API calls via axios
// login  → POST /api/v1/auth/login
// register → POST /api/v1/auth/register

async function loginStub(_payload: LoginFormValues): Promise<void> {}

async function registerStub(_payload: RegisterFormValues): Promise<void> {}

export function useAuth() {
  const login = useMutation({ mutationFn: loginStub })
  const register = useMutation({ mutationFn: registerStub })
  return { login, register }
}
