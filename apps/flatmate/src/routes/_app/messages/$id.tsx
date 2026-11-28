import { createFileRoute, Link } from '@tanstack/react-router';
import { useMutation, useQueryClient, useSuspenseQuery } from '@tanstack/react-query';
import { useEffect, useRef, useState } from 'react';
import { ArrowLeft, Loader2, SendHorizontal } from 'lucide-react';
import { toast } from 'sonner';
import { cn } from '@project/components/lib/utils';
import { Input } from '@project/components/ui/input';
import { Button } from '@project/components/ui/button';
import { Skeleton } from '@project/components/ui/skeleton';
import { SafetyMenu } from '../../../components/SafetyMenu';
import { threadQuery } from '../../../lib/queries';
import { sendMessage } from '../../../lib/messages.functions';

export const Route = createFileRoute('/_app/messages/$id')({
  loader: ({ context, params }) => context.queryClient.ensureQueryData(threadQuery(params.id)),
  pendingComponent: () => <Skeleton className="m-4 h-96 rounded-2xl" />,
  errorComponent: ({ error }) => <p className="p-8 text-center text-muted-foreground">{(error as Error).message}</p>,
  component: Thread,
});

const SUGGESTIONS = ["Hi! What's your ideal move-in date?", 'How do you like to split chores?', 'Want to visit some flats together?'];

function Thread() {
  const { id } = Route.useParams();
  const { data } = useSuspenseQuery(threadQuery(id));
  const [text, setText] = useState('');
  const qc = useQueryClient();
  const end = useRef<HTMLDivElement>(null);
  const send = useMutation({
    mutationFn: (body: string) => sendMessage({ data: { id, body } }),
    onSuccess: () => { setText(''); return qc.invalidateQueries({ queryKey: ['profiles'] }); },
    onError: e => toast.error(e.message),
  });
  const pending = send.isPending ? send.variables : null;
  useEffect(() => { end.current?.scrollIntoView({ behavior: 'smooth' }); }, [data.messages.length, pending]);
  const o = data.other;

  return (
    <div className="flex h-dvh flex-col bg-background md:h-full md:bg-card">
      <div className="flex items-center gap-3 border-b px-3 py-2.5 pt-[max(0.625rem,env(safe-area-inset-top))]">
        <Link to="/messages" className="grid h-9 w-9 place-items-center rounded-full hover:bg-muted md:hidden" aria-label="Back"><ArrowLeft className="h-5 w-5" /></Link>
        <Link to="/people/$id" params={{ id: o.id }} className="flex min-w-0 flex-1 items-center gap-3">
          <img src={o.photoUrl} alt="" className="h-10 w-10 rounded-full object-cover" />
          <div className="min-w-0"><p className="truncate font-bold">{o.name}</p><p className="text-xs text-muted-foreground">{o.compat?.overall}% compatible · {o.city}</p></div>
        </Link>
        <SafetyMenu id={o.id} name={o.name.split(' ')[0]!} matched />
      </div>
      <div className="flex-1 space-y-2 overflow-y-auto px-4 py-4">
        {data.messages.length === 0 && !pending && (
          <div className="py-10 text-center">
            <img src={o.photoUrl} alt="" className="mx-auto h-20 w-20 rounded-full object-cover" />
            <p className="mt-3 font-bold">You matched with {o.name.split(' ')[0]}</p>
            <p className="text-sm text-muted-foreground">Break the ice:</p>
            <div className="mt-3 flex flex-wrap justify-center gap-2">
              {SUGGESTIONS.map(s => <button key={s} onClick={() => send.mutate(s)} className="rounded-full border bg-card px-3 py-1.5 text-sm hover:bg-muted">{s}</button>)}
            </div>
          </div>
        )}
        {data.messages.map(m => <Bubble key={m.id} mine={m.fromMe} body={m.body} at={m.sentAt} />)}
        {pending && <Bubble mine body={pending} sending />}
        <div ref={end} />
      </div>
      <form className="flex gap-2 border-t p-3 pb-[max(0.75rem,env(safe-area-inset-bottom))]" onSubmit={e => { e.preventDefault(); if (text.trim()) send.mutate(text.trim()); }}>
        <Input value={text} onChange={e => setText(e.target.value)} placeholder="Write a message…" className="h-11 rounded-full" maxLength={2000} />
        <Button type="submit" size="icon" className="h-11 w-11 shrink-0 rounded-full" disabled={!text.trim() || send.isPending} aria-label="Send">
          {send.isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : <SendHorizontal className="h-4 w-4" />}
        </Button>
      </form>
    </div>
  );
}

function Bubble({ mine, body, at, sending }: { mine: boolean; body: string; at?: string; sending?: boolean }) {
  return (
    <div className={cn('flex', mine ? 'justify-end' : 'justify-start')}>
      <div className={cn('max-w-[78%] rounded-2xl px-4 py-2 text-[15px]', mine ? 'rounded-br-md bg-primary text-primary-foreground' : 'rounded-bl-md bg-secondary text-secondary-foreground', sending && 'opacity-60')}>
        <p className="whitespace-pre-wrap break-words">{body}</p>
        {at && <p className="mt-0.5 text-right text-[10px] opacity-60">{new Date(at).toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' })}</p>}
      </div>
    </div>
  );
}
