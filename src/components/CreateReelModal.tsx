import { useState, useRef, useCallback } from 'react';
import { Plus, X, Upload, Loader2, Link as LinkIcon } from 'lucide-react';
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
import reelService from '@/services/reel.service';
import { cloudinaryService } from '@/services/cloudinary.service';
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
  const [uploading, setUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [previewUrl, setPreviewUrl] = useState('');
  const [dragOver, setDragOver] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const { user } = useAuth();
  const { toast } = useToast();

  // Only show for photographers — renders nothing for clients/guests
  if (user?.role !== 'PHOTOGRAPHER') {
    return null;
  }

  const handleFileUpload = async (file: File) => {
    const preview = URL.createObjectURL(file);
    setPreviewUrl(preview);
    setUploading(true);
    setUploadProgress(0);

    try {
      const result = await cloudinaryService.uploadVideo(file, setUploadProgress);
      setMediaUrl(result.secureUrl);
      toast({ title: 'Video uploaded!' });
    } catch (error: any) {
      toast({
        title: 'Upload failed',
        description: error.message || 'Could not upload video',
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
    if (file && file.type.startsWith('video/')) {
      handleFileUpload(file);
    }
  }, []);

  const clearMedia = () => {
    setMediaUrl('');
    setPreviewUrl('');
  };

  const displayUrl = mediaUrl || previewUrl;

  const handleSubmit = async () => {
    if (!mediaUrl.trim()) {
      toast({
        title: 'Video required',
        description: 'Please upload a video',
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
      clearMedia();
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
          {/* Hidden file input */}
          <input
            ref={fileInputRef}
            type="file"
            accept=".mp4,.webm,.mov"
            onChange={handleFileSelect}
            className="hidden"
          />

          <div className="space-y-2">
            <Label>Video *</Label>
            {displayUrl ? (
              <div className="relative mt-2 rounded-md overflow-hidden border border-border">
                <video
                  src={displayUrl}
                  className="w-full h-48 object-cover"
                  muted
                  playsInline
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
                    onClick={clearMedia}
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
                  MP4, WebM, MOV — max 100 MB
                </p>
              </div>
            ) : (
              <div className="space-y-2">
                <div className="flex items-center gap-2 rounded-md border border-amber-500/30 bg-amber-500/5 px-3 py-2 text-xs text-amber-600 font-body">
                  <LinkIcon className="h-3.5 w-3.5 shrink-0" />
                  Paste a public video URL (Cloudinary upload not configured)
                </div>
                <input
                  type="url"
                  placeholder="https://example.com/my-video.mp4"
                  value={mediaUrl}
                  onChange={(e) => {
                    setMediaUrl(e.target.value);
                    setPreviewUrl(e.target.value);
                  }}
                  className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm font-body ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                />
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
          <Button onClick={handleSubmit} disabled={submitting || uploading || !mediaUrl}>
            {submitting ? 'Creating...' : 'Create Reel'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
