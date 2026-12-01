import { useState } from 'react';
import { useNavigate } from '@tanstack/react-router';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { SlidersHorizontal } from 'lucide-react';
import { toast } from 'sonner';
import { Button } from '@project/components/ui/button';
import { Input } from '@project/components/ui/input';
import { Slider } from '@project/components/ui/slider';
import { Switch } from '@project/components/ui/switch';
import { Label } from '@project/components/ui/label';
import { Sheet, SheetContent, SheetFooter, SheetHeader, SheetTitle, SheetTrigger } from '@project/components/ui/sheet';
import { Chips } from './form/primitives';
import { updateSettings } from '../lib/profile.functions';
import type { DiscoverFilters } from '../lib/queries';

export const activeCount = (f: DiscoverFilters) => Object.entries(f).filter(([k, v]) => k !== 'sort' && v !== undefined && v !== '').length;

const Toggle = ({ label, checked, onChange }: { label: string; checked?: boolean; onChange: (v: boolean | undefined) => void }) => (
  <div className="flex items-center justify-between py-1.5">
    <Label className="text-sm">{label}</Label>
    <Switch checked={!!checked} onCheckedChange={c => onChange(c || undefined)} />
  </div>
);

export function DiscoverFiltersSheet({ filters }: { filters: DiscoverFilters }) {
  const navigate = useNavigate({ from: '/discover' });
  const [f, setF] = useState(filters);
  const [open, setOpen] = useState(false);
  const qc = useQueryClient();
  const set = <K extends keyof DiscoverFilters>(k: K, v: DiscoverFilters[K]) => setF(cur => ({ ...cur, [k]: v }));
  const apply = (v: DiscoverFilters) => { navigate({ search: v }); setOpen(false); };
  const saveDefault = useMutation({
    mutationFn: () => updateSettings({ data: { settings: { savedFilters: Object.fromEntries(Object.entries(f).filter(([, v]) => v !== undefined)) as Record<string, string | number | boolean> } } }),
    onSuccess: () => { toast.success('Saved as your default filters'); apply(f); return qc.invalidateQueries({ queryKey: ['profiles', 'me'] }); },
    onError: e => toast.error(e.message),
  });
  const n = activeCount(filters);
  return (
    <Sheet open={open} onOpenChange={o => { setOpen(o); if (o) setF(filters); }}>
      <SheetTrigger asChild>
        <Button variant="outline" size="sm" className="rounded-full"><SlidersHorizontal className="mr-1.5 h-4 w-4" />Filters{n > 0 && <span className="ml-1.5 rounded-full bg-primary px-1.5 text-xs text-primary-foreground">{n}</span>}</Button>
      </SheetTrigger>
      <SheetContent className="flex w-full flex-col p-0 sm:max-w-md">
        <SheetHeader className="border-b p-5"><SheetTitle>Filters</SheetTitle></SheetHeader>
        <div className="flex-1 space-y-6 overflow-y-auto p-5">
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5"><Label>City</Label><Input value={f.city ?? ''} onChange={e => set('city', e.target.value || undefined)} placeholder="Any" /></div>
            <div className="space-y-1.5"><Label>Locality</Label><Input value={f.locality ?? ''} onChange={e => set('locality', e.target.value || undefined)} placeholder="Any" /></div>
          </div>
          <div className="space-y-2"><Label>Max budget: {f.maxBudget ? `₹${f.maxBudget.toLocaleString('en-IN')}` : 'Any'}</Label>
            <Slider min={4000} max={40000} step={1000} value={[f.maxBudget ?? 40000]} onValueChange={v => set('maxBudget', v[0] === 40000 ? undefined : v[0])} /></div>
          <div className="space-y-2"><Label>Age: {f.ageMin ?? 18} – {f.ageMax ?? 40}{!f.ageMax && '+'}</Label>
            <Slider min={18} max={40} step={1} value={[f.ageMin ?? 18, f.ageMax ?? 40]} onValueChange={([a, b]) => { set('ageMin', a === 18 ? undefined : a); set('ageMax', b === 40 ? undefined : b); }} /></div>
          <div className="space-y-2"><Label>Gender</Label><Chips options={['Any', 'Female', 'Male'] as const} value={f.gender ?? 'Any'} onChange={g => set('gender', g === 'Any' ? undefined : g)} /></div>
          <div className="space-y-2"><Label>Student / professional</Label><Chips options={['Any', 'Student', 'Professional'] as const} value={f.occupation ?? 'Any'} onChange={g => set('occupation', g === 'Any' ? undefined : g)} /></div>
          <div className="space-y-2"><Label>They…</Label><Chips options={['Any', 'Have a flat', 'Looking for a flat'] as const} value={f.accommodation ?? 'Any'} onChange={g => set('accommodation', g === 'Any' ? undefined : g)} /></div>
          <div className="space-y-2"><Label>Room</Label><Chips options={['Any', 'Private room', 'Shared room'] as const} value={f.roomType ?? 'Any'} onChange={g => set('roomType', g === 'Any' ? undefined : g)} /></div>
          <div className="space-y-1.5"><Label>Can move in by</Label><Input type="date" value={f.moveBy ?? ''} onChange={e => set('moveBy', e.target.value || undefined)} /></div>
          <div className="space-y-2"><Label>Minimum cleanliness: {f.minClean ?? 'Any'}{f.minClean ? '/5' : ''}</Label>
            <Slider min={0} max={5} step={1} value={[f.minClean ?? 0]} onValueChange={v => set('minClean', v[0] || undefined)} /></div>
          <div className="divide-y rounded-2xl border px-4">
            <Toggle label="Non-smokers only" checked={f.nonSmoker} onChange={v => set('nonSmoker', v)} />
            <Toggle label="Pet friendly" checked={f.petFriendly} onChange={v => set('petFriendly', v)} />
            <Toggle label="Prefers a quiet home" checked={f.quiet} onChange={v => set('quiet', v)} />
            <Toggle label="Rarely has guests" checked={f.fewGuests} onChange={v => set('fewGuests', v)} />
          </div>
          <div className="space-y-2"><Label>Minimum compatibility: {f.minScore ?? 0}%</Label>
            <Slider min={0} max={90} step={5} value={[f.minScore ?? 0]} onValueChange={v => set('minScore', v[0] || undefined)} /></div>
          <div className="space-y-2"><Label>Sort by</Label>
            <Chips options={['compatibility', 'budget', 'recent'] as const} value={f.sort ?? 'compatibility'} onChange={s => set('sort', s === 'compatibility' ? undefined : s)} /></div>
        </div>
        <SheetFooter className="grid grid-cols-3 gap-2 border-t p-4 pb-[max(1rem,env(safe-area-inset-bottom))] sm:space-x-0">
          <Button variant="ghost" onClick={() => { setF({}); apply({}); }}>Clear</Button>
          <Button variant="outline" onClick={() => saveDefault.mutate()} disabled={saveDefault.isPending}>Save</Button>
          <Button onClick={() => apply(f)}>Apply</Button>
        </SheetFooter>
      </SheetContent>
    </Sheet>
  );
}
