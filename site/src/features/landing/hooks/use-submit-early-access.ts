import { useMutation } from '@tanstack/react-query'

export interface SubmitEarlyAccessPayload {
  email: string
  studioName: string
  plan?: string
}

async function submitEarlyAccess(payload: SubmitEarlyAccessPayload): Promise<void> {
  const url = import.meta.env.VITE_EARLY_ACCESS_FORM_URL as string
  const response = await fetch(url, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Accept: 'application/json',
    },
    body: JSON.stringify(payload),
  })
  if (!response.ok) throw new Error('Error al enviar el formulario')
}

export function useSubmitEarlyAccess() {
  return useMutation({ mutationFn: submitEarlyAccess })
}
