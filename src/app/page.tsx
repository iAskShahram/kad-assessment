"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";

import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { CreateJobForm } from "@/components/jobs/create-job-form";
import { JobList } from "@/components/jobs/job-list";
import { useAuthToken } from "@/contexts/auth-token-context";
import { useJobs } from "@/hooks/use-jobs";

export default function DashboardPage() {
  const router = useRouter();
  const { token, setToken, ready } = useAuthToken();
  const { jobs, loading, loadError, submit } = useJobs();

  useEffect(() => {
    if (ready && !token) {
      router.replace("/login");
    }
  }, [ready, token, router]);

  function handleLogout() {
    setToken(null);
    router.replace("/login");
  }

  if (!ready || !token) {
    return null;
  }

  return (
    <main className="mx-auto flex w-full max-w-5xl flex-1 flex-col gap-6 p-6">
      <header className="flex items-center justify-between">
        <h1 className="font-heading text-xl font-semibold">
          Job Operator Console
        </h1>
        <Button
          data-testid="logout-button"
          variant="outline"
          onClick={handleLogout}
        >
          Log out
        </Button>
      </header>

      <Card>
        <CardHeader>
          <CardTitle>New job</CardTitle>
        </CardHeader>
        <CardContent>
          <CreateJobForm onSubmit={submit} />
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Jobs</CardTitle>
        </CardHeader>
        <CardContent className="flex flex-col gap-3">
          {loadError ? (
            <p role="alert" className="text-sm text-destructive">
              {loadError}
            </p>
          ) : null}
          {loading ? (
            <p className="text-sm text-muted-foreground">Loading jobs...</p>
          ) : null}
          <JobList jobs={jobs} />
        </CardContent>
      </Card>
    </main>
  );
}
