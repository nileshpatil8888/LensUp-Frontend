import { useState } from 'react';
import { Plus, ImagePlus, X } from 'lucide-react';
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
import feedService from '@/services/feed.service';
import { useToast } from '@/hooks/use-toast';

interface CreatePostModalProps {
  onPostCreated?: () => void;
}

export function CreatePostModal({ onPostCreated }: CreatePostModalProps) {
  const [open, setOpen] = useState(false);
  const [imageUrl, setImageUrl] = useState('');
  const [caption, setCaption] = useState('');
  const [price, setPrice] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const { user } = useAuth();
  const { toast } = useToast();

  // Only show for photographers
  if (user?.role !== 'PHOTOGRAPHER') {
    return null;
  }

  const handleSubmit = async () => {
    if (!imageUrl.trim()) {
      toast({
        title: 'Image required',
        description: 'Please provide an image URL',
        variant: 'destructive',
      });
      return;
    }

    setSubmitting(true);
    try {
      await feedService.createPost({
        userId: user.userId,
        imageUrl,
        caption: caption.trim() || undefined,
        price: price ? parseFloat(price) : undefined,
      });

      toast({
        title: 'Post created!',
        description: 'Your post has been published successfully',
      });

      // Reset form
      setImageUrl('');
      setCaption('');
      setPrice('');
      setOpen(false);

      // Trigger refresh
      onPostCreated?.();
    } catch (error: any) {
      console.error('Failed to create post:', error);
      const isForbidden = error?.response?.status === 403 || error?.isForbidden;
      toast({
        title: isForbidden ? 'Access Denied' : 'Failed to create post',
        description: isForbidden
          ? 'Only photographers can create posts. Please sign in with a photographer account.'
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
          <DialogTitle>Create New Post</DialogTitle>
          <DialogDescription>
            Share your photography work with your followers
          </DialogDescription>
        </DialogHeader>
        
        <div className="space-y-4 py-4">
          <div className="space-y-2">
            <Label htmlFor="imageUrl">Image URL *</Label>
            <div className="flex gap-2">
              <Input
                id="imageUrl"
                placeholder="https://example.com/image.jpg"
                value={imageUrl}
                onChange={(e) => setImageUrl(e.target.value)}
              />
              <Button variant="outline" size="icon" type="button">
                <ImagePlus size={18} />
              </Button>
            </div>
            {imageUrl && (
              <div className="relative mt-2">
                <img
                  src={imageUrl}
                  alt="Preview"
                  className="w-full h-48 object-cover rounded-md"
                  onError={() => setImageUrl('')}
                />
                <Button
                  variant="destructive"
                  size="icon"
                  className="absolute top-2 right-2 h-8 w-8"
                  onClick={() => setImageUrl('')}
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
              placeholder="Write a caption for your post..."
              value={caption}
              onChange={(e) => setCaption(e.target.value)}
              rows={3}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="price">Price (optional)</Label>
            <Input
              id="price"
              type="number"
              step="0.01"
              placeholder="0.00"
              value={price}
              onChange={(e) => setPrice(e.target.value)}
            />
          </div>
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={() => setOpen(false)}>
            Cancel
          </Button>
          <Button onClick={handleSubmit} disabled={submitting || !imageUrl}>
            {submitting ? 'Creating...' : 'Create Post'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
