import Link from "next/link";
import { Card } from "@/components/ui/card";
import { SignupForm } from "@/components/auth/signup-form";
import { FOCUS_RING } from "@/lib/a11y";

export default function SignupPage() {
  return (
    <main id="main-content" tabIndex={-1} className="flex flex-1 items-center justify-center px-6 py-16">
      <Card className="w-full max-w-sm">
        <h1 className="mb-1 text-xl font-semibold">Create your workspace</h1>
        <p className="mb-6 text-sm text-muted-foreground">Free for up to 3 projects. No credit card required.</p>
        <SignupForm />
        <p className="mt-6 text-center text-sm text-muted-foreground">
          Already have an account?{" "}
          <Link href="/login" className={`font-medium text-foreground underline ${FOCUS_RING}`}>
            Log in
          </Link>
        </p>
      </Card>
    </main>
  );
}
