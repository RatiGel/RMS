// Templates remount on navigation, so each dashboard route fades in once.
export default function DashboardTemplate({ children }: { children: React.ReactNode }) {
  return <div className="q-page">{children}</div>;
}
