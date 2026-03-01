import { useState } from 'react';
import { Plus, Film, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { useAuth } from '@/contexts/AuthContext';
import reelService from '@/services/reel.service';
import { useToast } from '@/hooks/use-toast';

interface CreateReelModalProps {
  onReelCreated?: () => void;
}

export function CreateReelModal({ onReelCreated }: CreateReelModalProps) {
  const [open, setOpen] = useState(false);
  const [mediaUrl, setMediaUrl] = useState('');
  const [caption, setCaption] = useState('');
  const [audioName, setAudioName] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const { user } = useAuth();
  const { toast } = useToast();

  // Only show for photographers — renders nothing for clients/guests
  if (user?.role !== 'PHOTOGRAPHER') {
    return null;
  }

  const handleSubmit = async () => {
    if (!mediaUrl.trim()) {
      toast({
        title: 'Media required',
        description: 'Please provide a video/media URL',
        variant: 'destructive',
      });
      return;
    }

    setSubmitting(true);
    try {
      await reelService.createReel({
        photographerId: String(user.userId),
        mediaUrl,
        caption: caption.trim() || undefined,
        audioName: audioName.trim() || undefined,
        photographerName: `${user.firstName} ${user.lastName}`,
      });

      toast({
        title: 'Reel created!',
        description: 'Your reel has been published successfully',
      });

      // Reset form
      setMediaUrl('');
      setCaption('');
      setAudioName('');
      setOpen(false);

      onReelCreated?.();
    } catch (error: any) {
      console.error('Failed to create reel:', error);
      const isForbidden = error?.response?.status === 403 || error?.isForbidden;
      toast({
        title: isForbidden ? 'Access Denied' : 'Failed to create reel',
        description: isForbidden
          ? 'Only photographers can create reels. Please sign in with a photographer account.'
          : 'Something went wrong. Please try again.',
        variant: 'destructive',
      });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button className="fixed bottom-6 right-6 rounded-full h-14 w-14 shadow-lg z-50">
          <Plus size={24} />
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle>Create New Reel</DialogTitle>
          <DialogDescription>
            Share a short video or photo reel with your audience
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4 py-4">
          <div className="space-y-2">
            <Label htmlFor="mediaUrl">Video / Media URL *</Label>
            <div className="flex gap-2">
              <Input
                id="mediaUrl"
                placeholder="https://example.com/video.mp4"
                value={mediaUrl}
                onChange={(e) => setMediaUrl(e.target.value)}
              />
              <Button variant="outline" size="icon" type="button">
                <Film size={18} />
              </Button>
            </div>
            {mediaUrl && (
              <div className="relative mt-2 rounded-md overflow-hidden border border-border">
                <img
                  src={mediaUrl}
                  alt="Preview"
                  className="w-full h-48 object-cover"
                  onError={(e) => {
                    // If not an image, show placeholder
                    (e.target as HTMLImageElement).src =
                      'https://placehold.co/400x300/1a1a2e/ffffff?text=Video+Reel';
                  }}
                />
                <Button
                  variant="destructive"
                  size="icon"
                  className="absolute top-2 right-2 h-8 w-8"
                  onClick={() => setMediaUrl('')}
                >
                  <X size={16} />
                </Button>
              </div>
            )}
          </div>

          <div className="space-y-2">
            <Label htmlFor="caption">Caption</Label>
            <Textarea
              id="caption"
              placeholder="Write a caption for your reel..."
              value={caption}
              onChange={(e) => setCaption(e.target.value)}
              rows={3}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="audioName">Audio / Song Name (optional)</Label>
            <Input
              id="audioName"
              placeholder="Original Audio"
              value={audioName}
              onChange={(e) => setAudioName(e.target.value)}
            />
          </div>
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={() => setOpen(false)}>
            Cancel
          </Button>
          <Button onClick={handleSubmit} disabled={submitting || !mediaUrl}>
            {submitting ? 'Creating...' : 'Create Reel'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
