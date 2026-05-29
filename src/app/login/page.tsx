"use client";

import { Suspense, useEffect, useState, type FormEvent } from "react";
import { useRouter, useSearchParams } from "next/navigation";

import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useAuthToken } from "@/contexts/auth-token-context";

function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { token, setToken, ready } = useAuthToken();
  const [value, setValue] = useState("");
  const [error, setError] = useState(
    searchParams.get("reason") === "unauthorized"
      ? "Session expired. Please sign in again."
      : "",
  );

  useEffect(() => {
    if (ready && token) {
      router.replace("/");
    }
  }, [ready, token, router]);

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const trimmed = value.trim();
    if (!trimmed) {
      setError("Token is required.");
      return;
    }
    setError("");
    setToken(trimmed);
    router.replace("/");
  }

  return (
    <main className="flex flex-1 items-center justify-center p-6">
      <Card className="w-full max-w-sm">
        <CardHeader>
          <CardTitle>Operator Login</CardTitle>
          <CardDescription>Paste your API token to continue.</CardDescription>
        </CardHeader>
        <CardContent>
          <form className="flex flex-col gap-4" onSubmit={handleSubmit}>
            <div className="flex flex-col gap-2">
              <Label htmlFor="token">API Token</Label>
              <Input
                id="token"
                data-testid="login-token-input"
                type="text"
                autoComplete="off"
                placeholder="tok_..."
                value={value}
                onChange={(event) => {
                  setValue(event.target.value);
                  if (error) setError("");
                }}
              />
            </div>
            {error ? (
              <p
                data-testid="login-error"
                role="alert"
                className="text-sm text-destructive"
              >
                {error}
              </p>
            ) : null}
            <Button data-testid="login-submit" type="submit">
              Sign in
            </Button>
          </form>
        </CardContent>
      </Card>
    </main>
  );
}

export default function LoginPage() {
  return (
    <Suspense fallback={null}>
      <LoginForm />
    </Suspense>
  );
}
