import Link from "next/link";
import { Card } from "@/components/ui/card";
import { LoginForm } from "@/components/auth/login-form";
import { FOCUS_RING } from "@/lib/a11y";

export default function LoginPage() {
  return (
    <main id="main-content" tabIndex={-1} className="flex flex-1 items-center justify-center px-6 py-16">
      <Card className="w-full max-w-sm">
        <h1 className="mb-1 text-xl font-semibold">Log in</h1>
        <p className="mb-6 text-sm text-muted-foreground">Welcome back.</p>
        <LoginForm />
        <p className="mt-6 text-center text-sm text-muted-foreground">
          New to ClientDesk?{" "}
          <Link href="/signup" className={`font-medium text-foreground underline ${FOCUS_RING}`}>
            Create a workspace
          </Link>
        </p>
      </Card>
    </main>
  );
}
