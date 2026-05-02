import { useState, useEffect, useRef, useCallback, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Check, ChevronRight, ChevronLeft, Upload, X, Loader2,
  MapPin, Phone, User, Camera, CalendarDays, Sparkles, AlertTriangle,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Progress } from '@/components/ui/progress';
import {
  Command, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList,
} from '@/components/ui/command';
import {
  Popover, PopoverContent, PopoverTrigger,
} from '@/components/ui/popover';
import { useAuth } from '@/contexts/AuthContext';
import { useToast } from '@/hooks/use-toast';
import { cloudinaryService } from '@/services/cloudinary.service';
import feedService from '@/services/feed.service';
import { userProfileService } from '@/services/user-profile.service';
import { availabilityService } from '@/services/availability.service';
import photographerService from '@/services/photographer.service';
import AvailabilityCalendar from '@/components/AvailabilityCalendar';
import { CITIES } from '@/constants';
import { loadOnboardingState, saveOnboardingState, type OnboardingStep } from '@/lib/onboarding-state';
import { cn } from '@/lib/utils';
import PageMeta from '@/components/PageMeta';
import Navbar from '@/components/Navbar';

/* ── Constants ──────────────────────────────────────────────────── */

const PHONE_RE = /^[6-9]\d{9}$/;
const BIO_MIN = 50;

const STEPS: { id: OnboardingStep; label: string; icon: typeof User }[] = [
  { id: 1, label: 'Basic Info', icon: User },
  { id: 2, label: 'Portfolio', icon: Camera },
  { id: 3, label: 'Availability', icon: CalendarDays },
];

/* ── Helpers ────────────────────────────────────────────────────── */

/** Collect next-3-months weekend dates as YYYY-MM-DD strings */
function getWeekendDates(): string[] {
  const dates: string[] = [];
  const today = new Date();
  const end = new Date(today);
  end.setMonth(end.getMonth() + 3);

  const d = new Date(today);
  d.setDate(d.getDate() + 1); // start from tomorrow
  while (d <= end) {
    if (d.getDay() === 0 || d.getDay() === 6) {
      dates.push(d.toISOString().slice(0, 10));
    }
    d.setDate(d.getDate() + 1);
  }
  return dates;
}

/* ── Main Component ─────────────────────────────────────────────── */

export default function PhotographerOnboarding() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const { toast } = useToast();

  // redirect non-photographers
  useEffect(() => {
    if (user && user.role !== 'PHOTOGRAPHER') navigate('/', { replace: true });
  }, [user, navigate]);

  /* ── Resume state from localStorage ─────────────────────────── */
  const persisted = useMemo(() => loadOnboardingState(), []);
  const [step, setStep] = useState<OnboardingStep>(
    persisted.finished ? 1 : persisted.currentStep,
  );
  const [completedSteps, setCompletedSteps] = useState<Set<OnboardingStep>>(
    new Set(persisted.completedSteps),
  );

  // Redirect away if already finished
  useEffect(() => {
    if (persisted.finished) navigate('/photographer-dashboard', { replace: true });
  }, [persisted.finished, navigate]);

  /* ── Photographer UUID (needed for step 3) ──────────────────── */
  const [photographerId, setPhotographerId] = useState<string>('');
  useEffect(() => {
    if (!user?.userId) return;
    photographerService.getPhotographerByUserId(user.userId)
      .then(p => setPhotographerId(p.id))
      .catch(() => {});
  }, [user?.userId]);

  /* ── Step 1 state — Basic Info ──────────────────────────────── */
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [bio, setBio] = useState('');
  const [city, setCity] = useState('');
  const [phone, setPhone] = useState('');
  const [cityOpen, setCityOpen] = useState(false);
  const [step1Saving, setStep1Saving] = useState(false);

  /* ── Step 2 state — Portfolio Upload ────────────────────────── */
  interface UploadedPhoto {
    secureUrl: string;
    previewUrl?: string;
    uploading?: boolean;
    progress?: number;
    error?: string;
  }
  const [photos, setPhotos] = useState<UploadedPhoto[]>([]);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [step2Saving, setStep2Saving] = useState(false);
  const [urlInputValue, setUrlInputValue] = useState('');

  /* ── Step 3 state — Availability ────────────────────────────── */
  const [weekendsLoading, setWeekendsLoading] = useState(false);
  const [weekendsSet, setWeekendsSet] = useState(false);

  /* ── Confetti state ─────────────────────────────────────────── */
  const [showConfetti, setShowConfetti] = useState(false);

  /* ── Persist step changes ───────────────────────────────────── */
  useEffect(() => {
    saveOnboardingState({ currentStep: step, completedSteps: [...completedSteps] });
  }, [step, completedSteps]);

  /* ── Validation helpers ─────────────────────────────────────── */
  const step1Valid =
    firstName.trim().length > 0 &&
    lastName.trim().length > 0 &&
    bio.trim().length >= BIO_MIN &&
    city.length > 0 &&
    PHONE_RE.test(phone);

  const photosUploaded = photos.filter(p => p.secureUrl && !p.error).length;

  /* ── Step 1: save basic info ────────────────────────────────── */
  const handleStep1Save = async () => {
    if (!step1Valid) return;
    setStep1Saving(true);
    try {
      await userProfileService.updateMyProfile({
        firstName: firstName.trim(),
        lastName: lastName.trim(),
        bio: bio.trim(),
        phone: phone.trim(),
        location: city,
      });
      toast({ title: 'Profile saved!' });
      markComplete(1);
      setStep(2);
    } catch (err: any) {
      if (err?.response?.status === 403) { navigate('/signin', { replace: true }); return; }
      toast({ title: 'Save failed', description: 'Please try again.', variant: 'destructive' });
    } finally {
      setStep1Saving(false);
    }
  };

  /* ── Step 2: upload photos ──────────────────────────────────── */
  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    files.forEach(uploadOnePhoto);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const uploadOnePhoto = async (file: File) => {
    const idx = photos.length;
    const preview = URL.createObjectURL(file);
    setPhotos(prev => [...prev, { secureUrl: '', previewUrl: preview, uploading: true, progress: 0 }]);

    try {
      const result = await cloudinaryService.uploadImage(file, (pct) => {
        setPhotos(prev => prev.map((p, i) => (i === idx ? { ...p, progress: pct } : p)));
      });
      setPhotos(prev =>
        prev.map((p, i) =>
          i === idx ? { ...p, secureUrl: result.secureUrl, uploading: false } : p,
        ),
      );
    } catch (err: any) {
      setPhotos(prev =>
        prev.map((p, i) =>
          i === idx ? { ...p, uploading: false, error: err.message || 'Upload failed' } : p,
        ),
      );
    } finally {
      URL.revokeObjectURL(preview);
    }
  };

  const retryPhoto = (idx: number) => {
    // remove failed entry; user can re-select
    setPhotos(prev => prev.filter((_, i) => i !== idx));
    fileInputRef.current?.click();
  };

  const removePhoto = (idx: number) => {
    setPhotos(prev => prev.filter((_, i) => i !== idx));
  };

  const addPhotoUrl = () => {
    const url = urlInputValue.trim();
    if (!url) return;
    setPhotos(prev => [...prev, { secureUrl: url, previewUrl: url }]);
    setUrlInputValue('');
  };

  const handleStep2Save = async () => {
    if (!user?.userId) return;
    setStep2Saving(true);
    try {
      const successPhotos = photos.filter(p => p.secureUrl && !p.error);
      for (const p of successPhotos) {
        await feedService.createPost({
          userId: user.userId,
          imageUrl: p.secureUrl,
          caption: 'Portfolio',
        });
      }
      toast({ title: `${successPhotos.length} photos published!` });
      markComplete(2);
      setStep(3);
    } catch (err: any) {
      if (err?.response?.status === 403) { navigate('/signin', { replace: true }); return; }
      toast({ title: 'Publishing failed', description: 'Please try again.', variant: 'destructive' });
    } finally {
      setStep2Saving(false);
    }
  };

  const handleStep2Skip = () => {
    toast({
      title: 'Portfolio skipped',
      description: 'You can add photos later from your dashboard.',
    });
    setStep(3);
  };

  /* ── Step 3: pre-populate weekends ──────────────────────────── */
  const prePopulateWeekends = useCallback(async () => {
    if (!photographerId || weekendsSet) return;
    setWeekendsLoading(true);
    try {
      const dates = getWeekendDates();
      // batch in parallel — max 10 concurrent
      const batchSize = 10;
      for (let i = 0; i < dates.length; i += batchSize) {
        const batch = dates.slice(i, i + batchSize);
        await Promise.allSettled(
          batch.map(date =>
            availabilityService.setAvailability(photographerId, {
              date,
              slots: [{ date, startTime: '09:00', endTime: '18:00' }],
            }),
          ),
        );
      }
      setWeekendsSet(true);
    } catch {
      // non-fatal — calendar still works
    } finally {
      setWeekendsLoading(false);
    }
  }, [photographerId, weekendsSet]);

  useEffect(() => {
    if (step === 3 && photographerId && !weekendsSet) prePopulateWeekends();
  }, [step, photographerId, weekendsSet, prePopulateWeekends]);

  const handleStep3Finish = () => {
    markComplete(3);
    saveOnboardingState({ finished: true, completedSteps: [1, 2, 3] });
    setShowConfetti(true);
    setTimeout(() => navigate('/photographer-dashboard', { replace: true }), 3000);
  };

  /* ── Utils ──────────────────────────────────────────────────── */
  const markComplete = (s: OnboardingStep) => {
    setCompletedSteps(prev => new Set([...prev, s]));
  };

  /* ── Render ─────────────────────────────────────────────────── */
  if (!user) return null;

  return (
    <div className="min-h-screen bg-background">
      <PageMeta title="Complete Your Profile" description="Set up your photographer profile in 3 easy steps." />
      <Navbar />

      {/* Confetti overlay */}
      <AnimatePresence>
        {showConfetti && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm"
          >
            <motion.div
              initial={{ scale: 0.5, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ type: 'spring', damping: 12 }}
              className="text-center"
            >
              <Sparkles className="mx-auto h-16 w-16 text-yellow-400 animate-pulse" />
              <h2 className="mt-4 font-display text-3xl font-bold text-white">Your profile is live!</h2>
              <p className="mt-2 font-body text-muted-foreground">Redirecting to your dashboard…</p>
            </motion.div>
            {/* CSS confetti particles */}
            <div className="absolute inset-0 pointer-events-none overflow-hidden">
              {Array.from({ length: 40 }).map((_, i) => (
                <span
                  key={i}
                  className="absolute block rounded-sm animate-confetti"
                  style={{
                    left: `${Math.random() * 100}%`,
                    top: `-5%`,
                    width: `${6 + Math.random() * 8}px`,
                    height: `${6 + Math.random() * 8}px`,
                    backgroundColor: ['#f59e0b', '#ef4444', '#3b82f6', '#10b981', '#8b5cf6', '#ec4899'][i % 6],
                    animationDelay: `${Math.random() * 2}s`,
                    animationDuration: `${2 + Math.random() * 2}s`,
                  }}
                />
              ))}
            </div>
            {/* inject confetti keyframes */}
            <style>{`
              @keyframes confetti-fall {
                0% { transform: translateY(0) rotate(0deg); opacity: 1; }
                100% { transform: translateY(100vh) rotate(720deg); opacity: 0; }
              }
              .animate-confetti { animation: confetti-fall linear forwards; }
            `}</style>
          </motion.div>
        )}
      </AnimatePresence>

      <section className="pt-24 pb-16">
        <div className="container max-w-2xl">
          {/* ── Step indicator ─────────────────────── */}
          <div className="flex items-center justify-center gap-2 mb-10">
            {STEPS.map((s, i) => {
              const done = completedSteps.has(s.id);
              const active = step === s.id;
              return (
                <div key={s.id} className="flex items-center gap-2">
                  <button
                    onClick={() => setStep(s.id)}
                    className={cn(
                      'flex items-center gap-2 rounded-full px-4 py-2 text-xs font-medium transition-all',
                      active && 'bg-primary text-primary-foreground shadow',
                      done && !active && 'bg-green-500/10 text-green-500 border border-green-500/30',
                      !active && !done && 'bg-secondary text-muted-foreground',
                    )}
                  >
                    {done ? <Check className="h-3.5 w-3.5" /> : <s.icon className="h-3.5 w-3.5" />}
                    {s.label}
                  </button>
                  {i < STEPS.length - 1 && (
                    <ChevronRight className="h-4 w-4 text-muted-foreground/40" />
                  )}
                </div>
              );
            })}
          </div>

          {/* ── Step content ───────────────────────── */}
          <AnimatePresence mode="wait">
            <motion.div
              key={step}
              initial={{ opacity: 0, x: 30 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -30 }}
              transition={{ duration: 0.2 }}
            >
              {step === 1 && (
                <div className="space-y-6">
                  <div>
                    <h2 className="font-display text-2xl font-bold">Tell us about yourself</h2>
                    <p className="mt-1 text-sm text-muted-foreground">This info appears on your public profile.</p>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label>First Name *</Label>
                      <Input value={firstName} onChange={e => setFirstName(e.target.value)} placeholder="Rahul" />
                    </div>
                    <div className="space-y-2">
                      <Label>Last Name *</Label>
                      <Input value={lastName} onChange={e => setLastName(e.target.value)} placeholder="Sharma" />
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label>Bio * <span className="text-xs text-muted-foreground">({bio.length}/{BIO_MIN} min)</span></Label>
                    <Textarea
                      value={bio}
                      onChange={e => setBio(e.target.value)}
                      placeholder="I'm a wedding and portrait photographer based in Mumbai with 5+ years of experience…"
                      rows={4}
                      className={cn(bio.length > 0 && bio.length < BIO_MIN && 'border-yellow-500')}
                    />
                  </div>

                  <div className="space-y-2">
                    <Label>City *</Label>
                    <Popover open={cityOpen} onOpenChange={setCityOpen}>
                      <PopoverTrigger asChild>
                        <Button variant="outline" role="combobox" className="w-full justify-between font-normal">
                          {city || 'Select your city…'}
                          <MapPin className="ml-2 h-4 w-4 text-muted-foreground" />
                        </Button>
                      </PopoverTrigger>
                      <PopoverContent className="w-full p-0" align="start">
                        <Command>
                          <CommandInput placeholder="Search city…" />
                          <CommandList>
                            <CommandEmpty>No city found.</CommandEmpty>
                            <CommandGroup>
                              {CITIES.map(c => (
                                <CommandItem
                                  key={c}
                                  value={c}
                                  onSelect={() => { setCity(c); setCityOpen(false); }}
                                >
                                  {c}
                                  {city === c && <Check className="ml-auto h-4 w-4" />}
                                </CommandItem>
                              ))}
                            </CommandGroup>
                          </CommandList>
                        </Command>
                      </PopoverContent>
                    </Popover>
                  </div>

                  <div className="space-y-2">
                    <Label>Phone * <span className="text-xs text-muted-foreground">(Indian mobile)</span></Label>
                    <div className="relative">
                      <span className="absolute left-3 top-1/2 -translate-y-1/2 text-sm text-muted-foreground">+91</span>
                      <Input
                        value={phone}
                        onChange={e => setPhone(e.target.value.replace(/\D/g, '').slice(0, 10))}
                        placeholder="9876543210"
                        className="pl-12"
                      />
                    </div>
                    {phone.length > 0 && !PHONE_RE.test(phone) && (
                      <p className="text-xs text-red-400">Enter a valid 10-digit Indian mobile number</p>
                    )}
                  </div>

                  <Button
                    onClick={handleStep1Save}
                    disabled={!step1Valid || step1Saving}
                    className="w-full"
                    size="lg"
                  >
                    {step1Saving ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}
                    Save &amp; Continue
                    <ChevronRight className="ml-2 h-4 w-4" />
                  </Button>
                </div>
              )}

              {step === 2 && (
                <div className="space-y-6">
                  <div>
                    <h2 className="font-display text-2xl font-bold">Upload your best work</h2>
                    <p className="mt-1 text-sm text-muted-foreground">
                      Upload at least 3 photos to showcase your portfolio. These will appear on your profile.
                    </p>
                  </div>

                  {/* Upload area */}
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept=".jpg,.jpeg,.png,.webp"
                    multiple
                    onChange={handleFileSelect}
                    className="hidden"
                  />

                  {cloudinaryService.isConfigured ? (
                    <div
                      onClick={() => fileInputRef.current?.click()}
                      className="flex flex-col items-center justify-center h-40 rounded-xl border-2 border-dashed border-border hover:border-primary/50 hover:bg-muted/50 cursor-pointer transition-colors"
                    >
                      <Upload className="h-8 w-8 text-muted-foreground mb-2" />
                      <p className="text-sm text-muted-foreground">Click to select photos</p>
                    </div>
                  ) : (
                    <div className="space-y-2">
                      <div className="flex items-center gap-2 rounded-md border border-amber-500/30 bg-amber-500/5 px-3 py-2 text-xs text-amber-600">
                        <AlertTriangle className="h-3.5 w-3.5 shrink-0" />
                        Cloudinary not configured — paste public image URLs to add portfolio photos
                      </div>
                      <div className="flex gap-2">
                        <input
                          type="url"
                          placeholder="https://example.com/photo.jpg"
                          value={urlInputValue}
                          onChange={e => setUrlInputValue(e.target.value)}
                          onKeyDown={e => e.key === 'Enter' && addPhotoUrl()}
                          className="flex-1 h-10 rounded-md border border-input bg-background px-3 py-2 text-sm placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                        />
                        <Button type="button" size="sm" onClick={addPhotoUrl} disabled={!urlInputValue.trim()}>
                          Add
                        </Button>
                      </div>
                    </div>
                  )}

                  {/* Photo grid */}
                  {photos.length > 0 && (
                    <div className="grid grid-cols-3 gap-3">
                      {photos.map((p, i) => (
                        <div key={i} className="relative aspect-square rounded-lg overflow-hidden border border-border bg-muted">
                          <img
                            src={p.secureUrl || p.previewUrl}
                            alt={`Photo ${i + 1}`}
                            className="h-full w-full object-cover"
                          />
                          {p.uploading && (
                            <div className="absolute inset-0 flex flex-col items-center justify-center bg-black/50">
                              <Loader2 className="h-6 w-6 animate-spin text-white mb-1" />
                              <Progress value={p.progress} className="w-3/4 h-1" />
                            </div>
                          )}
                          {p.error && (
                            <div className="absolute inset-0 flex flex-col items-center justify-center bg-red-900/60 text-white text-xs p-2 text-center">
                              <AlertTriangle className="h-5 w-5 mb-1" />
                              <p>{p.error}</p>
                              <Button size="sm" variant="secondary" className="mt-2 h-7 text-xs" onClick={() => retryPhoto(i)}>
                                Retry
                              </Button>
                            </div>
                          )}
                          {!p.uploading && !p.error && (
                            <button
                              onClick={(e) => { e.stopPropagation(); removePhoto(i); }}
                              className="absolute top-1 right-1 rounded-full bg-black/60 p-1 text-white hover:bg-black/80"
                            >
                              <X className="h-3.5 w-3.5" />
                            </button>
                          )}
                        </div>
                      ))}
                    </div>
                  )}

                  <p className="text-sm text-muted-foreground">
                    {photosUploaded}/3 photos uploaded
                    {photosUploaded < 3 && ' — upload at least 3 for best results'}
                  </p>

                  <div className="flex gap-3">
                    <Button variant="outline" onClick={() => setStep(1)} className="flex-1">
                      <ChevronLeft className="mr-2 h-4 w-4" /> Back
                    </Button>
                    <Button
                      onClick={handleStep2Save}
                      disabled={photosUploaded < 1 || step2Saving}
                      className="flex-1"
                    >
                      {step2Saving ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}
                      Publish &amp; Continue
                      <ChevronRight className="ml-2 h-4 w-4" />
                    </Button>
                  </div>

                  {photosUploaded < 3 && (
                    <button
                      onClick={handleStep2Skip}
                      className="w-full text-center text-xs text-muted-foreground underline underline-offset-2 hover:text-foreground"
                    >
                      Skip for now (you can add photos later)
                    </button>
                  )}
                </div>
              )}

              {step === 3 && (
                <div className="space-y-6">
                  <div>
                    <h2 className="font-display text-2xl font-bold">Set your availability</h2>
                    <p className="mt-1 text-sm text-muted-foreground">
                      We've pre-selected all weekends for the next 3 months. Tap dates to adjust.
                    </p>
                  </div>

                  {weekendsLoading && (
                    <div className="flex items-center gap-2 text-sm text-muted-foreground">
                      <Loader2 className="h-4 w-4 animate-spin" />
                      Setting weekend availability…
                    </div>
                  )}

                  {photographerId ? (
                    <AvailabilityCalendar photographerId={photographerId} editable />
                  ) : (
                    <div className="flex items-center gap-2 text-sm text-muted-foreground">
                      <Loader2 className="h-4 w-4 animate-spin" />
                      Loading calendar…
                    </div>
                  )}

                  <div className="flex gap-3">
                    <Button variant="outline" onClick={() => setStep(2)} className="flex-1">
                      <ChevronLeft className="mr-2 h-4 w-4" /> Back
                    </Button>
                    <Button onClick={handleStep3Finish} className="flex-1">
                      Finish Setup
                      <Sparkles className="ml-2 h-4 w-4" />
                    </Button>
                  </div>
                </div>
              )}
            </motion.div>
          </AnimatePresence>
        </div>
      </section>
    </div>
  );
}
