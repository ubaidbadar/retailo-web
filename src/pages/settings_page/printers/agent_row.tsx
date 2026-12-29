import type PrintAgent from '../../../types/print_agent';
import Badge from '../../../ui/badge';
import PrinterRow from './printer_row';

export default function AgentRow({ agent, now, onSaved }: {
  agent: PrintAgent;
  now: number;
  onSaved: (agent: PrintAgent) => void;
}) {
  const online = !!agent.lastSeenAt && now - Date.parse(agent.lastSeenAt) <= 60_000;
  return (
    <li className="py-3">
      <div className="flex items-center gap-2 px-5 sm:px-6">
        <bdi className="font-medium text-ink">{agent.name}</bdi>
        <Badge variant={online ? 'success' : 'neutral'}>{online ? 'Online' : 'Offline'}</Badge>
      </div>
      <ul className="mt-1 divide-y divide-border">
        {agent.printers.filter(p => p.present).map(printer => <PrinterRow key={printer.systemName} agent={agent} now={now} printer={printer} onSaved={onSaved} />)}
      </ul>
    </li>
  );
}
