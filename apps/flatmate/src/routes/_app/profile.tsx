import { createFileRoute, Link } from '@tanstack/react-router';
import { useMutation, useQueryClient, useSuspenseQuery } from '@tanstack/react-query';
import { useState } from 'react';
import { Loader2, Pencil, Settings } from 'lucide-react';
import { toast } from 'sonner';
import { Button } from '@project/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@project/components/ui/tabs';
import { ProfileDetail } from '../../components/ProfileDetail';
import { AboutStep, LifestyleStep, PreferencesStep, validateProfile, type Errors } from '../../components/ProfileForm';
import { meQuery } from '../../lib/queries';
import { profileSchema, saveProfile, type ProfileInput } from '../../lib/profile.functions';

export const Route = createFileRoute('/_app/profile')({
  head: () => ({ meta: [{ title: 'My profile · Flatmate' }] }),
  loader: ({ context }) => context.queryClient.ensureQueryData(meQuery),
  component: MyProfile,
});

function MyProfile() {
  const { data: me } = useSuspenseQuery(meQuery);
  const [editing, setEditing] = useState(false);
  if (!me) return null;
  if (editing) return <EditProfile initial={me} onDone={() => setEditing(false)} />;
  return (
    <div className="space-y-4">
      <div className="flex justify-end gap-2">
        <Button asChild variant="outline" className="rounded-full md:hidden"><Link to="/settings"><Settings className="mr-1.5 h-4 w-4" />Settings</Link></Button>
        <Button className="rounded-full" onClick={() => setEditing(true)}><Pencil className="mr-1.5 h-4 w-4" />Edit profile</Button>
      </div>
      <ProfileDetail p={me} />
    </div>
  );
}

function EditProfile({ initial, onDone }: { initial: Record<string, unknown>; onDone: () => void }) {
  const pick = Object.fromEntries(Object.keys(profileSchema.shape).map(k => [k, initial[k]])) as ProfileInput;
  const [value, setValue] = useState(pick);
  const [errors, setErrors] = useState<Errors>({});
  const qc = useQueryClient();
  const save = useMutation({
    mutationFn: () => saveProfile({ data: value }),
    onSuccess: async () => { await qc.invalidateQueries({ queryKey: ['profiles'] }); toast.success('Profile saved'); onDone(); },
    onError: e => toast.error(e.message),
  });
  const submit = () => {
    const errs = validateProfile(value, profileSchema);
    setErrors(errs);
    if (Object.keys(errs).length) return toast.error('Please fix the highlighted fields');
    save.mutate();
  };
  const props = { value, onChange: setValue, errors };
  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <Tabs defaultValue="about">
        <TabsList className="rounded-full"><TabsTrigger value="about" className="rounded-full">About</TabsTrigger><TabsTrigger value="life" className="rounded-full">Lifestyle</TabsTrigger><TabsTrigger value="prefs" className="rounded-full">Preferences</TabsTrigger></TabsList>
        <TabsContent value="about" className="pt-4"><AboutStep {...props} /></TabsContent>
        <TabsContent value="life" className="pt-4"><LifestyleStep {...props} /></TabsContent>
        <TabsContent value="prefs" className="pt-4"><PreferencesStep {...props} /></TabsContent>
      </Tabs>
      <div className="flex justify-end gap-2">
        <Button variant="outline" className="rounded-full" onClick={onDone}>Cancel</Button>
        <Button className="rounded-full" onClick={submit} disabled={save.isPending}>{save.isPending && <Loader2 className="mr-1.5 h-4 w-4 animate-spin" />}Save changes</Button>
      </div>
    </div>
  );
}
