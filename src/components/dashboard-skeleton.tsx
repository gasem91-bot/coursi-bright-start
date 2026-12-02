export function DashboardSkeleton({ label = "جاري تحميل بياناتك" }: { label?: string }) {
  return (
    <div className="ai-dashboard" dir="rtl" role="status" aria-label={label} aria-busy="true">
      <div className="dashboard-skeleton-nav"><span className="dashboard-skeleton-line" /></div>
      <main className="dashboard-grid dashboard-skeleton" aria-hidden="true">
        <section className="dashboard-glass dashboard-skeleton-welcome"><span className="dashboard-skeleton-line" /><span className="dashboard-skeleton-line" /><span className="dashboard-skeleton-line" /></section>
        <section className="dashboard-glass dashboard-progress"><span className="dashboard-skeleton-ring" /><span className="dashboard-skeleton-line" /></section>
        <div className="dashboard-kpis">{Array.from({ length: 4 }, (_, i) => <div className="dashboard-glass dashboard-kpi" key={i}><span className="dashboard-icon-square" /><span className="dashboard-skeleton-line" /></div>)}</div>
        {Array.from({ length: 4 }, (_, i) => <section className="dashboard-glass dashboard-skeleton-card" key={i}><span className="dashboard-skeleton-line" /><span className="dashboard-skeleton-line" /></section>)}
      </main>
    </div>
  );
}
