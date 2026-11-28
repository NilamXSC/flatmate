import { useState } from 'react';
import { useNavigate } from '@tanstack/react-router';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { Flag, MoreVertical, ShieldOff, UserMinus } from 'lucide-react';
import { toast } from 'sonner';
import { Button } from '@project/components/ui/button';
import { Textarea } from '@project/components/ui/textarea';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@project/components/ui/dropdown-menu';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@project/components/ui/dialog';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from '@project/components/ui/alert-dialog';
import { blockProfile, reportProfile, unmatch } from '../lib/matches.functions';

export function SafetyMenu({ id, name, matched }: { id: string; name: string; matched?: boolean }) {
  const [dialog, setDialog] = useState<'block' | 'report' | 'unmatch' | null>(null);
  const [reason, setReason] = useState('');
  const qc = useQueryClient();
  const navigate = useNavigate();
  const done = (msg: string) => async () => {
    setDialog(null);
    toast.success(msg);
    await qc.invalidateQueries({ queryKey: ['profiles'] });
    navigate({ to: '/matches' });
  };
  const block = useMutation({ mutationFn: () => blockProfile({ data: { id } }), onSuccess: done(`${name} has been blocked`), onError: e => toast.error(e.message) });
  const un = useMutation({ mutationFn: () => unmatch({ data: { id } }), onSuccess: done(`Unmatched with ${name}`), onError: e => toast.error(e.message) });
  const report = useMutation({ mutationFn: () => reportProfile({ data: { id, reason } }), onSuccess: done('Thanks — your report was submitted and this person is blocked'), onError: e => toast.error(e.message) });

  return (
    <>
      <DropdownMenu>
        <DropdownMenuTrigger asChild><Button variant="ghost" size="icon" aria-label="Safety options"><MoreVertical className="h-5 w-5" /></Button></DropdownMenuTrigger>
        <DropdownMenuContent align="end">
          {matched && <DropdownMenuItem onClick={() => setDialog('unmatch')}><UserMinus className="mr-2 h-4 w-4" />Unmatch</DropdownMenuItem>}
          <DropdownMenuItem onClick={() => setDialog('block')}><ShieldOff className="mr-2 h-4 w-4" />Block</DropdownMenuItem>
          <DropdownMenuItem className="text-destructive" onClick={() => setDialog('report')}><Flag className="mr-2 h-4 w-4" />Report</DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
      <AlertDialog open={dialog === 'block' || dialog === 'unmatch'} onOpenChange={o => !o && setDialog(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>{dialog === 'block' ? `Block ${name}?` : `Unmatch ${name}?`}</AlertDialogTitle>
            <AlertDialogDescription>{dialog === 'block' ? "You won't see each other anywhere on Flatmate. You can unblock from Settings." : 'The conversation will be hidden for both of you.'}</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={() => (dialog === 'block' ? block.mutate() : un.mutate())}>{dialog === 'block' ? 'Block' : 'Unmatch'}</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
      <Dialog open={dialog === 'report'} onOpenChange={o => !o && setDialog(null)}>
        <DialogContent>
          <DialogHeader><DialogTitle>Report {name}</DialogTitle><DialogDescription>Tell us what happened. Reports are private and the person will also be blocked.</DialogDescription></DialogHeader>
          <Textarea rows={4} value={reason} onChange={e => setReason(e.target.value)} placeholder="Describe the issue…" />
          <DialogFooter>
            <Button variant="outline" onClick={() => setDialog(null)}>Cancel</Button>
            <Button variant="destructive" disabled={reason.trim().length < 5 || report.isPending} onClick={() => report.mutate()}>Submit report</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
