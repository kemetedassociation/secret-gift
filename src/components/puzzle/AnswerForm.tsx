import { useId, useState, type FormEvent } from 'react'
import type { PuzzleApi } from './PuzzleShell'
import { GoldButton } from '../ui/GoldButton'

interface Props extends PuzzleApi {
  label: string
  placeholder: string
  inputMode?: 'numeric' | 'text'
  maxLength?: number
}

/** Champ de réponse + bouton VALIDER, partagé par les énigmes à saisie libre. */
export function AnswerForm({
  submit,
  status,
  clearError,
  label,
  placeholder,
  inputMode = 'text',
  maxLength = 12,
}: Props) {
  const [value, setValue] = useState('')
  const id = useId()

  const onSubmit = (e: FormEvent) => {
    e.preventDefault()
    submit(value)
  }

  return (
    <form onSubmit={onSubmit} className="flex flex-col gap-3 sm:flex-row" noValidate>
      <label htmlFor={id} className="sr-only">
        {label}
      </label>
      <input
        id={id}
        className="field flex-1"
        value={value}
        onChange={(e) => {
          setValue(inputMode === 'numeric' ? e.target.value.replace(/\D/g, '') : e.target.value)
          clearError()
        }}
        placeholder={placeholder}
        inputMode={inputMode}
        pattern={inputMode === 'numeric' ? '[0-9]*' : undefined}
        autoComplete="off"
        autoCorrect="off"
        autoCapitalize="characters"
        spellCheck={false}
        enterKeyHint="go"
        maxLength={maxLength}
        aria-invalid={status === 'error'}
      />
      <GoldButton type="submit" disabled={!value.trim()} className="sm:w-auto">
        Valider
      </GoldButton>
    </form>
  )
}
