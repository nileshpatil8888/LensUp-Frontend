import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  X,
  Plus,
  Trash2,
  Loader2,
  LinkIcon,
  Camera,
  Instagram,
  Globe,
} from 'lucide-react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Separator } from '@/components/ui/separator';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { ProfilePhotoUploader } from '@/components/profile/ProfilePhotoUploader';
import type { UserProfile, UpdateProfileRequest } from '@/types/user-profile.types';

/* ════════════════════════════════════════════════════════════════════════════
   Edit Profile Modal — comprehensive photographer profile editor
   ════════════════════════════════════════════════════════════════════════ */

interface EditProfileModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  profile: UserProfile;
  onSave: (data: UpdateProfileRequest) => Promise<void>;
  isSaving: boolean;
}

const SPECIALIZATION_OPTIONS = [
  'Wedding', 'Pre-Wedding', 'Portrait', 'Fashion', 'Corporate',
  'Food', 'Product', 'Lifestyle', 'Wildlife', 'Street',
  'Landscape', 'Events', 'Commercial', 'Newborn', 'Sports',
];

export function EditProfileModal({
  open,
  onOpenChange,
  profile,
  onSave,
  isSaving,
}: EditProfileModalProps) {
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [username, setUsername] = useState('');
  const [bio, setBio] = useState('');
  const [avatarUrl, setAvatarUrl] = useState('');
  const [phone, setPhone] = useState('');
  const [location, setLocation] = useState('');
  const [specializations, setSpecializations] = useState<string[]>([]);
  const [services, setServices] = useState('');
  const [equipment, setEquipment] = useState('');
  const [links, setLinks] = useState<string[]>(['']);
  const [errors, setErrors] = useState<Record<string, string>>({});

  // Populate form when profile changes or dialog opens
  useEffect(() => {
    if (open && profile) {
      setFirstName(profile.firstName || '');
      setLastName(profile.lastName || '');
      setUsername(profile.username || profile.email?.split('@')[0] || '');
      setBio(profile.bio || '');
      setAvatarUrl(profile.avatarUrl || '');
      setPhone(profile.phone || '');
      setLocation(profile.location || '');
      setSpecializations(profile.specializations || []);
      setServices(profile.servicesOffered?.join(', ') || '');
      setEquipment(profile.equipmentUsed?.join(', ') || '');
      setLinks(
        profile.portfolioLinks?.length ? [...profile.portfolioLinks] : ['']
      );
      setErrors({});
    }
  }, [open, profile]);

  /* ── Validation ── */

  const validate = (): boolean => {
    const e: Record<string, string> = {};
    if (!firstName.trim()) e.firstName = 'Required';
    else if (firstName.trim().length < 2) e.firstName = 'Min 2 characters';
    if (!lastName.trim()) e.lastName = 'Required';
    else if (lastName.trim().length < 2) e.lastName = 'Min 2 characters';
    if (bio.length > 500) e.bio = `${bio.length}/500`;
    links.forEach((l, i) => {
      if (l.trim() && !isUrl(l.trim())) e[`link-${i}`] = 'Invalid URL';
    });
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  /* ── Submit ── */

  const handleSubmit = async (ev: React.FormEvent) => {
    ev.preventDefault();
    if (!validate()) return;

    const cleanLinks = links.filter((l) => l.trim()).map((l) => l.trim());
    const cleanServices = services
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);
    const cleanEquipment = equipment
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);

    await onSave({
      firstName: firstName.trim(),
      lastName: lastName.trim(),
      username: username.trim() || undefined,
      bio: bio.trim() || undefined,
      avatarUrl: avatarUrl || undefined,
      phone: phone.trim() || undefined,
      location: location.trim() || undefined,
      specializations: specializations.length ? specializations : undefined,
      servicesOffered: cleanServices.length ? cleanServices : undefined,
      equipmentUsed: cleanEquipment.length ? cleanEquipment : undefined,
      portfolioLinks: cleanLinks.length ? cleanLinks : undefined,
    });
  };

  /* ── Specialization toggle ── */

  const toggleSpec = (s: string) => {
    setSpecializations((prev) =>
      prev.includes(s) ? prev.filter((x) => x !== s) : [...prev, s]
    );
  };

  /* ── Link helpers ── */

  const addLink = () => {
    if (links.length < 5) setLinks([...links, '']);
  };
  const removeLink = (i: number) => setLinks(links.filter((_, idx) => idx !== i));
  const updateLink = (i: number, v: string) => {
    const u = [...links];
    u[i] = v;
    setLinks(u);
    if (errors[`link-${i}`]) {
      const ne = { ...errors };
      delete ne[`link-${i}`];
      setErrors(ne);
    }
  };

  /* ── Avatar helpers ── */

  const initials =
    `${firstName?.[0] || ''}${lastName?.[0] || ''}`.toUpperCase() || 'P';

  const handlePhotoChanged = (url: string | null) => {
    setAvatarUrl(url || '');
  };

  /* ── Render ── */

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[92vh] overflow-y-auto sm:max-w-lg">
        <DialogHeader>
          <DialogTitle className="font-display text-xl">Edit Profile</DialogTitle>
          <DialogDescription className="font-body text-muted-foreground">
            Update your portfolio information
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-5">
          {/* ── Avatar ── */}
          <div className="flex items-center gap-4">
            <ProfilePhotoUploader
              currentUrl={avatarUrl}
              initials={initials}
              size="md"
              editable={true}
              onPhotoChange={handlePhotoChanged}
            />
            <div>
              <p className="font-body text-sm font-semibold text-foreground">
                {firstName} {lastName}
              </p>
              <p className="font-body text-xs text-amber-500">
                Click photo to change
              </p>
            </div>
          </div>

          <Separator />

          {/* ── Name ── */}
          <div className="grid grid-cols-2 gap-4">
            <Field
              id="edit-fn"
              label="First Name"
              value={firstName}
              onChange={setFirstName}
              error={errors.firstName}
              disabled={isSaving}
            />
            <Field
              id="edit-ln"
              label="Last Name"
              value={lastName}
              onChange={setLastName}
              error={errors.lastName}
              disabled={isSaving}
            />
          </div>

          {/* ── Username ── */}
          <Field
            id="edit-un"
            label="Username"
            value={username}
            onChange={(v) => setUsername(v.toLowerCase().replace(/[^a-z0-9._]/g, ''))}
            disabled={isSaving}
            hint="Letters, numbers, periods & underscores"
            className="lowercase"
          />

          {/* ── Bio ── */}
          <div className="space-y-1.5">
            <div className="flex items-center justify-between">
              <Label htmlFor="edit-bio" className="font-body text-sm">Bio</Label>
              <span className={`font-body text-xs font-medium ${bio.length > 500 ? 'text-destructive' : bio.length > 400 ? 'text-amber-500' : 'text-muted-foreground'}`}>
                {bio.length}/500
              </span>
            </div>
            <Textarea
              id="edit-bio"
              value={bio}
              onChange={(e) => setBio(e.target.value)}
              placeholder="Tell the world about your craft..."
              rows={3}
              disabled={isSaving}
              className={`resize-none ${errors.bio ? 'border-destructive' : ''}`}
            />
            {/* Character count progress bar */}
            <Progress
              value={Math.min((bio.length / 500) * 100, 100)}
              className={`h-1 ${bio.length > 500 ? '[&>div]:bg-destructive' : bio.length > 400 ? '[&>div]:bg-amber-500' : '[&>div]:bg-emerald-500'}`}
            />
          </div>

          {/* ── Location ── */}
          <Field
            id="edit-loc"
            label="Location"
            value={location}
            onChange={setLocation}
            disabled={isSaving}
            placeholder="Mumbai, India"
          />

          {/* ── Phone ── */}
          <Field
            id="edit-ph"
            label="Phone"
            value={phone}
            onChange={setPhone}
            disabled={isSaving}
            placeholder="+91 98765 43210"
            type="tel"
          />

          <Separator />

          {/* ── Specializations ── */}
          <div className="space-y-2">
            <Label className="font-body text-sm">Specializations</Label>
            <div className="flex flex-wrap gap-1.5">
              {SPECIALIZATION_OPTIONS.map((s) => {
                const active = specializations.includes(s);
                return (
                  <Badge
                    key={s}
                    variant={active ? 'default' : 'outline'}
                    className="cursor-pointer font-body text-[11px] select-none transition-colors"
                    onClick={() => !isSaving && toggleSpec(s)}
                  >
                    {s}
                  </Badge>
                );
              })}
            </div>
          </div>

          {/* ── Services ── */}
          <Field
            id="edit-svc"
            label="Services Offered"
            value={services}
            onChange={setServices}
            disabled={isSaving}
            placeholder="Wedding Shoots, Commercial, Events"
            hint="Comma-separated"
          />

          {/* ── Equipment ── */}
          <Field
            id="edit-gear"
            label="Equipment / Gear"
            value={equipment}
            onChange={setEquipment}
            disabled={isSaving}
            placeholder="Canon R5, 70-200mm f/2.8, DJI Mavic"
            hint="Comma-separated"
          />

          <Separator />

          {/* ── Links / Social Media ── */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <Label className="font-body text-sm">Social & Portfolio Links</Label>
              {links.length < 5 && (
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  onClick={addLink}
                  className="h-7 gap-1 text-xs text-primary"
                >
                  <Plus className="h-3 w-3" /> Add
                </Button>
              )}
            </div>
            <AnimatePresence mode="popLayout">
              {links.map((link, i) => (
                <motion.div
                  key={i}
                  layout
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: 'auto' }}
                  exit={{ opacity: 0, height: 0 }}
                  className="flex items-start gap-2"
                >
                  <div className="flex-1 space-y-1">
                    <div className="relative">
                      <LinkIcon className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-muted-foreground" />
                      <Input
                        value={link}
                        onChange={(e) => updateLink(i, e.target.value)}
                        placeholder="https://instagram.com/yourhandle"
                        disabled={isSaving}
                        className={`pl-9 ${errors[`link-${i}`] ? 'border-destructive' : ''}`}
                      />
                    </div>
                    {errors[`link-${i}`] && (
                      <p className="text-xs text-destructive">{errors[`link-${i}`]}</p>
                    )}
                  </div>
                  {links.length > 1 && (
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      onClick={() => removeLink(i)}
                      className="h-9 w-9 shrink-0 text-muted-foreground hover:text-destructive"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </Button>
                  )}
                </motion.div>
              ))}
            </AnimatePresence>
          </div>

          <Separator />

          {/* ── Actions ── */}
          <div className="flex justify-end gap-3 pt-1">
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
              disabled={isSaving}
              className="font-body"
            >
              Cancel
            </Button>
            <Button
              type="submit"
              disabled={isSaving}
              className="bg-primary font-body font-medium text-primary-foreground hover:bg-primary/90 min-w-[100px]"
            >
              {isSaving ? (
                <span className="flex items-center gap-2">
                  <Loader2 className="h-4 w-4 animate-spin" /> Saving
                </span>
              ) : (
                'Save'
              )}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}

/* ════════════════════════════════════════════════════════════════════════════
   Shared Field component
   ════════════════════════════════════════════════════════════════════════ */

function Field({
  id,
  label,
  value,
  onChange,
  error,
  disabled,
  placeholder,
  hint,
  type = 'text',
  className,
}: {
  id: string;
  label: string;
  value: string;
  onChange: (v: string) => void;
  error?: string;
  disabled?: boolean;
  placeholder?: string;
  hint?: string;
  type?: string;
  className?: string;
}) {
  return (
    <div className="space-y-1.5">
      <Label htmlFor={id} className="font-body text-sm">{label}</Label>
      <Input
        id={id}
        type={type}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        disabled={disabled}
        className={`${error ? 'border-destructive' : ''} ${className || ''}`}
      />
      {error && <p className="text-xs text-destructive">{error}</p>}
      {hint && !error && <p className="text-xs text-muted-foreground">{hint}</p>}
    </div>
  );
}

/* ── Helpers ── */

function isUrl(s: string): boolean {
  try {
    new URL(s.startsWith('http') ? s : `https://${s}`);
    return true;
  } catch {
    return false;
  }
}
