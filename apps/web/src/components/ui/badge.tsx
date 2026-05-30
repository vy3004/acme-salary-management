type BadgeProps = {
  children: React.ReactNode
  tone?: 'default' | 'warning' | 'success' | 'danger'
}

export function Badge({ children, tone = 'default' }: BadgeProps) {
  const tones: Record<NonNullable<BadgeProps['tone']>, string> = {
    default: 'bg-neutral-100 text-neutral-800 border-neutral-200',
    warning: 'bg-amber-100 text-amber-800 border-amber-200',
    success: 'bg-emerald-100 text-emerald-800 border-emerald-200',
    danger: 'bg-red-100 text-red-800 border-red-200',
  }

  return (
    <span
      className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-medium ${tones[tone]}`}
    >
      {children}
    </span>
  )
}
