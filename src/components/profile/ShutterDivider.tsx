import { cn } from '@/lib/utils';

/* ════════════════════════════════════════════════════════════════════════════
   ShutterDivider — Camera shutter-blade section divider
   ════════════════════════════════════════════════════════════════════════ */

interface ShutterDividerProps {
  className?: string;
}

export function ShutterDivider({ className }: ShutterDividerProps) {
  return (
    <div className={cn('relative flex items-center justify-center py-4', className)}>
      {/* Left line */}
      <div className="flex-1 h-px bg-gradient-to-r from-transparent via-border to-amber-500/30" />
      
      {/* Center shutter icon */}
      <div className="mx-4 relative">
        <svg
          viewBox="0 0 24 24"
          className="h-6 w-6 text-amber-500/50"
          fill="none"
          stroke="currentColor"
          strokeWidth={1.5}
        >
          <circle cx="12" cy="12" r="10" />
          <circle cx="12" cy="12" r="4" />
          <path d="M12 2v4M12 18v4M2 12h4M18 12h4M4.93 4.93l2.83 2.83M16.24 16.24l2.83 2.83M4.93 19.07l2.83-2.83M16.24 7.76l2.83-2.83" strokeOpacity={0.4} />
        </svg>
      </div>
      
      {/* Right line */}
      <div className="flex-1 h-px bg-gradient-to-l from-transparent via-border to-amber-500/30" />
    </div>
  );
}
