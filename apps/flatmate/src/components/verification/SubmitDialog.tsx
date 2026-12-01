import { useCallback, useRef, useState } from 'react';
import Webcam from 'react-webcam';
import { Camera, Loader2, RefreshCw, Upload } from 'lucide-react';
import { useUpload } from 'zitejs/upload';
import { toast } from 'sonner';
import { Button } from '@project/components/ui/button';
import { Checkbox } from '@project/components/ui/checkbox';
import { Input } from '@project/components/ui/input';
import { Label } from '@project/components/ui/label';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@project/components/ui/dialog';
import { Chips } from '../form/primitives';
import type { Kind } from '../../lib/verification.functions';

type Submit = { kind: Exclude<Kind, 'Email'>; documentType: string; reference?: string; evidenceUrl?: string; consent: true };

const DOCS: Record<string, readonly string[]> = {
  Phone: ['Indian mobile number'],
  Identity: ['Aadhaar (optional)', 'PAN card', 'Passport', 'Voter ID', 'Driving licence', 'Other government photo ID'],
  Address: ['Utility bill', 'Rental agreement', 'Bank statement (redacted)', 'Other proof of address'],
  Background: ['Police verification certificate', 'Tenant verification record', 'Employer / institution reference', 'Other authorised evidence'],
  Selfie: ['Live selfie'],
};

const COPY: Record<string, string> = {
  Phone: 'No SMS OTP provider is connected yet, so your number is submitted for manual review. It is never shown on your profile.',
  Identity: 'Aadhaar is never required. We only keep the last 4 characters of a document number, masked. A reviewer checks the document — we do not connect to UIDAI or claim government verification.',
  Address: 'Redact account numbers before uploading. Your address is never shown to other members.',
  Background: 'Police verification procedures vary by state and local authority. Uploading evidence is not the same as being verified — a reviewer must check it.',
  Selfie: 'A live selfie helps reviewers confirm you match your profile photo. Automated liveness or face matching is not enabled, so a person reviews it. It is deleted after review.',
};

export function SubmitDialog({ kind, open, onClose, onSubmit, pending }: { kind: Exclude<Kind, 'Email'> | null; open: boolean; onClose: () => void; onSubmit: (s: Submit) => void; pending: boolean }) {
  const [doc, setDoc] = useState('');
  const [ref, setRef] = useState('');
  const [url, setUrl] = useState('');
  const [consent, setConsent] = useState(false);
  const { upload, isUploading } = useUpload();
  const reset = () => { setDoc(''); setRef(''); setUrl(''); setConsent(false); };
  if (!kind) return null;
  const docs = DOCS[kind]!;
  const docType = doc || (docs.length === 1 ? docs[0]! : '');
  const onFile = async (f?: File) => {
    if (!f) return;
    if (!/^(image\/|application\/pdf)/.test(f.type)) return toast.error('Upload an image or PDF');
    if (f.size > 10 * 1024 * 1024) return toast.error('File must be under 10 MB');
    try { setUrl((await upload(f)).url); } catch { toast.error('Upload failed'); }
  };
  const ready = consent && !!docType && (kind === 'Phone' ? ref.length >= 10 : !!url);
  return (
    <Dialog open={open} onOpenChange={o => { if (!o) { reset(); onClose(); } }}>
      <DialogContent className="max-h-[90dvh] overflow-y-auto sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>{kind === 'Selfie' ? 'Selfie verification' : `${kind} verification`}</DialogTitle>
          <DialogDescription>{COPY[kind]}</DialogDescription>
        </DialogHeader>
        <div className="space-y-4">
          {docs.length > 1 && <div className="space-y-2"><Label>Document</Label><Chips options={docs} value={doc as never} onChange={setDoc} /></div>}
          {kind === 'Phone' && <div className="space-y-1.5"><Label htmlFor="ph">Mobile number</Label><Input id="ph" inputMode="tel" autoComplete="tel" placeholder="+91 98765 43210" value={ref} onChange={e => setRef(e.target.value)} /></div>}
          {kind === 'Identity' && (
            <div className="space-y-1.5"><Label htmlFor="ref">Last 4 characters of the document number <span className="font-normal text-muted-foreground">(optional)</span></Label>
              <Input id="ref" maxLength={4} value={ref} onChange={e => setRef(e.target.value.replace(/\s/g, ''))} placeholder="1234" />
              <p className="text-xs text-muted-foreground">Never enter your full Aadhaar number.</p></div>
          )}
          {kind === 'Selfie' ? <SelfieCapture url={url} onCaptured={setUrl} upload={upload} /> : kind !== 'Phone' && (
            <label className="flex cursor-pointer items-center gap-3 rounded-2xl border-2 border-dashed p-4 text-sm hover:bg-muted">
              {isUploading ? <Loader2 className="h-5 w-5 animate-spin" /> : <Upload className="h-5 w-5 text-primary" />}
              <span>{url ? 'File attached — tap to replace' : 'Upload a photo or PDF of the document'}</span>
              <input type="file" accept="image/*,application/pdf" className="sr-only" onChange={e => onFile(e.target.files?.[0])} />
            </label>
          )}
          <label className="flex items-start gap-3 rounded-2xl bg-muted p-3 text-sm">
            <Checkbox checked={consent} onCheckedChange={c => setConsent(c === true)} className="mt-0.5" />
            <span>I consent to Flatmate's authorised reviewers viewing this information only to verify my account. I can withdraw it and have it deleted at any time.</span>
          </label>
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={() => { reset(); onClose(); }}>Cancel</Button>
          <Button disabled={!ready || pending} onClick={() => { onSubmit({ kind, documentType: docType.replace(' (optional)', ''), reference: ref || undefined, evidenceUrl: url || undefined, consent: true }); reset(); }}>
            {pending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}Submit for review
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

function SelfieCapture({ url, onCaptured, upload }: { url: string; onCaptured: (u: string) => void; upload: (d: string, name?: string) => Promise<{ url: string }> }) {
  const cam = useRef<Webcam>(null);
  const [on, setOn] = useState(false);
  const [busy, setBusy] = useState(false);
  const [denied, setDenied] = useState(false);
  const capture = useCallback(async () => {
    const shot = cam.current?.getScreenshot();
    if (!shot) return;
    setBusy(true);
    try { onCaptured((await upload(shot, 'selfie.jpg')).url); setOn(false); } catch { toast.error('Could not save selfie'); } finally { setBusy(false); }
  }, [onCaptured, upload]);
  if (url && !on) return (
    <div className="space-y-2 text-center">
      <img src={url} alt="Your selfie" className="mx-auto aspect-square w-48 rounded-3xl object-cover" />
      <Button variant="outline" size="sm" onClick={() => setOn(true)}><RefreshCw className="mr-1.5 h-4 w-4" />Retake</Button>
    </div>
  );
  if (!on) return (
    <Button variant="outline" className="w-full" onClick={() => { setDenied(false); setOn(true); }}><Camera className="mr-2 h-4 w-4" />Open camera</Button>
  );
  return (
    <div className="space-y-3 text-center">
      {denied ? <p className="text-sm text-destructive">Camera access was blocked. Allow camera permission in your browser settings and try again.</p> : (
        <Webcam ref={cam} audio={false} mirrored screenshotFormat="image/jpeg" screenshotQuality={0.8} videoConstraints={{ facingMode: 'user', width: 640, height: 640 }}
          onUserMediaError={() => setDenied(true)} className="mx-auto aspect-square w-full max-w-xs rounded-3xl object-cover" />
      )}
      <Button onClick={capture} disabled={busy || denied}>{busy ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Camera className="mr-2 h-4 w-4" />}Capture selfie</Button>
    </div>
  );
}
