import { useState, useCallback } from 'react';
import { profilePhotoService, type PhotoUploadResult } from '@/services/profile-photo.service';
import { useToast } from '@/hooks/use-toast';
import { useQueryClient } from '@tanstack/react-query';

/* ════════════════════════════════════════════════════════════════════════════
   useProfilePhoto — manages profile photo upload, change, and removal
   ════════════════════════════════════════════════════════════════════════ */

export function useProfilePhoto() {
  const [isUploading, setIsUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const uploadPhoto = useCallback(
    async (file: File): Promise<PhotoUploadResult | null> => {
      // Validate first
      const validation = profilePhotoService.validateFile(file);
      if (!validation.valid) {
        toast({
          title: 'Invalid file',
          description: validation.error,
          variant: 'destructive',
        });
        console.error('[useProfilePhoto] Validation failed:', validation.error);
        return null;
      }

      setIsUploading(true);
      setUploadProgress(0);

      try {
        // Simulate progress for UX
        const progressInterval = setInterval(() => {
          setUploadProgress((p) => Math.min(p + 15, 85));
        }, 200);

        const result = await profilePhotoService.uploadPhoto(file);

        clearInterval(progressInterval);
        setUploadProgress(100);

        // Invalidate profile queries so avatar updates everywhere
        queryClient.invalidateQueries({ queryKey: ['profile'] });

        toast({
          title: 'Photo updated',
          description:
            result.source === 'cloud'
              ? 'Your profile photo has been uploaded.'
              : 'Photo saved locally (cloud unavailable).',
        });

        return result;
      } catch (err: any) {
        console.error('[useProfilePhoto] Upload error:', err);
        toast({
          title: 'Upload failed',
          description: err.message || 'Something went wrong.',
          variant: 'destructive',
        });
        return null;
      } finally {
        setIsUploading(false);
        setTimeout(() => setUploadProgress(0), 500);
      }
    },
    [toast, queryClient]
  );

  const removePhoto = useCallback(async () => {
    try {
      await profilePhotoService.removePhoto();
      queryClient.invalidateQueries({ queryKey: ['profile'] });
      toast({ title: 'Photo removed', description: 'Your profile photo has been removed.' });
    } catch (err: any) {
      console.error('[useProfilePhoto] Remove error:', err);
      toast({
        title: 'Removal failed',
        description: err.message || 'Something went wrong.',
        variant: 'destructive',
      });
    }
  }, [toast, queryClient]);

  return {
    uploadPhoto,
    removePhoto,
    isUploading,
    uploadProgress,
  };
}
