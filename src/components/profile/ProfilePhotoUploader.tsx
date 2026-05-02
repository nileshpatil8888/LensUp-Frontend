import { useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Camera, Upload, Trash2, Loader2, X, Link as LinkIcon } from 'lucide-react';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Progress } from '@/components/ui/progress';
import { useProfilePhoto } from '@/hooks/useProfilePhoto';
import { cloudinaryService } from '@/services/cloudinary.service';
import { cn } from '@/lib/utils';

/* ════════════════════════════════════════════════════════════════════════════
   Profile Photo Uploader
   Circular avatar with upload / change / remove actions + progress indicator
   ════════════════════════════════════════════════════════════════════════ */

interface ProfilePhotoUploaderProps {
  currentUrl?: string;
  initials: string;
  size?: 'sm' | 'md' | 'lg' | 'xl';
  editable?: boolean;
  onPhotoChange?: (url: string | null) => void;
  className?: string;
}

const SIZE_MAP = {
  sm: 'h-16 w-16',
  md: 'h-24 w-24',
  lg: 'h-32 w-32',
  xl: 'h-40 w-40',
};

const TEXT_MAP = {
  sm: 'text-lg',
  md: 'text-2xl',
  lg: 'text-3xl',
  xl: 'text-4xl',
};

export function ProfilePhotoUploader({
  currentUrl,
  initials,
  size = 'lg',
  editable = true,
  onPhotoChange,
  className,
}: ProfilePhotoUploaderProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const { uploadPhoto, removePhoto, isUploading, uploadProgress } = useProfilePhoto();
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [urlInputOpen, setUrlInputOpen] = useState(false);
  const [urlValue, setUrlValue] = useState('');

  const displayUrl = previewUrl || currentUrl;

  const handleFileSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Show instant preview
    const preview = URL.createObjectURL(file);
    setPreviewUrl(preview);

    const result = await uploadPhoto(file);
    if (result) {
      onPhotoChange?.(result.url);
    } else {
      // Revert preview on failure
      setPreviewUrl(null);
    }

    // Cleanup preview URL
    URL.revokeObjectURL(preview);
    // Reset input so same file can be re-selected
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const handleRemove = async () => {
    await removePhoto();
    setPreviewUrl(null);
    onPhotoChange?.(null);
  };

  const triggerUpload = () => fileInputRef.current?.click();

  const handleUrlSubmit = async () => {
    const url = urlValue.trim();
    if (!url) return;
    // Import userProfileService locally to avoid circular imports
    const { userProfileService } = await import('@/services/user-profile.service');
    try {
      await userProfileService.updateMyProfile({ avatarUrl: url });
      setPreviewUrl(url);
      onPhotoChange?.(url);
      setUrlInputOpen(false);
      setUrlValue('');
    } catch {
      // ignore — parent handles toasts
    }
  };

  return (
    <div className={cn('relative inline-block', className)}>
      {/* Hidden file input */}
      <input
        ref={fileInputRef}
        type="file"
        accept=".jpg,.jpeg,.png,.webp"
        onChange={handleFileSelect}
        className="hidden"
        aria-label="Upload profile photo"
      />

      {editable ? (
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <button
              className="group relative cursor-pointer rounded-full focus:outline-none focus-visible:ring-2 focus-visible:ring-primary  focus-visible:ring-offset-2 focus-visible:ring-offset-background"
              disabled={isUploading}
            >
              <Avatar
                className={cn(
                  SIZE_MAP[size],
                  'ring-4 ring-background shadow-xl transition-all duration-500 group-hover:scale-105 group-hover:shadow-amber-500/20 group-hover:ring-amber-500/30'
                )}
              >
                <AvatarImage src={displayUrl} className="object-cover" />
                <AvatarFallback
                  className={cn(
                    'bg-gradient-to-br from-amber-700/80 to-amber-900 text-amber-100 font-display',
                    TEXT_MAP[size]
                  )}
                >
                  {displayUrl ? null : (
                    <Camera className={cn(size === 'xl' ? 'h-12 w-12' : size === 'lg' ? 'h-10 w-10' : 'h-6 w-6', 'text-amber-200/70')} />
                  )}
                  {!displayUrl && initials ? initials : null}
                </AvatarFallback>
              </Avatar>

              {/* Hover overlay */}
              <div className="absolute inset-0 flex items-center justify-center rounded-full bg-black/50 opacity-0 transition-opacity duration-300 group-hover:opacity-100">
                {isUploading ? (
                  <Loader2 className="h-6 w-6 animate-spin text-white" />
                ) : (
                  <Camera className="h-6 w-6 text-white" />
                )}
              </div>
            </button>
          </DropdownMenuTrigger>

          <DropdownMenuContent align="center" className="w-44">
            {cloudinaryService.isConfigured ? (
              <DropdownMenuItem onClick={triggerUpload} className="cursor-pointer gap-2 font-body text-sm">
                <Upload className="h-4 w-4" />
                {displayUrl ? 'Change Photo' : 'Upload Photo'}
              </DropdownMenuItem>
            ) : (
              <DropdownMenuItem onClick={() => setUrlInputOpen(true)} className="cursor-pointer gap-2 font-body text-sm">
                <LinkIcon className="h-4 w-4" />
                {displayUrl ? 'Change Photo URL' : 'Paste Photo URL'}
              </DropdownMenuItem>
            )}
            {displayUrl && (
              <DropdownMenuItem
                onClick={handleRemove}
                className="cursor-pointer gap-2 font-body text-sm text-destructive focus:text-destructive"
              >
                <Trash2 className="h-4 w-4" />
                Remove Photo
              </DropdownMenuItem>
            )}
          </DropdownMenuContent>
        </DropdownMenu>
      ) : (
        <Avatar
          className={cn(
            SIZE_MAP[size],
            'ring-4 ring-background shadow-xl'
          )}
        >
          <AvatarImage src={displayUrl} className="object-cover" />
          <AvatarFallback
            className={cn(
              'bg-gradient-to-br from-amber-700/80 to-amber-900 text-amber-100 font-display',
              TEXT_MAP[size]
            )}
          >
            {initials || <Camera className="h-8 w-8 text-amber-200/70" />}
          </AvatarFallback>
        </Avatar>
      )}

      {/* URL input dialog (shown when Cloudinary not configured) */}
      <AnimatePresence>
        {urlInputOpen && (
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.95 }}
            className="absolute left-1/2 -translate-x-1/2 top-full mt-2 z-50 w-72 rounded-xl border border-border bg-card p-3 shadow-lg"
          >
            <p className="font-body text-xs font-semibold text-foreground mb-2">Photo URL</p>
            <Input
              placeholder="https://example.com/photo.jpg"
              value={urlValue}
              onChange={e => setUrlValue(e.target.value)}
              onKeyDown={e => e.key === 'Enter' && handleUrlSubmit()}
              className="h-8 text-xs font-body"
              autoFocus
            />
            <div className="flex gap-2 mt-2">
              <Button size="sm" className="flex-1 h-7 text-xs" onClick={handleUrlSubmit} disabled={!urlValue.trim()}>Save</Button>
              <Button size="sm" variant="outline" className="h-7 text-xs" onClick={() => { setUrlInputOpen(false); setUrlValue(''); }}>
                <X className="h-3 w-3" />
              </Button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Upload progress */}
      <AnimatePresence>
        {isUploading && (
          <motion.div
            initial={{ opacity: 0, y: 4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 4 }}
            className="absolute -bottom-3 left-1/2 -translate-x-1/2 w-3/4"
          >
            <Progress value={uploadProgress} className="h-1.5 bg-muted" />
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
