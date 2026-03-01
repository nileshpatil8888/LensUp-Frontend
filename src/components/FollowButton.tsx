import { useState } from 'react';
import { UserPlus, UserMinus } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

interface FollowButtonProps {
  isFollowing: boolean;
  onFollow: () => Promise<void>;
  onUnfollow: () => Promise<void>;
  variant?: 'default' | 'outline' | 'ghost';
  size?: 'sm' | 'default' | 'lg';
  className?: string;
}

export function FollowButton({
  isFollowing,
  onFollow,
  onUnfollow,
  variant = 'default',
  size = 'default',
  className
}: FollowButtonProps) {
  const [loading, setLoading] = useState(false);
  const [following, setFollowing] = useState(isFollowing);

  const handleToggleFollow = async () => {
    if (loading) return;

    setLoading(true);
    const previousFollowing = following;

    // Optimistic update
    setFollowing(!following);

    try {
      if (following) {
        await onUnfollow();
      } else {
        await onFollow();
      }
    } catch (error) {
      // Revert on error
      setFollowing(previousFollowing);
      console.error('Failed to toggle follow:', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Button
      variant={following ? 'outline' : variant}
      size={size}
      onClick={handleToggleFollow}
      disabled={loading}
      className={cn('min-w-[100px]', className)}
    >
      {following ? (
        <>
          <UserMinus className="mr-2 h-4 w-4" />
          Unfollow
        </>
      ) : (
        <>
          <UserPlus className="mr-2 h-4 w-4" />
          Follow
        </>
      )}
    </Button>
  );
}
