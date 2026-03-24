import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { Loader2, Pencil, Plus, Search, Trash2 } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import type { PaymentRecord } from "../backend";
import {
  useCreatePayment,
  useDeletePayment,
  useGetAllPayments,
  useUpdatePayment,
} from "../hooks/useQueries";

const ROWS_PER_PAGE = 10;

const EMPTY_PAYMENT: Omit<PaymentRecord, "id" | "createdAt"> = {
  farmerId: "",
  paymentPeriod: "",
  totalQuantityLiters: 0,
  avgFatPercent: 0,
  avgSnfPercent: 0,
  ratePerLiter: 0,
  grossAmount: 0,
  deductions: 0,
  netAmount: 0,
  paymentDate: "",
  status: "Pending",
};

interface PaymentsProps {
  searchQuery: string;
}

export default function Payments({ searchQuery }: PaymentsProps) {
  const { data: payments = [], isLoading } = useGetAllPayments();
  const createMutation = useCreatePayment();
  const updateMutation = useUpdatePayment();
  const deleteMutation = useDeletePayment();

  const [page, setPage] = useState(1);
  const [formOpen, setFormOpen] = useState(false);
  const [deleteId, setDeleteId] = useState<bigint | null>(null);
  const [editRecord, setEditRecord] = useState<PaymentRecord | null>(null);
  const [form, setForm] =
    useState<Omit<PaymentRecord, "id" | "createdAt">>(EMPTY_PAYMENT);
  const [localSearch, setLocalSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");

  const query = searchQuery || localSearch;
  const filtered = payments.filter(
    (p) =>
      (p.farmerId.toLowerCase().includes(query.toLowerCase()) ||
        p.paymentPeriod.toLowerCase().includes(query.toLowerCase())) &&
      (statusFilter === "All" || p.status === statusFilter),
  );

  const totalPages = Math.max(1, Math.ceil(filtered.length / ROWS_PER_PAGE));
  const paged = filtered.slice(
    (page - 1) * ROWS_PER_PAGE,
    page * ROWS_PER_PAGE,
  );

  const openAdd = () => {
    setEditRecord(null);
    setForm(EMPTY_PAYMENT);
    setFormOpen(true);
  };

  const openEdit = (r: PaymentRecord) => {
    setEditRecord(r);
    setForm({
      farmerId: r.farmerId,
      paymentPeriod: r.paymentPeriod,
      totalQuantityLiters: r.totalQuantityLiters,
      avgFatPercent: r.avgFatPercent,
      avgSnfPercent: r.avgSnfPercent,
      ratePerLiter: r.ratePerLiter,
      grossAmount: r.grossAmount,
      deductions: r.deductions,
      netAmount: r.netAmount,
      paymentDate: r.paymentDate,
      status: r.status,
    });
    setFormOpen(true);
  };

  const setNum = (key: keyof typeof form, val: string) => {
    setForm((p) => ({ ...p, [key]: Number.parseFloat(val) || 0 }));
  };

  const handleSubmit = async () => {
    if (!form.farmerId || !form.paymentPeriod) {
      toast.error("Please fill in all required fields.");
      return;
    }
    try {
      if (editRecord) {
        await updateMutation.mutateAsync({
          id: editRecord.id,
          record: {
            ...form,
            id: editRecord.id,
            createdAt: editRecord.createdAt,
          },
        });
        toast.success("Payment record updated.");
      } else {
        await createMutation.mutateAsync({ ...form, id: 0n, createdAt: 0n });
        toast.success("Payment record added.");
      }
      setFormOpen(false);
    } catch (_e) {
      toast.error("Operation failed.");
    }
  };

  const handleDelete = async () => {
    if (deleteId === null) return;
    try {
      await deleteMutation.mutateAsync(deleteId);
      toast.success("Payment record deleted.");
      setDeleteId(null);
    } catch (_e) {
      toast.error("Failed to delete.");
    }
  };

  const isPending = createMutation.isPending || updateMutation.isPending;

  return (
    <div className="space-y-4">
      {/* Toolbar */}
      <div className="flex flex-col sm:flex-row gap-3 items-start sm:items-center justify-between">
        <div className="flex gap-2 w-full sm:w-auto">
          <div className="relative w-full sm:w-64">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground pointer-events-none" />
            <Input
              data-ocid="payments.search_input"
              value={localSearch}
              onChange={(e) => {
                setLocalSearch(e.target.value);
                setPage(1);
              }}
              placeholder="Search by Farmer ID or Period…"
              className="pl-9 h-9 rounded-full"
            />
          </div>
          <Select
            value={statusFilter}
            onValueChange={(v) => {
              setStatusFilter(v);
              setPage(1);
            }}
          >
            <SelectTrigger data-ocid="payments.select" className="h-9 w-32">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="All">All Status</SelectItem>
              <SelectItem value="Paid">Paid</SelectItem>
              <SelectItem value="Pending">Pending</SelectItem>
            </SelectContent>
          </Select>
        </div>
        <Button
          data-ocid="payments.add_button"
          onClick={openAdd}
          size="sm"
          className="gap-2"
        >
          <Plus className="w-4 h-4" /> Add Payment
        </Button>
      </div>

      {/* Table */}
      <div className="bg-card rounded-xl border border-border shadow-card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-border bg-muted/30">
                {[
                  "Farmer ID",
                  "Period",
                  "Qty (L)",
                  "Avg Fat%",
                  "Avg SNF%",
                  "Rate/L",
                  "Gross (₹)",
                  "Deductions",
                  "Net Amount",
                  "Payment Date",
                  "Status",
                  "Actions",
                ].map((h) => (
                  <th
                    key={h}
                    className="text-left px-4 py-3 text-xs font-semibold text-muted-foreground uppercase tracking-wide whitespace-nowrap"
                  >
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {isLoading ? (
                ["sk1", "sk2", "sk3", "sk4", "sk5"].map((skKey) => (
                  <tr key={skKey} className="border-b border-border/60">
                    {[
                      "c1",
                      "c2",
                      "c3",
                      "c4",
                      "c5",
                      "c6",
                      "c7",
                      "c8",
                      "c9",
                      "c10",
                      "c11",
                      "c12",
                    ].map((ck) => (
                      <td key={ck} className="px-4 py-3">
                        <Skeleton className="h-4 w-full" />
                      </td>
                    ))}
                  </tr>
                ))
              ) : paged.length === 0 ? (
                <tr>
                  <td
                    colSpan={12}
                    data-ocid="payments.empty_state"
                    className="px-4 py-12 text-center text-muted-foreground"
                  >
                    No payment records found.
                  </td>
                </tr>
              ) : (
                paged.map((r, i) => (
                  <tr
                    key={Number(r.id)}
                    data-ocid={`payments.item.${i + 1}`}
                    className="border-b border-border/60 hover:bg-muted/20 transition-colors"
                  >
                    <td className="px-4 py-3 font-semibold text-primary">
                      {r.farmerId}
                    </td>
                    <td className="px-4 py-3 whitespace-nowrap">
                      {r.paymentPeriod}
                    </td>
                    <td className="px-4 py-3 text-right">
                      {r.totalQuantityLiters.toFixed(1)}
                    </td>
                    <td className="px-4 py-3 text-right">
                      {r.avgFatPercent.toFixed(1)}%
                    </td>
                    <td className="px-4 py-3 text-right">
                      {r.avgSnfPercent.toFixed(1)}%
                    </td>
                    <td className="px-4 py-3 text-right">
                      ₹{r.ratePerLiter.toFixed(2)}
                    </td>
                    <td className="px-4 py-3 text-right">
                      ₹
                      {r.grossAmount.toLocaleString("en-IN", {
                        maximumFractionDigits: 2,
                      })}
                    </td>
                    <td className="px-4 py-3 text-right text-destructive">
                      ₹{r.deductions.toLocaleString("en-IN")}
                    </td>
                    <td className="px-4 py-3 text-right font-semibold text-success">
                      ₹
                      {r.netAmount.toLocaleString("en-IN", {
                        maximumFractionDigits: 2,
                      })}
                    </td>
                    <td className="px-4 py-3 text-muted-foreground whitespace-nowrap">
                      {r.paymentDate || "—"}
                    </td>
                    <td className="px-4 py-3">
                      <Badge
                        variant="outline"
                        className={
                          r.status === "Paid"
                            ? "bg-success/10 text-success border-success/20"
                            : "bg-yellow-50 text-yellow-700 border-yellow-200"
                        }
                      >
                        {r.status}
                      </Badge>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          data-ocid={`payments.edit_button.${i + 1}`}
                          onClick={() => openEdit(r)}
                          className="p-1.5 rounded-md hover:bg-accent transition-colors text-muted-foreground hover:text-foreground"
                          aria-label="Edit"
                        >
                          <Pencil className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          data-ocid={`payments.delete_button.${i + 1}`}
                          onClick={() => setDeleteId(r.id)}
                          className="p-1.5 rounded-md hover:bg-destructive/10 transition-colors text-muted-foreground hover:text-destructive"
                          aria-label="Delete"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        {filtered.length > ROWS_PER_PAGE && (
          <div className="flex items-center justify-between px-4 py-3 border-t border-border">
            <p className="text-xs text-muted-foreground">
              Showing {(page - 1) * ROWS_PER_PAGE + 1}–
              {Math.min(page * ROWS_PER_PAGE, filtered.length)} of{" "}
              {filtered.length}
            </p>
            <div className="flex gap-2">
              <Button
                data-ocid="payments.pagination_prev"
                variant="outline"
                size="sm"
                disabled={page === 1}
                onClick={() => setPage((p) => p - 1)}
              >
                Previous
              </Button>
              <Button
                data-ocid="payments.pagination_next"
                variant="outline"
                size="sm"
                disabled={page === totalPages}
                onClick={() => setPage((p) => p + 1)}
              >
                Next
              </Button>
            </div>
          </div>
        )}
      </div>

      {/* Add/Edit Dialog */}
      <Dialog open={formOpen} onOpenChange={setFormOpen}>
        <DialogContent data-ocid="payments.dialog" className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>
              {editRecord ? "Edit Payment Record" : "Add Payment Record"}
            </DialogTitle>
          </DialogHeader>
          <div className="grid grid-cols-2 gap-4 py-2">
            <div className="space-y-1.5">
              <Label>Farmer ID *</Label>
              <Input
                data-ocid="payments.input"
                value={form.farmerId}
                onChange={(e) =>
                  setForm((p) => ({ ...p, farmerId: e.target.value }))
                }
                placeholder="e.g. F001"
              />
            </div>
            <div className="space-y-1.5">
              <Label>Payment Period *</Label>
              <Input
                value={form.paymentPeriod}
                onChange={(e) =>
                  setForm((p) => ({ ...p, paymentPeriod: e.target.value }))
                }
                placeholder="e.g. March 2024"
              />
            </div>
            <div className="space-y-1.5">
              <Label>Total Quantity (L)</Label>
              <Input
                type="number"
                step="0.1"
                value={form.totalQuantityLiters}
                onChange={(e) => setNum("totalQuantityLiters", e.target.value)}
              />
            </div>
            <div className="space-y-1.5">
              <Label>Avg Fat %</Label>
              <Input
                type="number"
                step="0.01"
                value={form.avgFatPercent}
                onChange={(e) => setNum("avgFatPercent", e.target.value)}
              />
            </div>
            <div className="space-y-1.5">
              <Label>Avg SNF %</Label>
              <Input
                type="number"
                step="0.01"
                value={form.avgSnfPercent}
                onChange={(e) => setNum("avgSnfPercent", e.target.value)}
              />
            </div>
            <div className="space-y-1.5">
              <Label>Rate per Litre (₹)</Label>
              <Input
                type="number"
                step="0.01"
                value={form.ratePerLiter}
                onChange={(e) => setNum("ratePerLiter", e.target.value)}
              />
            </div>
            <div className="space-y-1.5">
              <Label>Gross Amount (₹)</Label>
              <Input
                type="number"
                step="0.01"
                value={form.grossAmount}
                onChange={(e) => setNum("grossAmount", e.target.value)}
              />
            </div>
            <div className="space-y-1.5">
              <Label>Deductions (₹)</Label>
              <Input
                type="number"
                step="0.01"
                value={form.deductions}
                onChange={(e) => setNum("deductions", e.target.value)}
              />
            </div>
            <div className="space-y-1.5">
              <Label>Net Amount (₹)</Label>
              <Input
                type="number"
                step="0.01"
                value={form.netAmount}
                onChange={(e) => setNum("netAmount", e.target.value)}
              />
            </div>
            <div className="space-y-1.5">
              <Label>Payment Date</Label>
              <Input
                type="date"
                value={form.paymentDate}
                onChange={(e) =>
                  setForm((p) => ({ ...p, paymentDate: e.target.value }))
                }
              />
            </div>
            <div className="space-y-1.5 col-span-2">
              <Label>Status</Label>
              <Select
                value={form.status}
                onValueChange={(v) => setForm((p) => ({ ...p, status: v }))}
              >
                <SelectTrigger data-ocid="payments.select">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Paid">Paid</SelectItem>
                  <SelectItem value="Pending">Pending</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
          <DialogFooter>
            <Button
              data-ocid="payments.cancel_button"
              variant="outline"
              onClick={() => setFormOpen(false)}
            >
              Cancel
            </Button>
            <Button
              data-ocid="payments.submit_button"
              onClick={handleSubmit}
              disabled={isPending}
            >
              {isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              {editRecord ? "Update Record" : "Add Payment"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Delete Confirm */}
      <AlertDialog
        open={deleteId !== null}
        onOpenChange={(o) => !o && setDeleteId(null)}
      >
        <AlertDialogContent data-ocid="payments.modal">
          <AlertDialogHeader>
            <AlertDialogTitle>Delete Payment Record</AlertDialogTitle>
            <AlertDialogDescription>
              This will permanently delete the payment record. Continue?
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel data-ocid="payments.cancel_button">
              Cancel
            </AlertDialogCancel>
            <AlertDialogAction
              data-ocid="payments.confirm_button"
              onClick={handleDelete}
              className="bg-destructive hover:bg-destructive/90 text-destructive-foreground"
            >
              {deleteMutation.isPending && (
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              )}
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
