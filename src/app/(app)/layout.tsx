import { AuthGuard } from "@/components/auth-guard";
import { BottomNav } from "@/components/bottom-nav";

export default function AppLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <AuthGuard>
      <div className="flex min-h-full flex-1 flex-col">
        <div className="flex-1">{children}</div>
        <BottomNav />
      </div>
    </AuthGuard>
  );
}
