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
import { Skeleton } from "@/components/ui/skeleton";
import { Switch } from "@/components/ui/switch";
import { Loader2, Pencil, Plus, Search, Trash2 } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import type { Farmer } from "../backend";
import {
  useCreateFarmer,
  useDeleteFarmer,
  useGetAllFarmers,
  useUpdateFarmer,
} from "../hooks/useQueries";

const ROWS_PER_PAGE = 10;

const EMPTY_FARMER: Omit<Farmer, "id"> = {
  farmerId: "",
  name: "",
  phone: "",
  address: "",
  joinDate: new Date().toISOString().split("T")[0],
  isActive: true,
};

interface FarmersProps {
  searchQuery: string;
}

export default function Farmers({ searchQuery }: FarmersProps) {
  const { data: farmers = [], isLoading } = useGetAllFarmers();
  const createMutation = useCreateFarmer();
  const updateMutation = useUpdateFarmer();
  const deleteMutation = useDeleteFarmer();

  const [page, setPage] = useState(1);
  const [formOpen, setFormOpen] = useState(false);
  const [deleteId, setDeleteId] = useState<bigint | null>(null);
  const [editFarmer, setEditFarmer] = useState<Farmer | null>(null);
  const [form, setForm] = useState<Omit<Farmer, "id">>(EMPTY_FARMER);
  const [localSearch, setLocalSearch] = useState("");

  const query = searchQuery || localSearch;
  const filtered = farmers.filter(
    (f) =>
      f.name.toLowerCase().includes(query.toLowerCase()) ||
      f.farmerId.toLowerCase().includes(query.toLowerCase()) ||
      f.phone.includes(query),
  );

  const totalPages = Math.max(1, Math.ceil(filtered.length / ROWS_PER_PAGE));
  const paged = filtered.slice(
    (page - 1) * ROWS_PER_PAGE,
    page * ROWS_PER_PAGE,
  );

  const openAdd = () => {
    setEditFarmer(null);
    setForm(EMPTY_FARMER);
    setFormOpen(true);
  };

  const openEdit = (farmer: Farmer) => {
    setEditFarmer(farmer);
    setForm({
      farmerId: farmer.farmerId,
      name: farmer.name,
      phone: farmer.phone,
      address: farmer.address,
      joinDate: farmer.joinDate,
      isActive: farmer.isActive,
    });
    setFormOpen(true);
  };

  const handleSubmit = async () => {
    if (!form.farmerId || !form.name || !form.phone) {
      toast.error("Please fill in all required fields.");
      return;
    }
    try {
      if (editFarmer) {
        await updateMutation.mutateAsync({
          id: editFarmer.id,
          farmer: { ...form, id: editFarmer.id },
        });
        toast.success("Farmer updated successfully.");
      } else {
        await createMutation.mutateAsync({ ...form, id: 0n });
        toast.success("Farmer added successfully.");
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
      toast.success("Farmer removed.");
      setDeleteId(null);
    } catch (_e) {
      toast.error("Failed to delete farmer.");
    }
  };

  const isPending = createMutation.isPending || updateMutation.isPending;

  return (
    <div className="space-y-4">
      {/* Toolbar */}
      <div className="flex flex-col sm:flex-row gap-3 items-start sm:items-center justify-between">
        <div className="relative w-full sm:w-72">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground pointer-events-none" />
          <Input
            data-ocid="farmers.search_input"
            value={localSearch}
            onChange={(e) => {
              setLocalSearch(e.target.value);
              setPage(1);
            }}
            placeholder="Search by name, ID or phone…"
            className="pl-9 h-9 rounded-full"
          />
        </div>
        <Button
          data-ocid="farmers.add_button"
          onClick={openAdd}
          size="sm"
          className="gap-2"
        >
          <Plus className="w-4 h-4" /> Add Farmer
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
                  "Name",
                  "Phone",
                  "Address",
                  "Join Date",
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
                    {["c1", "c2", "c3", "c4", "c5", "c6", "c7"].map((ck) => (
                      <td key={ck} className="px-4 py-3">
                        <Skeleton className="h-4 w-full" />
                      </td>
                    ))}
                  </tr>
                ))
              ) : paged.length === 0 ? (
                <tr>
                  <td
                    colSpan={7}
                    data-ocid="farmers.empty_state"
                    className="px-4 py-12 text-center text-muted-foreground"
                  >
                    No farmers found. Add your first farmer to get started.
                  </td>
                </tr>
              ) : (
                paged.map((f, i) => (
                  <tr
                    key={Number(f.id)}
                    data-ocid={`farmers.item.${i + 1}`}
                    className="border-b border-border/60 hover:bg-muted/20 transition-colors"
                  >
                    <td className="px-4 py-3 font-semibold text-primary">
                      {f.farmerId}
                    </td>
                    <td className="px-4 py-3 font-medium">{f.name}</td>
                    <td className="px-4 py-3 text-muted-foreground">
                      {f.phone}
                    </td>
                    <td className="px-4 py-3 text-muted-foreground max-w-[200px] truncate">
                      {f.address}
                    </td>
                    <td className="px-4 py-3 text-muted-foreground whitespace-nowrap">
                      {f.joinDate}
                    </td>
                    <td className="px-4 py-3">
                      <Badge
                        variant={f.isActive ? "default" : "secondary"}
                        className={
                          f.isActive
                            ? "bg-success/10 text-success border-success/20"
                            : ""
                        }
                      >
                        {f.isActive ? "Active" : "Inactive"}
                      </Badge>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          data-ocid={`farmers.edit_button.${i + 1}`}
                          onClick={() => openEdit(f)}
                          className="p-1.5 rounded-md hover:bg-accent transition-colors text-muted-foreground hover:text-foreground"
                          aria-label="Edit"
                        >
                          <Pencil className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          data-ocid={`farmers.delete_button.${i + 1}`}
                          onClick={() => setDeleteId(f.id)}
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
                data-ocid="farmers.pagination_prev"
                variant="outline"
                size="sm"
                disabled={page === 1}
                onClick={() => setPage((p) => p - 1)}
              >
                Previous
              </Button>
              <Button
                data-ocid="farmers.pagination_next"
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
        <DialogContent data-ocid="farmers.dialog" className="max-w-lg">
          <DialogHeader>
            <DialogTitle>
              {editFarmer ? "Edit Farmer" : "Add New Farmer"}
            </DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-2">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <Label htmlFor="farmerId">Farmer ID *</Label>
                <Input
                  data-ocid="farmers.input"
                  id="farmerId"
                  value={form.farmerId}
                  onChange={(e) =>
                    setForm((p) => ({ ...p, farmerId: e.target.value }))
                  }
                  placeholder="e.g. F007"
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="name">Full Name *</Label>
                <Input
                  id="name"
                  value={form.name}
                  onChange={(e) =>
                    setForm((p) => ({ ...p, name: e.target.value }))
                  }
                  placeholder="Farmer's full name"
                />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <Label htmlFor="phone">Phone *</Label>
                <Input
                  id="phone"
                  value={form.phone}
                  onChange={(e) =>
                    setForm((p) => ({ ...p, phone: e.target.value }))
                  }
                  placeholder="10-digit mobile"
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="joinDate">Join Date</Label>
                <Input
                  id="joinDate"
                  type="date"
                  value={form.joinDate}
                  onChange={(e) =>
                    setForm((p) => ({ ...p, joinDate: e.target.value }))
                  }
                />
              </div>
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="address">Address</Label>
              <Input
                id="address"
                value={form.address}
                onChange={(e) =>
                  setForm((p) => ({ ...p, address: e.target.value }))
                }
                placeholder="Village, Tehsil, District"
              />
            </div>
            <div className="flex items-center gap-3">
              <Switch
                data-ocid="farmers.switch"
                id="isActive"
                checked={form.isActive}
                onCheckedChange={(v) => setForm((p) => ({ ...p, isActive: v }))}
              />
              <Label htmlFor="isActive">Active Farmer</Label>
            </div>
          </div>
          <DialogFooter>
            <Button
              data-ocid="farmers.cancel_button"
              variant="outline"
              onClick={() => setFormOpen(false)}
            >
              Cancel
            </Button>
            <Button
              data-ocid="farmers.submit_button"
              onClick={handleSubmit}
              disabled={isPending}
            >
              {isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              {editFarmer ? "Update Farmer" : "Add Farmer"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Delete Confirm */}
      <AlertDialog
        open={deleteId !== null}
        onOpenChange={(o) => !o && setDeleteId(null)}
      >
        <AlertDialogContent data-ocid="farmers.modal">
          <AlertDialogHeader>
            <AlertDialogTitle>Remove Farmer</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to remove this farmer? This action cannot be
              undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel data-ocid="farmers.cancel_button">
              Cancel
            </AlertDialogCancel>
            <AlertDialogAction
              data-ocid="farmers.confirm_button"
              onClick={handleDelete}
              className="bg-destructive hover:bg-destructive/90 text-destructive-foreground"
            >
              {deleteMutation.isPending && (
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              )}
              Remove Farmer
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
