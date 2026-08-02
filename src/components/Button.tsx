import { forwardRef, type ButtonHTMLAttributes, type ReactNode } from 'react'
import { Icon, type IconName } from './Icon'

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'yellow' | 'danger' | 'quiet'
  icon?: IconName
  children: ReactNode
}

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(function Button({ variant = 'secondary', icon, children, className = '', ...props }, ref) {
  return (
    <button ref={ref} className={`button button--${variant} ${className}`.trim()} {...props}>
      {icon ? <Icon name={icon} width={20} height={20} /> : null}
      <span>{children}</span>
    </button>
  )
})
