import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import type { CollectionRecord, Farmer, PaymentRecord } from "../backend";
import { useActor } from "./useActor";

// ---- Farmers ----
export function useGetAllFarmers() {
  const { actor, isFetching } = useActor();
  return useQuery<Farmer[]>({
    queryKey: ["farmers"],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getAllFarmers();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useCreateFarmer() {
  const { actor } = useActor();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (farmer: Farmer) => actor!.createFarmer(farmer),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["farmers"] }),
  });
}

export function useUpdateFarmer() {
  const { actor } = useActor();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, farmer }: { id: bigint; farmer: Farmer }) =>
      actor!.updateFarmer(id, farmer),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["farmers"] }),
  });
}

export function useDeleteFarmer() {
  const { actor } = useActor();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: bigint) => actor!.deleteFarmer(id),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["farmers"] });
      qc.invalidateQueries({ queryKey: ["dashboard"] });
    },
  });
}

// ---- VLCC Collections ----
export function useGetAllVLCC() {
  const { actor, isFetching } = useActor();
  return useQuery<CollectionRecord[]>({
    queryKey: ["vlcc"],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getAllVLCCRecords();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useCreateVLCC() {
  const { actor } = useActor();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (record: CollectionRecord) => actor!.createVLCCRecord(record),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["vlcc"] });
      qc.invalidateQueries({ queryKey: ["dashboard"] });
    },
  });
}

export function useUpdateVLCC() {
  const { actor } = useActor();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, record }: { id: bigint; record: CollectionRecord }) =>
      actor!.updateVLCCRecord(id, record),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["vlcc"] }),
  });
}

export function useDeleteVLCC() {
  const { actor } = useActor();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: bigint) => actor!.deleteVLCCRecord(id),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["vlcc"] });
      qc.invalidateQueries({ queryKey: ["dashboard"] });
    },
  });
}

// ---- MCC Collections ----
export function useGetAllMCC() {
  const { actor, isFetching } = useActor();
  return useQuery<CollectionRecord[]>({
    queryKey: ["mcc"],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getAllMCCRecords();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useCreateMCC() {
  const { actor } = useActor();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (record: CollectionRecord) => actor!.createMCCRecord(record),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["mcc"] });
      qc.invalidateQueries({ queryKey: ["dashboard"] });
    },
  });
}

export function useUpdateMCC() {
  const { actor } = useActor();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, record }: { id: bigint; record: CollectionRecord }) =>
      actor!.updateMCCRecord(id, record),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["mcc"] }),
  });
}

export function useDeleteMCC() {
  const { actor } = useActor();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: bigint) => actor!.deleteMCCRecord(id),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["mcc"] });
      qc.invalidateQueries({ queryKey: ["dashboard"] });
    },
  });
}

// ---- Payments ----
export function useGetAllPayments() {
  const { actor, isFetching } = useActor();
  return useQuery<PaymentRecord[]>({
    queryKey: ["payments"],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getAllPaymentRecords();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useCreatePayment() {
  const { actor } = useActor();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (record: PaymentRecord) => actor!.createPaymentRecord(record),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["payments"] });
      qc.invalidateQueries({ queryKey: ["dashboard"] });
    },
  });
}

export function useUpdatePayment() {
  const { actor } = useActor();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, record }: { id: bigint; record: PaymentRecord }) =>
      actor!.updatePaymentRecord(id, record),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["payments"] }),
  });
}

export function useDeletePayment() {
  const { actor } = useActor();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: bigint) => actor!.deletePaymentRecord(id),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["payments"] });
      qc.invalidateQueries({ queryKey: ["dashboard"] });
    },
  });
}

// ---- Dashboard Stats ----
export function useGetDashboardStats() {
  const { actor, isFetching } = useActor();
  return useQuery({
    queryKey: ["dashboard"],
    queryFn: async () => {
      if (!actor) return null;
      return actor.getDashboardStats();
    },
    enabled: !!actor && !isFetching,
  });
}
