import { useState } from 'react';
import { Share2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { useToast } from '@/hooks/use-toast';

interface ShareButtonProps {
  onShare: () => Promise<void>;
  shareUrl: string;
  title?: string;
}

export function ShareButton({ onShare, shareUrl, title = 'Check this out!' }: ShareButtonProps) {
  const [loading, setLoading] = useState(false);
  const { toast } = useToast();

  const handleShare = async (method: 'copy' | 'native' | 'track') => {
    setLoading(true);
    try {
      if (method === 'copy') {
        await navigator.clipboard.writeText(shareUrl);
        toast({
          title: 'Link copied!',
          description: 'Share link has been copied to clipboard',
        });
      } else if (method === 'native' && navigator.share) {
        await navigator.share({
          title: title,
          url: shareUrl,
        });
      }
      
      // Track share on backend
      await onShare();
    } catch (error) {
      console.error('Failed to share:', error);
      toast({
        title: 'Share failed',
        description: 'Could not share content',
        variant: 'destructive',
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" size="icon" className="h-10 w-10" disabled={loading}>
          <Share2 size={20} />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end">
        <DropdownMenuItem onClick={() => handleShare('copy')}>
          Copy Link
        </DropdownMenuItem>
        {navigator.share && (
          <DropdownMenuItem onClick={() => handleShare('native')}>
            Share via...
          </DropdownMenuItem>
        )}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
