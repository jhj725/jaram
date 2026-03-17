interface BadgeProps {
  children: React.ReactNode;
  variant?: 'pink' | 'muted' | 'accent';
  className?: string;
}

export default function Badge({ children, variant = 'pink', className = '' }: BadgeProps) {
  const variants = {
    pink: 'bg-jaram-accent text-jaram-primary',
    muted: 'bg-gray-100 text-jaram-muted',
    accent: 'bg-jaram-highlight text-jaram-primary',
  };

  return (
    <span
      className={`
        inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium
        ${variants[variant]} ${className}
      `}
    >
      {children}
    </span>
  );
}
