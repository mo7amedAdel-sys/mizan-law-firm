import { forwardRef, InputHTMLAttributes, SelectHTMLAttributes, TextareaHTMLAttributes } from 'react'
import { cn } from '@/lib/utils'

type FieldWrapperProps = {
  label: string
  htmlFor: string
  error?: string
  required?: boolean
  children: React.ReactNode
}

export function FieldWrapper({ label, htmlFor, error, required, children }: FieldWrapperProps) {
  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={htmlFor} className="text-sm font-medium text-ink">
        {label} {required && <span className="text-goldDark">*</span>}
      </label>
      {children}
      {error && (
        <p role="alert" className="text-sm text-red-600">
          {error}
        </p>
      )}
    </div>
  )
}

const fieldClasses =
  'w-full rounded-sm border border-line bg-white px-4 py-2.5 text-ink placeholder:text-muted focus:border-goldDark focus:outline-none focus:ring-1 focus:ring-goldDark transition-colors'

// forwardRef is required: react-hook-form's register() hands each field a ref
// to read its value. Without it the form state stays empty and zod reports "Required".
export const TextInput = forwardRef<HTMLInputElement, InputHTMLAttributes<HTMLInputElement> & { hasError?: boolean }>(
  function TextInput({ hasError, className, ...rest }, ref) {
    return <input ref={ref} className={cn(fieldClasses, hasError && 'border-red-500', className)} {...rest} />
  }
)

export const TextArea = forwardRef<HTMLTextAreaElement, TextareaHTMLAttributes<HTMLTextAreaElement> & { hasError?: boolean }>(
  function TextArea({ hasError, className, ...rest }, ref) {
    return (
      <textarea ref={ref} className={cn(fieldClasses, 'min-h-[140px] resize-y', hasError && 'border-red-500', className)} {...rest} />
    )
  }
)

export const SelectInput = forwardRef<HTMLSelectElement, SelectHTMLAttributes<HTMLSelectElement> & { hasError?: boolean }>(
  function SelectInput({ hasError, className, children, ...rest }, ref) {
    return (
      <select ref={ref} className={cn(fieldClasses, hasError && 'border-red-500', className)} {...rest}>
        {children}
      </select>
    )
  }
)
