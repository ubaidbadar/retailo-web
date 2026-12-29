import { useEffect, useState } from 'react';
import { RefreshCw } from 'lucide-react';
import SectionCard from '../../../components/section_card';
import SkeletonList from '../../../components/skeleton_list';
import useGet from '../../../hooks/useGet';
import type PrintAgent from '../../../types/print_agent';
import Button from '../../../ui/button';
import AgentRow from './agent_row';
import BrowserPrinterRow from './browser_printer_row';

export default function AgentsCard() {
  const { data: agents = [], loading, get, update } = useGet<PrintAgent[]>('/print-agents');
  const [now, setNow] = useState(Date.now);
  const desktops = agents.filter(agent => agent.client === 'desktop');
  useEffect(() => {
    const refresh = () => {
      if (document.visibilityState !== 'visible') return;
      setNow(Date.now());
      if (navigator.onLine) get();
    };
    const timer = window.setInterval(refresh, 5_000);
    document.addEventListener('visibilitychange', refresh);
    window.addEventListener('focus', refresh);
    window.addEventListener('online', refresh);
    return () => {
      window.clearInterval(timer);
      document.removeEventListener('visibilitychange', refresh);
      window.removeEventListener('focus', refresh);
      window.removeEventListener('online', refresh);
    };
  }, [get]);
  return (
    <SectionCard title="Printers" description="Printers available on this browser and connected Windows computers." flush
      action={<Button variant="outline" icon={RefreshCw} onClick={() => get()}>Refresh list</Button>}>
      {loading && <SkeletonList rows={2} variant="lines" />}
      {!loading && !desktops.length && (
        <div className="flex flex-col items-start gap-3 px-5 py-4 text-sm text-muted">
          <p className="font-medium text-ink">Set up printing</p>
          <p>Open the Windows app on the shop’s computer. Its printers then show here.</p>
        </div>
      )}
      <ul className="divide-y divide-border">
        <BrowserPrinterRow />
        {desktops.map(agent => <AgentRow key={agent._id} agent={agent} now={now}
          onSaved={saved => update(current => current?.map(item => item._id === saved._id ? saved : item))} />)}
      </ul>
    </SectionCard>
  );
}
