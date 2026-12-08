import { useId, type ComponentProps, type ReactNode } from 'react'
import { Search } from 'lucide-react'

type FieldProps = { label: string; error?: string }
type Shared = FieldProps & { id?: string; required?: boolean; 'aria-describedby'?: string }

function useField(props: Shared) {
  const generated = useId()
  const id = props.id ?? generated
  const description = [props['aria-describedby'], props.error && id + '-error'].filter(Boolean).join(' ')
  return { id, 'aria-invalid': props.error ? true : undefined, 'aria-describedby': description || undefined }
}

function Field({ id, label, error, required, children }: Shared & { children: ReactNode }) {
  return (
    <div className="min-w-0 space-y-1">
      <label htmlFor={id} className="block text-sm font-semibold">{label}{required && ' *'}</label>
      {children}
      {error && <p id={id + '-error'} className="text-sm text-danger-ink">{error}</p>}
    </div>
  )
}

type InputProps = FieldProps & ComponentProps<'input'>

export function Input({ label, error, className = '', ...props }: InputProps) {
  const field = useField({ ...props, label, error })
  return (
    <Field id={field.id} label={label} error={error} required={props.required}>
      <input {...props} {...field} className={`field-control ${className}`} />
    </Field>
  )
}

export function SearchInput(props: InputProps) {
  return (
    <div className="relative">
      <Input {...props} type="search" className={`pl-10 ${props.className ?? ''}`} />
      <Search size={16} aria-hidden="true" className="pointer-events-none absolute top-[2.45rem] left-3 text-muted" />
    </div>
  )
}

export function Select({ label, error, className = '', children, ...props }: FieldProps & ComponentProps<'select'>) {
  const field = useField({ ...props, label, error })
  return (
    <Field id={field.id} label={label} error={error} required={props.required}>
      <select {...props} {...field} className={`field-control ${className}`}>{children}</select>
    </Field>
  )
}

export function Textarea({ label, error, className = '', ...props }: FieldProps & ComponentProps<'textarea'>) {
  const field = useField({ ...props, label, error })
  return (
    <Field id={field.id} label={label} error={error} required={props.required}>
      <textarea rows={3} {...props} {...field} className={`field-control ${className}`} />
    </Field>
  )
}

export function Checkbox({ label, error, className = '', ...props }: InputProps) {
  const field = useField({ ...props, label, error })
  return (
    <div>
      <label className="flex min-h-11 items-center gap-2 text-sm" htmlFor={field.id}>
        <input {...props} {...field} type="checkbox" className={`size-5 accent-brand focus-visible:outline-2 disabled:opacity-60 ${className}`} />
        {label}{props.required && ' *'}
      </label>
      {error && <p id={field.id + '-error'} className="text-sm text-danger-ink">{error}</p>}
    </div>
  )
}
