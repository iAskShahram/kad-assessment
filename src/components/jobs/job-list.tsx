import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import type { Job } from "@/types/job";
import { JobRow } from "./job-row";

export function JobList({ jobs }: { jobs: Job[] }) {
  return (
    <div data-testid="job-list">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Asset</TableHead>
            <TableHead>Operation</TableHead>
            <TableHead>Start</TableHead>
            <TableHead>End</TableHead>
            <TableHead>State</TableHead>
            <TableHead>Error</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {jobs.length === 0 ? (
            <TableRow>
              <TableCell
                colSpan={6}
                className="text-center text-muted-foreground"
              >
                No jobs yet.
              </TableCell>
            </TableRow>
          ) : (
            jobs.map((job) => <JobRow key={job.id} job={job} />)
          )}
        </TableBody>
      </Table>
    </div>
  );
}
