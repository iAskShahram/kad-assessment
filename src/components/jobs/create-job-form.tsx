"use client";

import { useState, type FormEvent } from "react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import type { SubmitResult } from "@/hooks/use-jobs";
import { validateCreateJob } from "@/lib/job-validation";
import type { CreateJobInput } from "@/types/job";

interface CreateJobFormProps {
  onSubmit: (input: CreateJobInput) => Promise<SubmitResult>;
}

const emptyForm: CreateJobInput = {
  asset_id: "",
  operation: "",
  start_time: "",
  end_time: "",
};

export function CreateJobForm({ onSubmit }: CreateJobFormProps) {
  const [form, setForm] = useState<CreateJobInput>(emptyForm);
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  function update(field: keyof CreateJobInput, value: string) {
    setForm((prev) => ({ ...prev, [field]: value }));
    if (error) setError("");
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (submitting) return;

    const clientError = validateCreateJob(form);
    if (clientError) {
      setError(clientError);
      return;
    }

    setSubmitting(true);
    setError("");
    const result = await onSubmit(form);
    setSubmitting(false);

    if (result.ok) {
      setForm(emptyForm);
    } else {
      setError(result.error);
    }
  }

  return (
    <form className="grid gap-4 sm:grid-cols-2" onSubmit={handleSubmit}>
      <div className="flex flex-col gap-2">
        <Label htmlFor="asset_id">Asset ID</Label>
        <Input
          id="asset_id"
          data-testid="create-job-asset"
          type="text"
          placeholder="asset-001"
          disabled={submitting}
          value={form.asset_id}
          onChange={(event) => update("asset_id", event.target.value)}
        />
      </div>
      <div className="flex flex-col gap-2">
        <Label htmlFor="operation">Operation</Label>
        <Input
          id="operation"
          data-testid="create-job-operation"
          type="text"
          placeholder="charge"
          disabled={submitting}
          value={form.operation}
          onChange={(event) => update("operation", event.target.value)}
        />
      </div>
      <div className="flex flex-col gap-2">
        <Label htmlFor="start_time">Start time</Label>
        <Input
          id="start_time"
          data-testid="create-job-start"
          type="text"
          placeholder="2026-05-19T14:00:00.000Z"
          disabled={submitting}
          value={form.start_time}
          onChange={(event) => update("start_time", event.target.value)}
        />
      </div>
      <div className="flex flex-col gap-2">
        <Label htmlFor="end_time">End time</Label>
        <Input
          id="end_time"
          data-testid="create-job-end"
          type="text"
          placeholder="2026-05-19T15:00:00.000Z"
          disabled={submitting}
          value={form.end_time}
          onChange={(event) => update("end_time", event.target.value)}
        />
      </div>
      <div className="sm:col-span-2 flex flex-col gap-2">
        <p
          data-testid="create-job-error"
          role="alert"
          className="min-h-5 text-sm text-destructive"
        >
          {error}
        </p>
        <Button data-testid="create-job-submit" type="submit" disabled={submitting}>
          {submitting ? "Submitting..." : "Submit job"}
        </Button>
      </div>
    </form>
  );
}
