import { useState } from 'react';
import { Heart } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

interface LikeButtonProps {
  isLiked: boolean;
  likesCount: number;
  onLike: () => Promise<void>;
  onUnlike: () => Promise<void>;
  size?: 'sm' | 'md' | 'lg';
}

export function LikeButton({ isLiked, likesCount, onLike, onUnlike, size = 'md' }: LikeButtonProps) {
  const [loading, setLoading] = useState(false);
  const [liked, setLiked] = useState(isLiked);
  const [count, setCount] = useState(likesCount);

  const handleToggleLike = async () => {
    if (loading) return;

    setLoading(true);
    const previousLiked = liked;
    const previousCount = count;

    // Optimistic update
    setLiked(!liked);
    setCount(liked ? count - 1 : count + 1);

    try {
      if (liked) {
        await onUnlike();
      } else {
        await onLike();
      }
    } catch (error) {
      // Revert on error
      setLiked(previousLiked);
      setCount(previousCount);
      console.error('Failed to toggle like:', error);
    } finally {
      setLoading(false);
    }
  };

  const sizeClasses = {
    sm: 'h-8 w-8',
    md: 'h-10 w-10',
    lg: 'h-12 w-12'
  };

  const iconSizes = {
    sm: 16,
    md: 20,
    lg: 24
  };

  return (
    <div className="flex items-center gap-2">
      <Button
        variant="ghost"
        size="icon"
        className={cn(
          sizeClasses[size],
          'transition-all duration-200',
          liked && 'text-red-500 hover:text-red-600'
        )}
        onClick={handleToggleLike}
        disabled={loading}
      >
        <Heart
          size={iconSizes[size]}
          className={cn(
            'transition-all',
            liked && 'fill-current'
          )}
        />
      </Button>
      {count > 0 && (
        <span className="text-sm text-muted-foreground">{count}</span>
      )}
    </div>
  );
}
