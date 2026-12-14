import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { useMutation } from "@tanstack/react-query";
import { useState } from "react";
import { api } from "@/lib/api";
import { useNavigate, Link } from "@tanstack/react-router";
import { Spinner } from "@/components/ui/spinner";
import { toast } from "sonner";
import { Mail, Lock, Eye, EyeOff, AlertCircle } from "lucide-react";

const SERIF = "font-['Source_Serif_4',Georgia,serif] font-normal tracking-tight";

export function LoginForm({ className, ...props }: React.ComponentProps<"div">) {
  const [form, setForm] = useState({ email: "", password: "" });
  const [showPassword, setShowPassword] = useState(false);

  const navigate = useNavigate();
  const loginMutation = useMutation({
    mutationFn: async () => {
      const res = await api.post("/users/signin", form);
      return res.data;
    },
    onSuccess: () => {
      toast.success("Signed in successfully");
      navigate({ to: "/dashboard" });
    },
    onError: () => toast.error("Incorrect email or password"),
  });

  return (
    <div className={cn("flex flex-col gap-6", className)} {...props}>
      <Card className="w-full rounded-3xl border shadow-sm">
        <CardContent className="p-6 sm:p-8">
          <div className="space-y-1 text-center">
            <h1 className={`${SERIF} text-3xl sm:text-4xl`}>Welcome back</h1>
            <p className="text-muted-foreground">Sign in to your workspace</p>
          </div>

          {loginMutation.isError && (
            <div
              role="alert"
              className="mt-6 flex items-start gap-2 rounded-lg border border-destructive/40 bg-destructive/5 p-3 text-sm text-destructive"
            >
              <AlertCircle className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
              <span>Incorrect email or password. Try again.</span>
            </div>
          )}

          <form
            className="mt-6 flex flex-col gap-5"
            onSubmit={(e) => {
              e.preventDefault();
              loginMutation.mutate();
            }}
          >
            <div className="flex flex-col gap-1.5">
              <label htmlFor="email" className="text-sm font-medium">
                Email
              </label>
              <div className="relative">
                <Mail
                  aria-hidden="true"
                  className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"
                />
                <Input
                  id="email"
                  name="email"
                  type="email"
                  autoComplete="email"
                  placeholder="m@example.com"
                  required
                  autoFocus
                  className="h-11 rounded-lg border bg-muted/40 pl-9 text-base transition-colors placeholder:text-muted-foreground/70 focus-visible:bg-background focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0f766e]"
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                />
              </div>
            </div>

            <div className="flex flex-col gap-1.5">
              <div className="flex items-center justify-between">
                <label htmlFor="password" className="text-sm font-medium">
                  Password
                </label>
                <a
                  href="#"
                  className="text-sm font-medium text-[#0f766e] underline-offset-4 hover:text-[#115e59] hover:underline"
                >
                  Forgot your password?
                </a>
              </div>
              <div className="relative">
                <Lock
                  aria-hidden="true"
                  className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"
                />
                <Input
                  id="password"
                  name="password"
                  type={showPassword ? "text" : "password"}
                  autoComplete="current-password"
                  required
                  className="h-11 rounded-lg border bg-muted/40 pl-9 pr-10 text-base transition-colors placeholder:text-muted-foreground/70 focus-visible:bg-background focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0f766e]"
                  value={form.password}
                  onChange={(e) => setForm({ ...form, password: e.target.value })}
                />
                <button
                  type="button"
                  aria-label={showPassword ? "Hide password" : "Show password"}
                  onClick={() => setShowPassword((v) => !v)}
                  className="absolute right-1 top-1/2 flex size-10 -translate-y-1/2 items-center justify-center rounded-lg text-muted-foreground transition-colors hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0f766e]"
                >
                  {showPassword ? (
                    <EyeOff className="size-4" aria-hidden="true" />
                  ) : (
                    <Eye className="size-4" aria-hidden="true" />
                  )}
                </button>
              </div>
            </div>

            <Button
              type="submit"
              disabled={loginMutation.isPending}
              className="h-11 w-full rounded-lg bg-[#0f766e] text-base font-medium text-white transition-colors hover:bg-[#115e59]"
            >
              {loginMutation.isPending ? (
                <>
                  <Spinner aria-hidden="true" />
                  Signing in…
                </>
              ) : (
                "Sign In"
              )}
            </Button>

            <p className="text-center text-sm text-muted-foreground">
              Don&apos;t have an account?{" "}
              <Link
                to="/signup"
                className="font-medium text-[#0f766e] underline-offset-4 hover:text-[#115e59] hover:underline"
              >
                Sign up
              </Link>
            </p>
          </form>
        </CardContent>
      </Card>

      <p className="px-6 text-center text-sm text-muted-foreground">
        By continuing, you agree to our{" "}
        <a href="/terms" className="underline underline-offset-4">
          Terms of Service
        </a>{" "}
        and{" "}
        <a href="/privacy" className="underline underline-offset-4">
          Privacy Policy
        </a>
        .
      </p>
    </div>
  );
}
