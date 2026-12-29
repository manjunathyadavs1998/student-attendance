import { useState } from 'react';
import { Menu } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Dialog, DialogTrigger, DialogContent, DialogTitle } from '@/components/ui/dialog';
import { Sidebar } from './Sidebar';

export function NavigationSheet() {
  const [open, setOpen] = useState(false);
  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button size="icon" variant="ghost" aria-label="Open navigation">
          <Menu aria-hidden="true" />
        </Button>
      </DialogTrigger>
      <DialogContent
        aria-describedby={undefined}
        className="inset-y-0 left-0 top-0 h-dvh w-72 max-w-[90vw] translate-x-0 translate-y-0 content-start overflow-y-auto border-line bg-surface p-4 sm:rounded-none"
      >
        <DialogTitle>Navigation</DialogTitle>
        <Sidebar onNavigate={() => setOpen(false)} />
      </DialogContent>
    </Dialog>
  );
}
