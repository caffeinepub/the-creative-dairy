import type { Principal } from "@icp-sdk/core/principal";
export interface Some<T> {
    __kind__: "Some";
    value: T;
}
export interface None {
    __kind__: "None";
}
export type Option<T> = Some<T> | None;
export interface Farmer {
    id: bigint;
    farmerId: string;
    joinDate: string;
    name: string;
    isActive: boolean;
    address: string;
    phone: string;
}
export interface CollectionRecord {
    id: bigint;
    snfPercent: number;
    farmerId: string;
    centerName: string;
    date: string;
    createdAt: bigint;
    quantityLiters: number;
    weightKg: number;
    session: string;
    weightDifference: number;
    fatPercent: number;
}
export interface DashboardStats {
    totalVLCCCollections: bigint;
    totalMCCCollections: bigint;
    avgFatPercent: number;
    avgSnfPercent: number;
    totalPaymentsPaid: bigint;
    totalNetAmount: number;
    totalFarmers: bigint;
}
export interface UserProfile {
    name: string;
    role: string;
    email: string;
}
export interface PaymentRecord {
    id: bigint;
    status: string;
    totalQuantityLiters: number;
    netAmount: number;
    farmerId: string;
    avgFatPercent: number;
    createdAt: bigint;
    paymentPeriod: string;
    deductions: number;
    grossAmount: number;
    ratePerLiter: number;
    avgSnfPercent: number;
    paymentDate: string;
}
export enum UserRole {
    admin = "admin",
    user = "user",
    guest = "guest"
}
export interface backendInterface {
    assignCallerUserRole(user: Principal, role: UserRole): Promise<void>;
    createFarmer(farmer: Farmer): Promise<bigint>;
    createMCCRecord(record: CollectionRecord): Promise<bigint>;
    createPaymentRecord(record: PaymentRecord): Promise<bigint>;
    createVLCCRecord(record: CollectionRecord): Promise<bigint>;
    deleteFarmer(id: bigint): Promise<void>;
    deleteMCCRecord(id: bigint): Promise<void>;
    deletePaymentRecord(id: bigint): Promise<void>;
    deleteVLCCRecord(id: bigint): Promise<void>;
    getAllFarmers(): Promise<Array<Farmer>>;
    getAllMCCRecords(): Promise<Array<CollectionRecord>>;
    getAllPaymentRecords(): Promise<Array<PaymentRecord>>;
    getAllVLCCRecords(): Promise<Array<CollectionRecord>>;
    getCallerUserProfile(): Promise<UserProfile | null>;
    getCallerUserRole(): Promise<UserRole>;
    getDashboardStats(): Promise<DashboardStats>;
    getFarmerById(id: bigint): Promise<Farmer>;
    getMCCByFarmer(farmerId: string): Promise<Array<CollectionRecord>>;
    getMCCRecordById(id: bigint): Promise<CollectionRecord>;
    getPaymentRecordById(id: bigint): Promise<PaymentRecord>;
    getPaymentsByFarmer(farmerId: string): Promise<Array<PaymentRecord>>;
    getUserProfile(user: Principal): Promise<UserProfile | null>;
    getVLCCByFarmer(farmerId: string): Promise<Array<CollectionRecord>>;
    getVLCCRecordById(id: bigint): Promise<CollectionRecord>;
    isCallerAdmin(): Promise<boolean>;
    saveCallerUserProfile(profile: UserProfile): Promise<void>;
    updateFarmer(id: bigint, farmer: Farmer): Promise<void>;
    updateMCCRecord(id: bigint, record: CollectionRecord): Promise<void>;
    updatePaymentRecord(id: bigint, record: PaymentRecord): Promise<void>;
    updateVLCCRecord(id: bigint, record: CollectionRecord): Promise<void>;
}
