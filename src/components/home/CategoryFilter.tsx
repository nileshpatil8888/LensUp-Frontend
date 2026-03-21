import { motion } from 'framer-motion';
import { cn } from '@/lib/utils';
import { CATEGORIES as SHARED_CATEGORIES } from '@/constants';

const CATEGORIES = [
  { key: undefined as string | undefined, label: 'All' },
  ...SHARED_CATEGORIES.map(c => ({ key: c.value as string | undefined, label: c.label })),
];

interface CategoryFilterProps {
  selected?: string;
  onChange: (category?: string) => void;
}

export function CategoryFilter({ selected, onChange }: CategoryFilterProps) {
  return (
    <div className="relative w-full overflow-x-auto scrollbar-hide">
      <div className="flex items-center gap-2 pb-1">
        {CATEGORIES.map((cat) => {
          const isActive = selected === cat.key;
          return (
            <button
              key={cat.label}
              onClick={() => onChange(cat.key)}
              className={cn(
                'relative whitespace-nowrap rounded-full px-4 py-1.5 text-sm font-medium transition-colors',
                'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring',
                isActive
                  ? 'text-primary-foreground'
                  : 'text-muted-foreground hover:text-foreground hover:bg-accent',
              )}
            >
              {isActive && (
                <motion.div
                  layoutId="category-pill"
                  className="absolute inset-0 rounded-full bg-primary"
                  transition={{ type: 'spring', bounce: 0.2, duration: 0.4 }}
                />
              )}
              <span className="relative z-10">{cat.label}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
