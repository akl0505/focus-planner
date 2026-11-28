import { DailyFocusCard } from '@/components/dashboard/DailyFocusCard';
import { DashboardHeader } from '@/components/dashboard/DashboardHeader';
import { PriorityTasksCard } from '@/components/dashboard/PriorityTasksCard';
import { QuickShortcutsCard } from '@/components/dashboard/QuickShortcutsCard';
import { SummaryCards } from '@/components/dashboard/SummaryCards';
import { TodayScheduleCard } from '@/components/dashboard/TodayScheduleCard';
import { useCurrentTime } from '@/hooks/useCurrentTime';
import { useDashboardOverview } from '@/hooks/useDashboardOverview';

export function DashboardPage() {
  const now = useCurrentTime();
  const { metrics, todayEvents, priorityTasks } = useDashboardOverview();

  return (
    <div className="space-y-6">
      <DashboardHeader now={now} />

      <DailyFocusCard now={now} />

      <SummaryCards metrics={metrics} />

      <section className="grid gap-6 lg:grid-cols-2">
        <TodayScheduleCard events={todayEvents} now={now} />
        <PriorityTasksCard tasks={priorityTasks} />
      </section>

      <QuickShortcutsCard />
    </div>
  );
}
