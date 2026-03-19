import { motion } from 'framer-motion';
import { cn } from '@/lib/utils';

const CATEGORIES = [
  { key: undefined as string | undefined, label: 'All' },
  { key: 'WEDDING', label: 'Wedding' },
  { key: 'PRE_WEDDING', label: 'Pre-Wedding' },
  { key: 'PORTRAIT', label: 'Portrait' },
  { key: 'FASHION', label: 'Fashion' },
  { key: 'CORPORATE', label: 'Corporate' },
  { key: 'FOOD', label: 'Food' },
  { key: 'PRODUCT', label: 'Product' },
  { key: 'LIFESTYLE', label: 'Lifestyle' },
  { key: 'SANGEET', label: 'Sangeet' },
  { key: 'HALDI', label: 'Haldi' },
  { key: 'MEHENDI', label: 'Mehendi' },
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
