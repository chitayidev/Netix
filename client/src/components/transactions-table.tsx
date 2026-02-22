import { usePayments } from "@/hooks/use-payments";
import { format } from "date-fns";
import { Loader2, CheckCircle2, XCircle, Clock, History } from "lucide-react";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";

export function TransactionsTable() {
  const { data: transactions, isLoading } = usePayments();

  // Sort by newest first, assuming createdAt exists
  const sortedTransactions = transactions
    ? [...transactions].sort((a, b) => {
        const dateA = a.createdAt ? new Date(a.createdAt).getTime() : 0;
        const dateB = b.createdAt ? new Date(b.createdAt).getTime() : 0;
        return dateB - dateA;
      })
    : [];

  if (isLoading && !transactions) {
    return (
      <div className="flex flex-col items-center justify-center p-12 text-muted-foreground">
        <Loader2 className="w-8 h-8 animate-spin text-primary mb-4" />
        <p>Loading transactions...</p>
      </div>
    );
  }

  if (sortedTransactions.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center p-12 text-center bg-white/50 rounded-2xl border border-dashed border-border/60">
        <div className="w-16 h-16 bg-muted rounded-full flex items-center justify-center mb-4">
          <History className="w-8 h-8 text-muted-foreground/50" />
        </div>
        <h3 className="text-lg font-display text-foreground">No transactions yet</h3>
        <p className="text-sm text-muted-foreground mt-1 max-w-sm mx-auto">
          When you make a payment using the STK push form, it will appear here.
        </p>
      </div>
    );
  }

  return (
    <div className="rounded-2xl border border-border/50 bg-white shadow-sm overflow-hidden">
      <div className="overflow-x-auto">
        <Table>
          <TableHeader className="bg-muted/30">
            <TableRow className="hover:bg-transparent">
              <TableHead className="w-[180px]">Date</TableHead>
              <TableHead>Phone Number</TableHead>
              <TableHead>Receipt</TableHead>
              <TableHead className="text-right">Amount</TableHead>
              <TableHead className="text-right">Status</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {sortedTransactions.map((tx) => (
              <TableRow key={tx.id} className="group transition-colors">
                <TableCell className="text-sm text-muted-foreground whitespace-nowrap">
                  {tx.createdAt ? format(new Date(tx.createdAt), "MMM d, h:mm a") : "Unknown"}
                </TableCell>
                <TableCell className="font-medium">
                  {tx.phoneNumber.replace(/^254/, "0")}
                </TableCell>
                <TableCell className="text-sm text-muted-foreground font-mono">
                  {tx.receiptNumber || "—"}
                </TableCell>
                <TableCell className="text-right font-medium text-foreground">
                  KES {tx.amount.toLocaleString()}
                </TableCell>
                <TableCell className="text-right">
                  <StatusBadge status={tx.status} />
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}

function StatusBadge({ status }: { status: string }) {
  switch (status.toLowerCase()) {
    case "success":
      return (
        <Badge variant="outline" className="bg-green-50 text-green-700 border-green-200 gap-1.5 py-1 px-2.5">
          <CheckCircle2 className="w-3.5 h-3.5" />
          Success
        </Badge>
      );
    case "failed":
      return (
        <Badge variant="outline" className="bg-red-50 text-red-700 border-red-200 gap-1.5 py-1 px-2.5">
          <XCircle className="w-3.5 h-3.5" />
          Failed
        </Badge>
      );
    case "pending":
    default:
      return (
        <Badge variant="outline" className="bg-yellow-50 text-yellow-700 border-yellow-200 gap-1.5 py-1 px-2.5">
          <Clock className="w-3.5 h-3.5 animate-pulse" />
          Pending
        </Badge>
      );
  }
}
