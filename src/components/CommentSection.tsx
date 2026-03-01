import { useState } from 'react';
import { MessageCircle, Send } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from '@/components/ui/sheet';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';

interface Comment {
  id: number | string;
  text: string;
  user: {
    id: number | string;
    name: string;
    profileImage?: string;
  };
  createdAt: string;
}

interface CommentSectionProps {
  comments: Comment[];
  commentsCount: number;
  onAddComment: (text: string) => Promise<void>;
  onLoadComments: () => Promise<void>;
}

export function CommentSection({
  comments,
  commentsCount,
  onAddComment,
  onLoadComments
}: CommentSectionProps) {
  const [open, setOpen] = useState(false);
  const [commentText, setCommentText] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [loadedComments, setLoadedComments] = useState<Comment[]>([]);

  const handleOpenChange = async (isOpen: boolean) => {
    setOpen(isOpen);
    if (isOpen && loadedComments.length === 0) {
      try {
        await onLoadComments();
        setLoadedComments(comments);
      } catch (error) {
        console.error('Failed to load comments:', error);
      }
    }
  };

  const handleSubmitComment = async () => {
    if (!commentText.trim() || submitting) return;

    setSubmitting(true);
    try {
      await onAddComment(commentText);
      setCommentText('');
      await onLoadComments();
      setLoadedComments(comments);
    } catch (error) {
      console.error('Failed to add comment:', error);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Sheet open={open} onOpenChange={handleOpenChange}>
      <SheetTrigger asChild>
        <Button variant="ghost" size="icon" className="h-10 w-10">
          <MessageCircle size={20} />
          {commentsCount > 0 && (
            <span className="ml-2 text-sm text-muted-foreground">
              {commentsCount}
            </span>
          )}
        </Button>
      </SheetTrigger>
      <SheetContent side="right" className="w-full sm:max-w-md">
        <SheetHeader>
          <SheetTitle>Comments</SheetTitle>
          <SheetDescription>
            {commentsCount} {commentsCount === 1 ? 'comment' : 'comments'}
          </SheetDescription>
        </SheetHeader>
        
        <div className="flex flex-col h-[calc(100%-120px)] mt-4">
          <ScrollArea className="flex-1 pr-4">
            <div className="space-y-4">
              {(loadedComments.length > 0 ? loadedComments : comments).map((comment) => (
                <div key={comment.id} className="flex gap-3">
                  <Avatar className="h-8 w-8">
                    <AvatarImage src={comment.user.profileImage} />
                    <AvatarFallback>
                      {comment.user.name.charAt(0).toUpperCase()}
                    </AvatarFallback>
                  </Avatar>
                  <div className="flex-1">
                    <div className="flex items-center gap-2">
                      <span className="font-semibold text-sm">
                        {comment.user.name}
                      </span>
                      <span className="text-xs text-muted-foreground">
                        {new Date(comment.createdAt).toLocaleDateString()}
                      </span>
                    </div>
                    <p className="text-sm mt-1">{comment.text}</p>
                  </div>
                </div>
              ))}
            </div>
          </ScrollArea>

          <div className="mt-4 flex gap-2">
            <Textarea
              placeholder="Add a comment..."
              value={commentText}
              onChange={(e) => setCommentText(e.target.value)}
              className="resize-none"
              rows={2}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && !e.shiftKey) {
                  e.preventDefault();
                  handleSubmitComment();
                }
              }}
            />
            <Button
              size="icon"
              onClick={handleSubmitComment}
              disabled={!commentText.trim() || submitting}
            >
              <Send size={18} />
            </Button>
          </div>
        </div>
      </SheetContent>
    </Sheet>
  );
}
