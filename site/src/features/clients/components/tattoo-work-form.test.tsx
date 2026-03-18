import { describe, it, expect, vi } from 'vitest'
import { screen, waitFor, fireEvent, act } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { renderWithProviders } from '@/test/render-with-providers'
import { TattooWorkForm } from './tattoo-work-form'

function renderForm(
  overrides: Partial<Parameters<typeof TattooWorkForm>[0]> = {},
) {
  const defaults = {
    isPending: false,
    apiError: null,
    onSubmit: vi.fn(),
    onCancel: vi.fn(),
  }
  return renderWithProviders(<TattooWorkForm {...defaults} {...overrides} />)
}

describe('TattooWorkForm', () => {
  // TC UI-6
  it('calls onSubmit with form values when description is valid', async () => {
    const onSubmit = vi.fn()
    const user = userEvent.setup()
    renderForm({ onSubmit })

    const descriptionField = screen.getByLabelText(/qué quiere tatuar/i)
    await user.clear(descriptionField)
    await user.type(descriptionField, 'Dragon sleeve con dragón japonés')

    // Click submit button
    await user.click(screen.getByRole('button', { name: /Registrar trabajo/i }))

    await waitFor(
      () => expect(onSubmit).toHaveBeenCalledTimes(1),
      { timeout: 3000 },
    )
  })

  // TC UI-7
  it('does not call onSubmit and shows validation error when description is too short', async () => {
    const onSubmit = vi.fn()
    const user = userEvent.setup()
    renderForm({ onSubmit })

    const descriptionField = screen.getByLabelText(/qué quiere tatuar/i)
    await user.click(descriptionField)
    await user.type(descriptionField, 'Hi')
    await user.click(screen.getByRole('button', { name: /Registrar trabajo/i }))

    await waitFor(() =>
      expect(
        screen.getByText('Describí el trabajo (mín. 5 caracteres)'),
      ).toBeInTheDocument(),
    )
    expect(onSubmit).not.toHaveBeenCalled()
  })

  // TC UI-8
  it('disables all inputs and submit when isPending is true', () => {
    renderForm({ isPending: true })

    const textboxes = screen.getAllByRole('textbox')
    textboxes.forEach((input) => {
      expect(input).toBeDisabled()
    })

    const selects = screen.getAllByRole('combobox')
    selects.forEach((select) => {
      expect(select).toBeDisabled()
    })

    const spinbuttons = screen.queryAllByRole('spinbutton')
    spinbuttons.forEach((input) => {
      expect(input).toBeDisabled()
    })

    expect(screen.getByRole('button', { name: /Registrando/i })).toBeDisabled()
  })

  it('does not show artistId field when showArtistSelector is false', () => {
    renderForm({ showArtistSelector: false })
    expect(
      screen.queryByLabelText(/artista asignado/i),
    ).not.toBeInTheDocument()
  })

  it('shows artistId field when showArtistSelector is true', () => {
    renderForm({ showArtistSelector: true })
    expect(screen.getByLabelText(/artista asignado/i)).toBeInTheDocument()
  })
})
