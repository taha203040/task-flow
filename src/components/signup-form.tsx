import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { useNavigate, Link } from "@tanstack/react-router";
import { useState } from "react";
import { api } from "@/lib/api";
import { Spinner } from "@/components/ui/spinner";
import { useMutation } from "@tanstack/react-query";
import { toast } from "sonner";
import { Mail, Lock, User, Eye, EyeOff, AlertCircle } from "lucide-react";

const SERIF = "font-['Source_Serif_4',Georgia,serif] font-normal tracking-tight";

export function SignupForm({ className, ...props }: React.ComponentProps<"div">) {
  const [form, setForm] = useState({
    username: "",
    email: "",
    password: "",
    role: "admin",
  });
  const [showPassword, setShowPassword] = useState(false);

  const navigate = useNavigate();
  const registerUser = useMutation({
    mutationFn: async () => {
      const res = await api.post("/users/register", form);
      return res.data;
    },
    onSuccess: () => {
      toast.success("Registered successfully");
      navigate({ to: "/login" });
    },
    onError: () => toast.error("Registration failed"),
  });

  return (
    <div className={cn("flex flex-col gap-6", className)} {...props}>
      <Card className="w-full rounded-3xl border shadow-sm">
        <CardContent className="p-6 sm:p-8">
          <div className="space-y-1 text-center">
            <h1 className={`${SERIF} text-3xl sm:text-4xl`}>Welcome to Tasky</h1>
            <p className="text-muted-foreground">Create your account to get started</p>
          </div>

          {registerUser.isError && (
            <div
              role="alert"
              className="mt-6 flex items-start gap-2 rounded-lg border border-destructive/40 bg-destructive/5 p-3 text-sm text-destructive"
            >
              <AlertCircle className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
              <span>Registration failed. Please try again.</span>
            </div>
          )}

          <form
            className="mt-6 flex flex-col gap-5"
            onSubmit={(e) => {
              e.preventDefault();
              registerUser.mutate();
            }}
          >
            <div className="flex flex-col gap-1.5">
              <label htmlFor="username" className="text-sm font-medium">
                Username
              </label>
              <div className="relative">
                <User
                  aria-hidden="true"
                  className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"
                />
                <Input
                  id="username"
                  name="username"
                  type="text"
                  autoComplete="username"
                  placeholder="johndoe"
                  required
                  autoFocus
                  className="h-11 rounded-lg border bg-muted/40 pl-9 text-base transition-colors placeholder:text-muted-foreground/70 focus-visible:bg-background focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0f766e]"
                  value={form.username}
                  onChange={(e) => setForm({ ...form, username: e.target.value })}
                />
              </div>
            </div>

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
                  className="h-11 rounded-lg border bg-muted/40 pl-9 text-base transition-colors placeholder:text-muted-foreground/70 focus-visible:bg-background focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0f766e]"
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                />
              </div>
            </div>

            <div className="flex flex-col gap-1.5">
              <label htmlFor="password" className="text-sm font-medium">
                Password
              </label>
              <div className="relative">
                <Lock
                  aria-hidden="true"
                  className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"
                />
                <Input
                  id="password"
                  name="password"
                  type={showPassword ? "text" : "password"}
                  autoComplete="new-password"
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
              disabled={registerUser.isPending}
              className="h-11 w-full rounded-lg bg-[#0f766e] text-base font-medium text-white transition-colors hover:bg-[#115e59]"
            >
              {registerUser.isPending ? (
                <>
                  <Spinner aria-hidden="true" />
                  Signing up…
                </>
              ) : (
                "Sign Up"
              )}
            </Button>

            <p className="text-center text-sm text-muted-foreground">
              Already have an account?{" "}
              <Link
                to="/login"
                className="font-medium text-[#0f766e] underline-offset-4 hover:text-[#115e59] hover:underline"
              >
                Sign in
              </Link>
            </p>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
