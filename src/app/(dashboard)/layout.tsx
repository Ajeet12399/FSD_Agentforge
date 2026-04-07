import Sidebar from "@/components/Sidebar";

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <Sidebar />
      <main style={{ marginLeft: '240px', minHeight: '100vh' }}>
        {children}
      </main>
    </>
  );
}
