import { redirect } from "next/navigation";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { Sidebar } from "@/components/shell/sidebar";
import { Header } from "@/components/shell/header";
import { AppShell } from "@/components/shell/app-shell";
import { BottomTabBar } from "@/components/shell/bottom-tab-bar";
import { RouteTransition } from "@/components/shell/route-transition";
import { CollapsingTitleProvider } from "@/components/shell/collapsing-title";

export default async function AppLayout({ children }: { children: React.ReactNode }) {
  const session = await getServerSession(authOptions);
  if (!session) redirect("/login");

  return (
    <AppShell>
      <CollapsingTitleProvider>
        <Sidebar />
        <div className="flex min-h-screen flex-col ltr:lg:pl-64 rtl:lg:pr-64 print:!pl-0 print:!pr-0">
          <Header />
          {/* pb-tabbar reserves the bottom tab bar's height (plus the home
              indicator inset) so the last row of content stays reachable. */}
          <main className="flex-1 p-4 pb-tabbar lg:p-6 lg:pb-6 print:p-0">
            <RouteTransition>{children}</RouteTransition>
          </main>
        </div>
        <BottomTabBar />
      </CollapsingTitleProvider>
    </AppShell>
  );
}
