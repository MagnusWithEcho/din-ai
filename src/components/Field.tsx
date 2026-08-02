import { useId, type TextareaHTMLAttributes } from 'react'

interface FieldProps extends TextareaHTMLAttributes<HTMLTextAreaElement> {
  label: string
  hint?: string
}

export function Field({ label, hint, id, className = '', ...props }: FieldProps) {
  const generatedId = useId()
  const fieldId = id ?? generatedId
  const hintId = hint ? `${fieldId}-hint` : undefined
  return (
    <label className={`field ${className}`.trim()} htmlFor={fieldId}>
      <span className="field__label">{label}</span>
      {hint ? <span className="field__hint" id={hintId}>{hint}</span> : null}
      <textarea id={fieldId} aria-describedby={hintId} {...props} />
    </label>
  )
}
