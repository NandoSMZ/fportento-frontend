import { cn } from '@/lib/utils';

interface BadgeProps {
  children: React.ReactNode;
  variant?: 'default' | 'success' | 'danger' | 'warning' | 'secondary';
  className?: string;
}

export function Badge({ children, variant = 'default', className }: BadgeProps) {
  const variants = {
    default: 'bg-[var(--bg-elevated)] text-[var(--text-secondary)] border border-[var(--border)]',
    success: 'bg-[#1a3d2b] text-[var(--accent-secondary)] border border-[#2a5c40]',
    danger: 'bg-[#3d1a1b] text-[var(--accent-danger)] border border-[#5c2a2b]',
    warning: 'bg-[#3d2e1a] text-[var(--accent-primary)] border border-[#5c461a]',
    secondary: 'bg-[var(--bg-elevated)] text-[var(--text-primary)] border border-[var(--border)]',
  };

  return (
    <span
      className={cn(
        'inline-flex items-center rounded-md px-2 py-0.5 text-xs font-medium',
        variants[variant],
        className,
      )}
    >
      {children}
    </span>
  );
}
