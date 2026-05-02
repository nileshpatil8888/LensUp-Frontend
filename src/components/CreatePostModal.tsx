import { useState, useRef, useCallback } from 'react';
import { Plus, ImagePlus, X, Upload, Loader2, Link as LinkIcon } from 'lucide-react';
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
import { Progress } from '@/components/ui/progress';
import { useAuth } from '@/contexts/AuthContext';
import feedService from '@/services/feed.service';
import { cloudinaryService } from '@/services/cloudinary.service';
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
  const [uploading, setUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [previewUrl, setPreviewUrl] = useState('');
  const [dragOver, setDragOver] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const { user } = useAuth();
  const { toast } = useToast();

  // Only show for photographers
  if (user?.role !== 'PHOTOGRAPHER') {
    return null;
  }

  const handleFileUpload = async (file: File) => {
    // Show instant preview
    const preview = URL.createObjectURL(file);
    setPreviewUrl(preview);
    setUploading(true);
    setUploadProgress(0);

    try {
      const result = await cloudinaryService.uploadImage(file, setUploadProgress);
      setImageUrl(result.secureUrl);
      toast({ title: 'Image uploaded!' });
    } catch (error: any) {
      toast({
        title: 'Upload failed',
        description: error.message || 'Could not upload image',
        variant: 'destructive',
      });
      setPreviewUrl('');
    } finally {
      setUploading(false);
      URL.revokeObjectURL(preview);
    }
  };

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) handleFileUpload(file);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setDragOver(false);
    const file = e.dataTransfer.files?.[0];
    if (file && file.type.startsWith('image/')) {
      handleFileUpload(file);
    }
  }, []);

  const clearImage = () => {
    setImageUrl('');
    setPreviewUrl('');
  };

  const displayUrl = imageUrl || previewUrl;

  const handleSubmit = async () => {
    if (!imageUrl.trim()) {
      toast({
        title: 'Image required',
        description: 'Please upload an image',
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
      clearImage();
      setCaption('');
      setPrice('');
      setOpen(false);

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
          {/* Hidden file input */}
          <input
            ref={fileInputRef}
            type="file"
            accept=".jpg,.jpeg,.png,.webp,.gif"
            onChange={handleFileSelect}
            className="hidden"
          />

          <div className="space-y-2">
            <Label>Image *</Label>
            {displayUrl ? (
              <div className="relative mt-2">
                <img
                  src={displayUrl}
                  alt="Preview"
                  className="w-full h-48 object-cover rounded-md"
                />
                {uploading && (
                  <div className="absolute inset-0 flex flex-col items-center justify-center bg-black/50 rounded-md">
                    <Loader2 className="h-8 w-8 animate-spin text-white mb-2" />
                    <Progress value={uploadProgress} className="w-3/4 h-1.5" />
                  </div>
                )}
                {!uploading && (
                  <Button
                    variant="destructive"
                    size="icon"
                    className="absolute top-2 right-2 h-8 w-8"
                    onClick={clearImage}
                  >
                    <X size={16} />
                  </Button>
                )}
              </div>
            ) : cloudinaryService.isConfigured ? (
              <div
                onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
                onDragLeave={() => setDragOver(false)}
                onDrop={handleDrop}
                onClick={() => fileInputRef.current?.click()}
                className={`flex flex-col items-center justify-center h-48 rounded-md border-2 border-dashed cursor-pointer transition-colors ${
                  dragOver
                    ? 'border-primary bg-primary/5'
                    : 'border-border hover:border-primary/50 hover:bg-muted/50'
                }`}
              >
                <Upload className="h-10 w-10 text-muted-foreground mb-2" />
                <p className="text-sm font-body text-muted-foreground">
                  Drag & drop or click to upload
                </p>
                <p className="text-xs text-muted-foreground mt-1">
                  JPEG, PNG, WebP, GIF — max 10 MB
                </p>
              </div>
            ) : (
              <div className="space-y-2">
                <div className="flex items-center gap-2 rounded-md border border-amber-500/30 bg-amber-500/5 px-3 py-2 text-xs text-amber-600 font-body">
                  <LinkIcon className="h-3.5 w-3.5 shrink-0" />
                  Paste a public image URL (Cloudinary upload not configured)
                </div>
                <Input
                  placeholder="https://example.com/my-photo.jpg"
                  value={imageUrl}
                  onChange={(e) => {
                    setImageUrl(e.target.value);
                    setPreviewUrl(e.target.value);
                  }}
                  className="font-body"
                />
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
          <Button onClick={handleSubmit} disabled={submitting || uploading || !imageUrl}>
            {submitting ? 'Creating...' : 'Create Post'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
