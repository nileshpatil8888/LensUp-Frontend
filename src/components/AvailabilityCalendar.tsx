import { useState, useEffect, useCallback } from 'react';
import { format, startOfMonth, endOfMonth, addMonths, subMonths } from 'date-fns';
import { ChevronLeft, ChevronRight, Clock, Plus, X, Loader2, Ban, Check } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { useToast } from '@/hooks/use-toast';
import availabilityService from '@/services/availability.service';
import { DayAvailabilityResponse, SlotStatus, TimeSlotResponse } from '@/types/availability.types';

interface AvailabilityCalendarProps {
  photographerId: string;
  /** If true, shows edit controls (photographer view). Otherwise read-only (user view). */
  editable?: boolean;
  /** Called when the user selects a date in read-only mode. Useful for pre-filling booking forms. */
  onDateSelect?: (date: string) => void;
}

const TIME_PRESETS = [
  { label: 'Morning', start: '09:00', end: '12:00' },
  { label: 'Afternoon', start: '12:00', end: '15:00' },
  { label: 'Evening', start: '15:00', end: '18:00' },
  { label: 'Full Day', start: '09:00', end: '18:00' },
];

const WEEKDAY_LABELS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

export default function AvailabilityCalendar({ photographerId, editable = false, onDateSelect }: AvailabilityCalendarProps) {
  const [currentMonth, setCurrentMonth] = useState(new Date());
  const [availability, setAvailability] = useState<Record<string, DayAvailabilityResponse>>({});
  const [selectedDate, setSelectedDate] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [customStart, setCustomStart] = useState('09:00');
  const [customEnd, setCustomEnd] = useState('17:00');
  const { toast } = useToast();

  const fetchMonth = useCallback(async (month: Date) => {
    try {
      setLoading(true);
      const from = format(startOfMonth(month), 'yyyy-MM-dd');
      const to = format(endOfMonth(month), 'yyyy-MM-dd');
      const data = await availabilityService.getAvailability(photographerId, from, to);
      const map: Record<string, DayAvailabilityResponse> = {};
      data.forEach(d => { map[d.date] = d; });
      setAvailability(map);
    } catch (err) {
      console.error('Failed to load availability:', err);
      toast({ title: 'Error', description: 'Failed to load availability', variant: 'destructive' });
    } finally {
      setLoading(false);
    }
  }, [photographerId, toast]);

  useEffect(() => {
    fetchMonth(currentMonth);
  }, [currentMonth, fetchMonth]);

  const handlePrevMonth = () => setCurrentMonth(prev => subMonths(prev, 1));
  const handleNextMonth = () => setCurrentMonth(prev => addMonths(prev, 1));

  // ─── Build calendar grid ────────────────────────────────────────
  const monthStart = startOfMonth(currentMonth);
  const monthEnd = endOfMonth(currentMonth);
  const startDay = monthStart.getDay(); // 0=Sun
  const totalDays = monthEnd.getDate();

  const calendarCells: (number | null)[] = [];
  for (let i = 0; i < startDay; i++) calendarCells.push(null);
  for (let d = 1; d <= totalDays; d++) calendarCells.push(d);

  const getDayKey = (day: number) =>
    format(new Date(currentMonth.getFullYear(), currentMonth.getMonth(), day), 'yyyy-MM-dd');

  const getDayStatus = (day: number): 'available' | 'booked' | 'unavailable' | 'mixed' => {
    const key = getDayKey(day);
    const dayData = availability[key];
    if (!dayData || dayData.slots.length === 0) return 'unavailable';
    const statuses = new Set(dayData.slots.map(s => s.status));
    if (statuses.has(SlotStatus.BOOKED) && statuses.has(SlotStatus.AVAILABLE)) return 'mixed';
    if (statuses.has(SlotStatus.BOOKED) && !statuses.has(SlotStatus.AVAILABLE)) return 'booked';
    if (dayData.available) return 'available';
    return 'unavailable';
  };

  const isPast = (day: number) => {
    const d = new Date(currentMonth.getFullYear(), currentMonth.getMonth(), day);
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    return d < today;
  };

  // ─── Slot management (photographer) ─────────────────────────────
  const addSlot = async (start: string, end: string) => {
    if (!selectedDate) return;
    setSaving(true);
    try {
      const existing = availability[selectedDate]?.slots
        ?.filter(s => s.status !== SlotStatus.BLOCKED)
        ?.map(s => ({ date: selectedDate, startTime: s.startTime, endTime: s.endTime })) ?? [];
      const newSlots = [...existing, { date: selectedDate, startTime: start, endTime: end }];
      await availabilityService.setAvailability(photographerId, { date: selectedDate, slots: newSlots });
      await fetchMonth(currentMonth);
      toast({ title: 'Slot added', description: `${start} – ${end}` });
    } catch (err: any) {
      toast({
        title: 'Failed',
        description: err?.response?.data?.message || 'Could not add slot. Check for overlaps.',
        variant: 'destructive',
      });
    } finally {
      setSaving(false);
    }
  };

  const markDayUnavailable = async () => {
    if (!selectedDate) return;
    setSaving(true);
    try {
      await availabilityService.setAvailability(photographerId, { date: selectedDate, slots: [] });
      await fetchMonth(currentMonth);
      toast({ title: 'Day marked unavailable' });
    } catch {
      toast({ title: 'Failed', variant: 'destructive' });
    } finally {
      setSaving(false);
    }
  };

  const toggleBlock = async (slot: TimeSlotResponse) => {
    setSaving(true);
    try {
      if (slot.status === SlotStatus.BLOCKED) {
        await availabilityService.unblockSlot(photographerId, slot.id);
        toast({ title: 'Slot unblocked' });
      } else if (slot.status === SlotStatus.AVAILABLE) {
        await availabilityService.blockSlot(photographerId, slot.id);
        toast({ title: 'Slot blocked' });
      }
      await fetchMonth(currentMonth);
    } catch {
      toast({ title: 'Failed', variant: 'destructive' });
    } finally {
      setSaving(false);
    }
  };

  // ─── Selected day's slots ───────────────────────────────────────
  const selectedSlots = selectedDate ? (availability[selectedDate]?.slots ?? []) : [];

  const statusColor = (status: SlotStatus) => {
    switch (status) {
      case SlotStatus.AVAILABLE: return 'bg-green-500/15 text-green-500 border-green-500/30';
      case SlotStatus.BOOKED: return 'bg-primary/15 text-primary border-primary/30';
      case SlotStatus.BLOCKED: return 'bg-muted text-muted-foreground border-border';
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <h2 className="font-display text-lg font-semibold text-foreground">
          {format(currentMonth, 'MMMM yyyy')}
        </h2>
        <div className="flex items-center gap-2">
          <Button variant="outline" size="icon" className="h-8 w-8" onClick={handlePrevMonth}>
            <ChevronLeft className="h-4 w-4" />
          </Button>
          <Button variant="outline" size="sm" onClick={() => setCurrentMonth(new Date())}>
            Today
          </Button>
          <Button variant="outline" size="icon" className="h-8 w-8" onClick={handleNextMonth}>
            <ChevronRight className="h-4 w-4" />
          </Button>
        </div>
      </div>

      {/* Legend */}
      <div className="flex flex-wrap items-center gap-4">
        <div className="flex items-center gap-1.5">
          <div className="h-3 w-3 rounded-full bg-green-500" />
          <span className="font-body text-xs text-muted-foreground">Available</span>
        </div>
        <div className="flex items-center gap-1.5">
          <div className="h-3 w-3 rounded-full bg-primary" />
          <span className="font-body text-xs text-muted-foreground">Booked</span>
        </div>
        <div className="flex items-center gap-1.5">
          <div className="h-3 w-3 rounded-full bg-muted" />
          <span className="font-body text-xs text-muted-foreground">Unavailable</span>
        </div>
      </div>

      {/* Calendar grid */}
      <div className="rounded-xl border border-border bg-card p-4">
        {loading ? (
          <div className="flex items-center justify-center py-16">
            <Loader2 className="h-6 w-6 animate-spin text-primary" />
          </div>
        ) : (
          <div className="grid grid-cols-7 gap-1.5">
            {WEEKDAY_LABELS.map(d => (
              <div key={d} className="pb-2 text-center font-body text-xs font-medium text-muted-foreground">{d}</div>
            ))}
            {calendarCells.map((day, i) => {
              if (day === null) return <div key={`empty-${i}`} />;
              const key = getDayKey(day);
              const status = getDayStatus(day);
              const past = isPast(day);
              const isSelected = selectedDate === key;

              return (
                <button
                  key={key}
                  onClick={() => {
                    const newDate = isSelected ? null : key;
                    setSelectedDate(newDate);
                    if (!editable && newDate) onDateSelect?.(newDate);
                  }}
                  disabled={past && !editable}
                  className={`
                    aspect-square rounded-lg border text-center font-body text-sm transition-all relative
                    ${isSelected
                      ? 'ring-2 ring-primary border-primary bg-primary/10 text-primary font-semibold'
                      : status === 'booked'
                        ? 'border-primary/30 bg-primary/10 text-primary'
                        : status === 'available'
                          ? 'border-green-500/30 bg-green-500/10 text-green-600 hover:bg-green-500/20'
                          : status === 'mixed'
                            ? 'border-orange-400/30 bg-orange-400/10 text-orange-500'
                            : 'border-border bg-card text-muted-foreground'
                    }
                    ${past ? 'opacity-40 cursor-not-allowed' : 'cursor-pointer hover:scale-105'}
                  `}
                >
                  {day}
                  {status === 'booked' && (
                    <div className="absolute bottom-0.5 left-1/2 -translate-x-1/2 h-1 w-1 rounded-full bg-primary" />
                  )}
                </button>
              );
            })}
          </div>
        )}
      </div>

      {/* Selected day detail panel */}
      <AnimatePresence>
        {selectedDate && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="overflow-hidden"
          >
            <div className="rounded-xl border border-border bg-card p-5 space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="font-display text-base font-semibold text-foreground">
                  {format(new Date(selectedDate + 'T00:00'), 'EEEE, MMMM d, yyyy')}
                </h3>
                <Button variant="ghost" size="icon" className="h-7 w-7" onClick={() => setSelectedDate(null)}>
                  <X className="h-4 w-4" />
                </Button>
              </div>

              {/* Slots list */}
              {selectedSlots.length === 0 ? (
                <p className="font-body text-sm text-muted-foreground py-4 text-center">
                  No time slots set for this day.
                </p>
              ) : (
                <div className="space-y-2">
                  {selectedSlots.map(slot => (
                    <div
                      key={slot.id}
                      className={`flex items-center justify-between rounded-lg border px-4 py-2.5 ${statusColor(slot.status)}`}
                    >
                      <div className="flex items-center gap-3">
                        <Clock className="h-4 w-4" />
                        <span className="font-body text-sm font-medium">
                          {slot.startTime.substring(0, 5)} – {slot.endTime.substring(0, 5)}
                        </span>
                        <Badge
                          variant="secondary"
                          className="text-[10px] px-1.5 py-0"
                        >
                          {slot.status}
                        </Badge>
                      </div>
                      {editable && slot.status !== SlotStatus.BOOKED && (
                        <Button
                          variant="ghost"
                          size="sm"
                          className="h-7 text-xs"
                          onClick={() => toggleBlock(slot)}
                          disabled={saving}
                        >
                          {slot.status === SlotStatus.BLOCKED ? (
                            <><Check className="mr-1 h-3 w-3" /> Unblock</>
                          ) : (
                            <><Ban className="mr-1 h-3 w-3" /> Block</>
                          )}
                        </Button>
                      )}
                    </div>
                  ))}
                </div>
              )}

              {/* Add slot controls (photographer only) */}
              {editable && !isPast(new Date(selectedDate + 'T00:00').getDate()) && (
                <div className="space-y-3 border-t border-border pt-4">
                  <p className="font-body text-xs font-medium text-muted-foreground">Quick Add:</p>
                  <div className="flex flex-wrap gap-2">
                    {TIME_PRESETS.map(preset => (
                      <Button
                        key={preset.label}
                        variant="outline"
                        size="sm"
                        className="font-body text-xs"
                        onClick={() => addSlot(preset.start, preset.end)}
                        disabled={saving}
                      >
                        <Plus className="mr-1 h-3 w-3" /> {preset.label}
                      </Button>
                    ))}
                  </div>

                  <div className="flex items-end gap-2">
                    <div className="space-y-1">
                      <label className="font-body text-xs text-muted-foreground">From</label>
                      <input
                        type="time"
                        value={customStart}
                        onChange={e => setCustomStart(e.target.value)}
                        className="rounded-md border border-border bg-background px-3 py-1.5 font-body text-sm text-foreground"
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="font-body text-xs text-muted-foreground">To</label>
                      <input
                        type="time"
                        value={customEnd}
                        onChange={e => setCustomEnd(e.target.value)}
                        className="rounded-md border border-border bg-background px-3 py-1.5 font-body text-sm text-foreground"
                      />
                    </div>
                    <Button
                      size="sm"
                      className="bg-gradient-warm font-body text-xs text-primary-foreground"
                      onClick={() => addSlot(customStart, customEnd)}
                      disabled={saving}
                    >
                      {saving ? <Loader2 className="h-3 w-3 animate-spin" /> : <Plus className="mr-1 h-3 w-3" />}
                      Add Slot
                    </Button>
                  </div>

                  <Button
                    variant="destructive"
                    size="sm"
                    className="font-body text-xs"
                    onClick={markDayUnavailable}
                    disabled={saving}
                  >
                    <Ban className="mr-1 h-3 w-3" /> Mark Day as Unavailable
                  </Button>
                </div>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
