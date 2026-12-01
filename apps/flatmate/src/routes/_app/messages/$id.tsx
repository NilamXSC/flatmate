import { createFileRoute, Link } from '@tanstack/react-router';
import { useMutation, useQueryClient, useSuspenseQuery } from '@tanstack/react-query';
import { Fragment, useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { ArrowLeft, Check, CheckCheck, Clock, SendHorizontal } from 'lucide-react';
import { toast } from 'sonner';
import { cn } from '@project/components/lib/utils';
import { Textarea } from '@project/components/ui/textarea';
import { Button } from '@project/components/ui/button';
import { Skeleton } from '@project/components/ui/skeleton';
import { SafetyMenu } from '../../../components/SafetyMenu';
import { threadQuery } from '../../../lib/queries';
import { sendMessage } from '../../../lib/messages.functions';

export const Route = createFileRoute('/_app/messages/$id')({
  loader: ({ context, params }) => context.queryClient.ensureQueryData(threadQuery(params.id)),
  pendingComponent: () => (
    <div className="space-y-3 p-4">{[40, 60, 35, 55].map((w, i) => <Skeleton key={i} className={cn('h-10 rounded-2xl', i % 2 && 'ml-auto')} style={{ width: `${w}%` }} />)}</div>
  ),
  errorComponent: ({ error }) => (
    <div className="p-8 text-center text-muted-foreground"><p>{(error as Error).message}</p><Link to="/messages" className="mt-3 inline-block font-semibold text-primary">Back to messages</Link></div>
  ),
  component: Thread,
});

const SUGGESTIONS = ["Hi! What's your ideal move-in date?", 'How do you like to split chores?', 'Which localities are you looking at?', 'Want to visit some flats together?'];
const dayLabel = (iso: string) => {
  const d = new Date(iso);
  const t = new Date();
  const y = new Date(); y.setDate(t.getDate() - 1);
  if (d.toDateString() === t.toDateString()) return 'Today';
  if (d.toDateString() === y.toDateString()) return 'Yesterday';
  return d.toLocaleDateString([], { weekday: 'long', day: 'numeric', month: 'short' });
};

function Thread() {
  const { id } = Route.useParams();
  const { data } = useSuspenseQuery(threadQuery(id));
  const [text, setText] = useState('');
  const qc = useQueryClient();
  const end = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotion();
  const send = useMutation({
    mutationFn: (body: string) => sendMessage({ data: { id, body } }),
    onMutate: () => setText(''),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['profiles'] }),
    onError: (e, body) => { setText(body); toast.error(e.message); },
  });
  const pending = send.isPending ? send.variables : null;
  useEffect(() => { end.current?.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'end' }); }, [data.messages.length, pending, data.typing, reduce]);
  const o = data.other;
  const first = o.name.split(' ')[0]!;
  const submit = () => { const b = text.trim(); if (b && !send.isPending) send.mutate(b); };
  const lastMine = [...data.messages].reverse().find(m => m.fromMe);

  return (
    <div className="flex h-dvh flex-col bg-background md:h-full md:bg-card">
      <div className="flex items-center gap-2 border-b bg-card px-2 py-2 pt-[max(0.5rem,env(safe-area-inset-top))] md:px-4">
        <Link to="/messages" className="grid h-10 w-10 place-items-center rounded-full hover:bg-muted md:hidden" aria-label="Back to conversations"><ArrowLeft className="h-5 w-5" /></Link>
        <Link to="/people/$id" params={{ id: o.id }} className="flex min-w-0 flex-1 items-center gap-3 rounded-xl p-1 hover:bg-muted">
          <img src={o.photoUrl} alt="" className="h-10 w-10 rounded-full object-cover" />
          <div className="min-w-0">
            <p className="truncate font-bold">{o.name}</p>
            <p className="truncate text-xs text-muted-foreground">{data.typing ? <span className="font-semibold text-emerald-700">typing…</span> : `${o.compat?.overall}% compatible · ${o.city}`}</p>
          </div>
        </Link>
        <SafetyMenu id={o.id} name={first} matched />
      </div>

      <div className="flex-1 overflow-y-auto overscroll-contain px-3 py-4 md:px-6" aria-live="polite">
        {data.messages.length === 0 && !pending && (
          <div className="py-10 text-center">
            <img src={o.photoUrl} alt="" className="mx-auto h-20 w-20 rounded-full object-cover" />
            <p className="mt-3 font-bold">You matched with {first}</p>
            <p className="text-sm text-muted-foreground">Break the ice:</p>
            <div className="mt-3 flex flex-wrap justify-center gap-2">
              {SUGGESTIONS.map(s => <button key={s} onClick={() => send.mutate(s)} className="rounded-full border bg-card px-3 py-1.5 text-sm transition hover:bg-muted active:scale-95">{s}</button>)}
            </div>
          </div>
        )}
        <div className="mx-auto max-w-3xl space-y-1">
          <AnimatePresence initial={false}>
            {data.messages.map((m, i) => {
              const prev = data.messages[i - 1];
              const newDay = !prev || new Date(prev.sentAt).toDateString() !== new Date(m.sentAt).toDateString();
              const grouped = !!prev && !newDay && prev.fromMe === m.fromMe && new Date(m.sentAt).getTime() - new Date(prev.sentAt).getTime() < 5 * 60e3;
              return (
                <Fragment key={m.id}>
                  {newDay && <p className="py-3 text-center text-xs font-semibold text-muted-foreground">{dayLabel(m.sentAt)}</p>}
                  <Bubble mine={m.fromMe} body={m.body} at={m.sentAt} grouped={grouped} status={m.id === lastMine?.id ? (m.read ? 'read' : 'sent') : undefined} />
                </Fragment>
              );
            })}
            {pending && <Bubble key="pending" mine body={pending} status="sending" />}
            {data.typing && (
              <motion.div key="typing" initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="flex pt-1">
                <div className="flex gap-1 rounded-2xl rounded-bl-md bg-secondary px-4 py-3" aria-label={`${first} is typing`}>
                  {[0, 1, 2].map(i => <motion.span key={i} className="h-2 w-2 rounded-full bg-primary/50" animate={reduce ? undefined : { y: [0, -4, 0] }} transition={{ duration: 0.6, repeat: Infinity, delay: i * 0.15 }} />)}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
          <div ref={end} />
        </div>
      </div>

      <form className="flex items-end gap-2 border-t bg-card p-3 pb-[max(0.75rem,env(safe-area-inset-bottom))]" onSubmit={e => { e.preventDefault(); submit(); }}>
        <Textarea value={text} onChange={e => setText(e.target.value)} rows={1} placeholder="Write a message…" aria-label="Message"
          className="max-h-32 min-h-11 resize-none rounded-3xl py-3" maxLength={2000}
          onKeyDown={e => { if (e.key === 'Enter' && !e.shiftKey && !e.nativeEvent.isComposing) { e.preventDefault(); submit(); } }} />
        <Button type="submit" size="icon" className="h-11 w-11 shrink-0 rounded-full transition-transform active:scale-90" disabled={!text.trim() || send.isPending} aria-label="Send">
          <SendHorizontal className="h-4 w-4" />
        </Button>
      </form>
    </div>
  );
}

function Bubble({ mine, body, at, grouped, status }: { mine: boolean; body: string; at?: string; grouped?: boolean; status?: 'sending' | 'sent' | 'read' }) {
  return (
    <motion.div layout="position" initial={{ opacity: 0, y: 8, scale: 0.98 }} animate={{ opacity: 1, y: 0, scale: 1 }} transition={{ duration: 0.18 }}
      className={cn('flex', mine ? 'justify-end' : 'justify-start', !grouped && 'pt-2')}>
      <div className={cn('max-w-[80%] rounded-2xl px-4 py-2 text-[15px] shadow-sm md:max-w-[65%]', mine ? 'bg-primary text-primary-foreground' : 'bg-secondary text-secondary-foreground',
        mine && !grouped && 'rounded-br-md', !mine && !grouped && 'rounded-bl-md', status === 'sending' && 'opacity-70')}>
        <p className="whitespace-pre-wrap break-words">{body}</p>
        <p className="mt-0.5 flex items-center justify-end gap-1 text-[10px] opacity-70">
          {at && new Date(at).toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' })}
          {status === 'sending' && <Clock className="h-3 w-3" aria-label="Sending" />}
          {status === 'sent' && <Check className="h-3 w-3" aria-label="Sent" />}
          {status === 'read' && <motion.span initial={{ scale: 0.5 }} animate={{ scale: 1 }}><CheckCheck className="h-3.5 w-3.5 text-accent" aria-label="Read" /></motion.span>}
        </p>
      </div>
    </motion.div>
  );
}
