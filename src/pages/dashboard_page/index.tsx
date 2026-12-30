import DaysFilter, { useDays } from '../../components/days_filter';
import PageHeader from '../../components/page_header';
import useWorkplace from '../../hooks/useWorkplace';
import formatDayRange from '../../utils/format_day_range';
import DashboardNumbers from './dashboard_numbers';

/** The picked days' numbers (today at first). The days live in the address. */
export default function DashboardPage() {
  const workplace = useWorkplace();
  const { from, to } = useDays();
  return (
    <>
      <PageHeader title={workplace?.restaurant.name ?? 'Home'} subtitle={formatDayRange(from, to)}>
        <DaysFilter title="Show numbers for" submitLabel="Show numbers" />
      </PageHeader>
      <DashboardNumbers key={`${from}_${to}`} from={from} to={to} />
    </>
  );
}
