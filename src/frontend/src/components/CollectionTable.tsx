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
import type { UseMutationResult } from "@tanstack/react-query";
import { Loader2, Pencil, Plus, Search, Trash2 } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import type { CollectionRecord } from "../backend";

const ROWS_PER_PAGE = 10;

const EMPTY_RECORD: Omit<CollectionRecord, "id" | "createdAt"> = {
  farmerId: "",
  centerName: "",
  date: new Date().toISOString().split("T")[0],
  session: "Morning",
  quantityLiters: 0,
  fatPercent: 0,
  snfPercent: 0,
  weightKg: 0,
  weightDifference: 0,
};

interface CollectionTableProps {
  type: "VLCC" | "MCC";
  searchQuery: string;
  records: CollectionRecord[];
  isLoading: boolean;
  createMutation: UseMutationResult<bigint, Error, CollectionRecord>;
  updateMutation: UseMutationResult<
    void,
    Error,
    { id: bigint; record: CollectionRecord }
  >;
  deleteMutation: UseMutationResult<void, Error, bigint>;
}

export default function CollectionTable({
  type,
  searchQuery,
  records,
  isLoading,
  createMutation,
  updateMutation,
  deleteMutation,
}: CollectionTableProps) {
  const [page, setPage] = useState(1);
  const [formOpen, setFormOpen] = useState(false);
  const [deleteId, setDeleteId] = useState<bigint | null>(null);
  const [editRecord, setEditRecord] = useState<CollectionRecord | null>(null);
  const [form, setForm] =
    useState<Omit<CollectionRecord, "id" | "createdAt">>(EMPTY_RECORD);
  const [localSearch, setLocalSearch] = useState("");

  const query = searchQuery || localSearch;
  const filtered = records.filter(
    (r) =>
      r.farmerId.toLowerCase().includes(query.toLowerCase()) ||
      r.centerName.toLowerCase().includes(query.toLowerCase()),
  );

  const totalPages = Math.max(1, Math.ceil(filtered.length / ROWS_PER_PAGE));
  const paged = filtered.slice(
    (page - 1) * ROWS_PER_PAGE,
    page * ROWS_PER_PAGE,
  );

  const openAdd = () => {
    setEditRecord(null);
    setForm(EMPTY_RECORD);
    setFormOpen(true);
  };

  const openEdit = (r: CollectionRecord) => {
    setEditRecord(r);
    setForm({
      farmerId: r.farmerId,
      centerName: r.centerName,
      date: r.date,
      session: r.session,
      quantityLiters: r.quantityLiters,
      fatPercent: r.fatPercent,
      snfPercent: r.snfPercent,
      weightKg: r.weightKg,
      weightDifference: r.weightDifference,
    });
    setFormOpen(true);
  };

  const setNum = (key: keyof typeof form, val: string) => {
    setForm((p) => ({ ...p, [key]: Number.parseFloat(val) || 0 }));
  };

  const handleSubmit = async () => {
    if (!form.farmerId || !form.centerName || !form.date) {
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
        toast.success(`${type} record updated.`);
      } else {
        await createMutation.mutateAsync({ ...form, id: 0n, createdAt: 0n });
        toast.success(`${type} record added.`);
      }
      setFormOpen(false);
    } catch (_e) {
      toast.error("Operation failed. Please try again.");
    }
  };

  const handleDelete = async () => {
    if (deleteId === null) return;
    try {
      await deleteMutation.mutateAsync(deleteId);
      toast.success("Record deleted.");
      setDeleteId(null);
    } catch (_e) {
      toast.error("Failed to delete record.");
    }
  };

  const isPending = createMutation.isPending || updateMutation.isPending;
  const scope = type.toLowerCase();

  return (
    <div className="space-y-4">
      {/* Toolbar */}
      <div className="flex flex-col sm:flex-row gap-3 items-start sm:items-center justify-between">
        <div className="relative w-full sm:w-72">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground pointer-events-none" />
          <Input
            data-ocid={`${scope}.search_input`}
            value={localSearch}
            onChange={(e) => {
              setLocalSearch(e.target.value);
              setPage(1);
            }}
            placeholder="Search by Farmer ID or Center…"
            className="pl-9 h-9 rounded-full"
          />
        </div>
        <Button
          data-ocid={`${scope}.add_button`}
          onClick={openAdd}
          size="sm"
          className="gap-2"
        >
          <Plus className="w-4 h-4" /> Add Record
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
                  "Center Name",
                  "Date",
                  "Session",
                  "Qty (L)",
                  "Fat %",
                  "SNF %",
                  "Weight (kg)",
                  "Wt Diff",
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
                    colSpan={10}
                    data-ocid={`${scope}.empty_state`}
                    className="px-4 py-12 text-center text-muted-foreground"
                  >
                    No {type} records found.
                  </td>
                </tr>
              ) : (
                paged.map((r, i) => (
                  <tr
                    key={Number(r.id)}
                    data-ocid={`${scope}.item.${i + 1}`}
                    className="border-b border-border/60 hover:bg-muted/20 transition-colors"
                  >
                    <td className="px-4 py-3 font-semibold text-primary">
                      {r.farmerId}
                    </td>
                    <td className="px-4 py-3">{r.centerName}</td>
                    <td className="px-4 py-3 text-muted-foreground whitespace-nowrap">
                      {r.date}
                    </td>
                    <td className="px-4 py-3">
                      <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium bg-muted text-muted-foreground">
                        {r.session}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-right font-medium">
                      {r.quantityLiters.toFixed(1)}
                    </td>
                    <td className="px-4 py-3 text-right">
                      {r.fatPercent.toFixed(1)}%
                    </td>
                    <td className="px-4 py-3 text-right">
                      {r.snfPercent.toFixed(1)}%
                    </td>
                    <td className="px-4 py-3 text-right">
                      {r.weightKg.toFixed(1)}
                    </td>
                    <td className="px-4 py-3 text-right">
                      <span
                        className={`font-medium ${
                          r.weightDifference > 0
                            ? "text-destructive"
                            : "text-success"
                        }`}
                      >
                        {r.weightDifference > 0 ? "+" : ""}
                        {r.weightDifference.toFixed(2)}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          data-ocid={`${scope}.edit_button.${i + 1}`}
                          onClick={() => openEdit(r)}
                          className="p-1.5 rounded-md hover:bg-accent transition-colors text-muted-foreground hover:text-foreground"
                          aria-label="Edit"
                        >
                          <Pencil className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          data-ocid={`${scope}.delete_button.${i + 1}`}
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
                data-ocid={`${scope}.pagination_prev`}
                variant="outline"
                size="sm"
                disabled={page === 1}
                onClick={() => setPage((p) => p - 1)}
              >
                Previous
              </Button>
              <Button
                data-ocid={`${scope}.pagination_next`}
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
        <DialogContent data-ocid={`${scope}.dialog`} className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>
              {editRecord ? `Edit ${type} Record` : `Add ${type} Record`}
            </DialogTitle>
          </DialogHeader>
          <div className="grid grid-cols-2 gap-4 py-2">
            <div className="space-y-1.5">
              <Label>Farmer ID *</Label>
              <Input
                data-ocid={`${scope}.input`}
                value={form.farmerId}
                onChange={(e) =>
                  setForm((p) => ({ ...p, farmerId: e.target.value }))
                }
                placeholder="e.g. F001"
              />
            </div>
            <div className="space-y-1.5">
              <Label>Center Name *</Label>
              <Input
                value={form.centerName}
                onChange={(e) =>
                  setForm((p) => ({ ...p, centerName: e.target.value }))
                }
                placeholder="Center name"
              />
            </div>
            <div className="space-y-1.5">
              <Label>Date *</Label>
              <Input
                type="date"
                value={form.date}
                onChange={(e) =>
                  setForm((p) => ({ ...p, date: e.target.value }))
                }
              />
            </div>
            <div className="space-y-1.5">
              <Label>Session</Label>
              <Select
                value={form.session}
                onValueChange={(v) => setForm((p) => ({ ...p, session: v }))}
              >
                <SelectTrigger data-ocid={`${scope}.select`}>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Morning">Morning</SelectItem>
                  <SelectItem value="Evening">Evening</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1.5">
              <Label>Quantity (L)</Label>
              <Input
                type="number"
                step="0.1"
                value={form.quantityLiters}
                onChange={(e) => setNum("quantityLiters", e.target.value)}
              />
            </div>
            <div className="space-y-1.5">
              <Label>Fat %</Label>
              <Input
                type="number"
                step="0.01"
                value={form.fatPercent}
                onChange={(e) => setNum("fatPercent", e.target.value)}
              />
            </div>
            <div className="space-y-1.5">
              <Label>SNF %</Label>
              <Input
                type="number"
                step="0.01"
                value={form.snfPercent}
                onChange={(e) => setNum("snfPercent", e.target.value)}
              />
            </div>
            <div className="space-y-1.5">
              <Label>Weight (kg)</Label>
              <Input
                type="number"
                step="0.1"
                value={form.weightKg}
                onChange={(e) => setNum("weightKg", e.target.value)}
              />
            </div>
            <div className="space-y-1.5 col-span-2">
              <Label>Weight Difference</Label>
              <Input
                type="number"
                step="0.01"
                value={form.weightDifference}
                onChange={(e) => setNum("weightDifference", e.target.value)}
              />
            </div>
          </div>
          <DialogFooter>
            <Button
              data-ocid={`${scope}.cancel_button`}
              variant="outline"
              onClick={() => setFormOpen(false)}
            >
              Cancel
            </Button>
            <Button
              data-ocid={`${scope}.submit_button`}
              onClick={handleSubmit}
              disabled={isPending}
            >
              {isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              {editRecord ? "Update Record" : "Add Record"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Delete Confirm */}
      <AlertDialog
        open={deleteId !== null}
        onOpenChange={(o) => !o && setDeleteId(null)}
      >
        <AlertDialogContent data-ocid={`${scope}.modal`}>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete Record</AlertDialogTitle>
            <AlertDialogDescription>
              This will permanently delete the {type} collection record.
              Continue?
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel data-ocid={`${scope}.cancel_button`}>
              Cancel
            </AlertDialogCancel>
            <AlertDialogAction
              data-ocid={`${scope}.confirm_button`}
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
