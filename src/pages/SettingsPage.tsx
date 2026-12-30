import { useContext, useState } from 'react';
import { PageHeader } from '@/components/common/PageHeader';
import { Button } from '@/components/ui/button';
import { SettingsContext } from '@/app/settings';
import { useUiStore } from '@/features/ui/ui.store';

export default function SettingsPage() {
  const { threshold, setThreshold } = useContext(SettingsContext);
  const [value, setValue] = useState(String(threshold));
  const [saved, setSaved] = useState(false);
  const { dark, toggleDark } = useUiStore();
  return (
    <main className="space-y-4 p-2">
      <PageHeader title="Settings" description="Preferences are saved on this device." />
      <div className="max-w-2xl space-y-6 rounded-2xl bg-surface p-6 shadow-card">
        <label className="flex items-center justify-between font-medium">
          Dark theme
          <input type="checkbox" checked={dark} onChange={toggleDark} className="size-5" />
        </label>
        <form
          className="space-y-4 border-t border-line pt-5"
          onSubmit={(event) => {
            event.preventDefault();
            setThreshold(Number(value));
            setSaved(true);
          }}
        >
          <label className="flex flex-wrap items-center justify-between gap-2 font-medium">
            Follow-up threshold (%)
            <input
              type="number"
              min={0}
              max={100}
              step={1}
              required
              value={value}
              onChange={(event) => {
                setValue(event.target.value);
                setSaved(false);
              }}
              className="w-24 rounded-md border border-line bg-surface p-2"
            />
          </label>
          <p className="text-sm text-t2">
            The dashboard lists students whose attendance falls below this percentage. The class
            comparison uses a fixed 75% benchmark.
          </p>
          <Button type="submit">Save changes</Button>
          {saved && <p role="status">Saved. The follow-up threshold is {threshold}%.</p>}
        </form>
      </div>
    </main>
  );
}
