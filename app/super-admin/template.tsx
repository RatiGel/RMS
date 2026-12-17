// Templates remount on navigation, so each super-admin route fades in once.
export default function SuperAdminTemplate({ children }: { children: React.ReactNode }) {
  return <div className="q-page">{children}</div>;
}
