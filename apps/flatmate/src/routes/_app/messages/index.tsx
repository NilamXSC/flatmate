import { createFileRoute } from '@tanstack/react-router';
import { MessageCircle } from 'lucide-react';

export const Route = createFileRoute('/_app/messages/')({
  component: () => (
    <div className="grid flex-1 place-items-center p-10 text-center text-muted-foreground">
      <div>
        <MessageCircle className="mx-auto h-10 w-10 text-primary" />
        <p className="mt-3 font-semibold text-foreground">Pick a conversation</p>
        <p className="text-sm">Plan your shared home: budget, area, move-in and house rules.</p>
      </div>
    </div>
  ),
});
