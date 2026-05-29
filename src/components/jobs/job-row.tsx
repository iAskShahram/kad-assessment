import { Badge } from "@/components/ui/badge";
import { TableCell, TableRow } from "@/components/ui/table";
import type { Job, JobState } from "@/types/job";

const stateVariant: Record<
  JobState,
  "secondary" | "default" | "outline" | "destructive"
> = {
  PENDING: "secondary",
  RUNNING: "default",
  COMPLETED: "outline",
  FAILED: "destructive",
};

export function JobRow({ job }: { job: Job }) {
  return (
    <TableRow data-testid="job-row" data-job-id={job.id}>
      <TableCell className="font-mono text-xs">{job.asset_id}</TableCell>
      <TableCell>{job.operation}</TableCell>
      <TableCell className="font-mono text-xs">{job.start_time}</TableCell>
      <TableCell className="font-mono text-xs">{job.end_time}</TableCell>
      <TableCell>
        <Badge data-testid="job-state" variant={stateVariant[job.state]}>
          {job.state}
        </Badge>
      </TableCell>
      <TableCell className="text-xs text-destructive">
        {job.state === "FAILED" && job.error_message ? (
          <span data-testid="job-error">{job.error_message}</span>
        ) : null}
      </TableCell>
    </TableRow>
  );
}
