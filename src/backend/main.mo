import Map "mo:core/Map";
import Time "mo:core/Time";
import Array "mo:core/Array";
import Runtime "mo:core/Runtime";
import Order "mo:core/Order";
import Text "mo:core/Text";
import Float "mo:core/Float";
import Int "mo:core/Int";
import Iter "mo:core/Iter";
import Nat "mo:core/Nat";
import Principal "mo:core/Principal";
import AccessControl "authorization/access-control";
import MixinAuthorization "authorization/MixinAuthorization";

actor {
  // Access control
  let accessControlState = AccessControl.initState();
  include MixinAuthorization(accessControlState);

  // User Profile Type
  public type UserProfile = {
    name : Text;
    role : Text;
    email : Text;
  };

  let userProfiles = Map.empty<Principal, UserProfile>();

  // Type definitions
  type Farmer = {
    id : Nat;
    name : Text;
    farmerId : Text;
    phone : Text;
    address : Text;
    joinDate : Text;
    isActive : Bool;
  };

  type CollectionRecord = {
    id : Nat;
    farmerId : Text;
    date : Text;
    session : Text; // "AM" or "PM"
    quantityLiters : Float;
    fatPercent : Float;
    snfPercent : Float;
    weightKg : Float;
    weightDifference : Float;
    centerName : Text;
    createdAt : Int;
  };

  type PaymentRecord = {
    id : Nat;
    farmerId : Text;
    paymentPeriod : Text;
    totalQuantityLiters : Float;
    avgFatPercent : Float;
    avgSnfPercent : Float;
    ratePerLiter : Float;
    grossAmount : Float;
    deductions : Float;
    netAmount : Float;
    paymentDate : Text;
    status : Text; // "Paid" or "Pending"
    createdAt : Int;
  };

  type DashboardStats = {
    totalFarmers : Nat;
    totalVLCCCollections : Nat;
    totalMCCCollections : Nat;
    totalPaymentsPaid : Nat;
    totalNetAmount : Float;
    avgFatPercent : Float;
    avgSnfPercent : Float;
  };

  // Storage
  module Farmer {
    public func compare(farmer1 : Farmer, farmer2 : Farmer) : Order.Order {
      Nat.compare(farmer1.id, farmer2.id);
    };
  };

  let farmers = Map.empty<Nat, Farmer>();

  module CollectionRecord {
    public func compareByCreatedAt(a : CollectionRecord, b : CollectionRecord) : Order.Order {
      Int.compare(a.createdAt, b.createdAt);
    };
  };

  let vlccRecords = Map.empty<Nat, CollectionRecord>();
  let mccRecords = Map.empty<Nat, CollectionRecord>();

  module PaymentRecord {
    public func compareByCreatedAt(a : PaymentRecord, b : PaymentRecord) : Order.Order {
      Int.compare(a.createdAt, b.createdAt);
    };
  };

  let paymentRecords = Map.empty<Nat, PaymentRecord>();

  // ID counters
  var nextFarmerId = 1;
  var nextVLCCId = 1;
  var nextMCCId = 1;
  var nextPaymentId = 1;

  // Seed data
  func seedData() {
    let sampleFarmers : [Farmer] = [
      {
        id = nextFarmerId;
        name = "John Doe";
        farmerId = "F001";
        phone = "1234567890";
        address = "Village 1";
        joinDate = "2023-01-15";
        isActive = true;
      },
      {
        id = nextFarmerId + 1;
        name = "Jane Smith";
        farmerId = "F002";
        phone = "0987654321";
        address = "Village 2";
        joinDate = "2023-02-10";
        isActive = true;
      },
      {
        id = nextFarmerId + 2;
        name = "Michael Johnson";
        farmerId = "F003";
        phone = "5555555555";
        address = "Village 3";
        joinDate = "2023-03-05";
        isActive = true;
      },
      {
        id = nextFarmerId + 3;
        name = "Emily Williams";
        farmerId = "F004";
        phone = "9876543210";
        address = "Village 4";
        joinDate = "2023-04-20";
        isActive = true;
      },
      {
        id = nextFarmerId + 4;
        name = "David Brown";
        farmerId = "F005";
        phone = "2468101214";
        address = "Village 5";
        joinDate = "2023-05-08";
        isActive = true;
      },
    ];

    for (farmer in sampleFarmers.values()) {
      farmers.add(farmer.id, farmer);
    };

    nextFarmerId += 5;
  };

  seedData();

  // User Profile Management
  public query ({ caller }) func getCallerUserProfile() : async ?UserProfile {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can view profiles");
    };
    userProfiles.get(caller);
  };

  public query ({ caller }) func getUserProfile(user : Principal) : async ?UserProfile {
    if (caller != user and not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: Can only view your own profile");
    };
    userProfiles.get(user);
  };

  public shared ({ caller }) func saveCallerUserProfile(profile : UserProfile) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can save profiles");
    };
    userProfiles.add(caller, profile);
  };

  // CRUD operations

  // Farmers
  public shared ({ caller }) func createFarmer(farmer : Farmer) : async Nat {
    if (not (AccessControl.isAdmin(accessControlState, caller))) {
      Runtime.trap("Unauthorized: Only admins can create farmers");
    };
    let newFarmer = {
      farmer with
      id = nextFarmerId;
    };
    farmers.add(nextFarmerId, newFarmer);
    nextFarmerId += 1;
    newFarmer.id;
  };

  public query ({ caller }) func getAllFarmers() : async [Farmer] {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can view farmers");
    };
    farmers.values().toArray().sort();
  };

  public query ({ caller }) func getFarmerById(id : Nat) : async Farmer {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can view farmers");
    };
    switch (farmers.get(id)) {
      case (null) { Runtime.trap("Farmer not found") };
      case (?farmer) { farmer };
    };
  };

  public shared ({ caller }) func updateFarmer(id : Nat, farmer : Farmer) : async () {
    if (not (AccessControl.isAdmin(accessControlState, caller))) {
      Runtime.trap("Unauthorized: Only admins can update farmers");
    };
    if (not (farmers.containsKey(id))) { Runtime.trap("Farmer not found") };
    let updatedFarmer = { farmer with id };
    farmers.add(id, updatedFarmer);
  };

  public shared ({ caller }) func deleteFarmer(id : Nat) : async () {
    if (not (AccessControl.isAdmin(accessControlState, caller))) {
      Runtime.trap("Unauthorized: Only admins can delete farmers");
    };
    if (not (farmers.containsKey(id))) { Runtime.trap("Farmer not found") };
    farmers.remove(id);
  };

  // VLCC Collection Records
  public shared ({ caller }) func createVLCCRecord(record : CollectionRecord) : async Nat {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can create VLCC records");
    };
    let newRecord = {
      record with
      id = nextVLCCId;
      createdAt = Time.now();
    };
    vlccRecords.add(nextVLCCId, newRecord);
    nextVLCCId += 1;
    newRecord.id;
  };

  public query ({ caller }) func getAllVLCCRecords() : async [CollectionRecord] {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can view VLCC records");
    };
    vlccRecords.values().toArray().sort(CollectionRecord.compareByCreatedAt);
  };

  public query ({ caller }) func getVLCCRecordById(id : Nat) : async CollectionRecord {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can view VLCC records");
    };
    switch (vlccRecords.get(id)) {
      case (null) { Runtime.trap("VLCC record not found") };
      case (?record) { record };
    };
  };

  public shared ({ caller }) func updateVLCCRecord(id : Nat, record : CollectionRecord) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can update VLCC records");
    };
    if (not (vlccRecords.containsKey(id))) { Runtime.trap("VLCC record not found") };
    let updatedRecord = { record with id };
    vlccRecords.add(id, updatedRecord);
  };

  public shared ({ caller }) func deleteVLCCRecord(id : Nat) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can delete VLCC records");
    };
    if (not (vlccRecords.containsKey(id))) { Runtime.trap("VLCC record not found") };
    vlccRecords.remove(id);
  };

  // MCC Collection Records
  public shared ({ caller }) func createMCCRecord(record : CollectionRecord) : async Nat {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can create MCC records");
    };
    let newRecord = {
      record with
      id = nextMCCId;
      createdAt = Time.now();
    };
    mccRecords.add(nextMCCId, newRecord);
    nextMCCId += 1;
    newRecord.id;
  };

  public query ({ caller }) func getAllMCCRecords() : async [CollectionRecord] {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can view MCC records");
    };
    mccRecords.values().toArray().sort(CollectionRecord.compareByCreatedAt);
  };

  public query ({ caller }) func getMCCRecordById(id : Nat) : async CollectionRecord {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can view MCC records");
    };
    switch (mccRecords.get(id)) {
      case (null) { Runtime.trap("MCC record not found") };
      case (?record) { record };
    };
  };

  public shared ({ caller }) func updateMCCRecord(id : Nat, record : CollectionRecord) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can update MCC records");
    };
    if (not (mccRecords.containsKey(id))) { Runtime.trap("MCC record not found") };
    let updatedRecord = { record with id };
    mccRecords.add(id, updatedRecord);
  };

  public shared ({ caller }) func deleteMCCRecord(id : Nat) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can delete MCC records");
    };
    if (not (mccRecords.containsKey(id))) { Runtime.trap("MCC record not found") };
    mccRecords.remove(id);
  };

  // Payment Records
  public shared ({ caller }) func createPaymentRecord(record : PaymentRecord) : async Nat {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can create payment records");
    };
    let newRecord = {
      record with
      id = nextPaymentId;
      createdAt = Time.now();
    };
    paymentRecords.add(nextPaymentId, newRecord);
    nextPaymentId += 1;
    newRecord.id;
  };

  public query ({ caller }) func getAllPaymentRecords() : async [PaymentRecord] {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can view payment records");
    };
    paymentRecords.values().toArray().sort(PaymentRecord.compareByCreatedAt);
  };

  public query ({ caller }) func getPaymentRecordById(id : Nat) : async PaymentRecord {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can view payment records");
    };
    switch (paymentRecords.get(id)) {
      case (null) { Runtime.trap("Payment record not found") };
      case (?record) { record };
    };
  };

  public shared ({ caller }) func updatePaymentRecord(id : Nat, record : PaymentRecord) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can update payment records");
    };
    if (not (paymentRecords.containsKey(id))) { Runtime.trap("Payment record not found") };
    let updatedRecord = { record with id };
    paymentRecords.add(id, updatedRecord);
  };

  public shared ({ caller }) func deletePaymentRecord(id : Nat) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can delete payment records");
    };
    if (not (paymentRecords.containsKey(id))) { Runtime.trap("Payment record not found") };
    paymentRecords.remove(id);
  };

  // Aggregate queries

  public query ({ caller }) func getDashboardStats() : async DashboardStats {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can view dashboard stats");
    };
    let totalFarmers = farmers.size();
    let totalVLCCCollections = vlccRecords.size();
    let totalMCCCollections = mccRecords.size();

    let totalPaymentsPaid = paymentRecords.values().toArray().filter(func(p) { p.status == "Paid" }).size();
    let totalNetAmount = paymentRecords.values().toArray().foldLeft(
      0.0,
      func(acc, rec) { acc + rec.netAmount },
    );

    let allCollections = vlccRecords.values().toArray().concat(mccRecords.values().toArray());

    let avgFatPercent = if (allCollections.size() == 0) {
      0.0;
    } else {
      allCollections.foldLeft(
        0.0,
        func(acc, rec) { acc + rec.fatPercent },
      ) / allCollections.size().toFloat();
    };

    let avgSnfPercent = if (allCollections.size() == 0) {
      0.0;
    } else {
      allCollections.foldLeft(
        0.0,
        func(acc, rec) { acc + rec.snfPercent },
      ) / allCollections.size().toFloat();
    };

    {
      totalFarmers;
      totalVLCCCollections;
      totalMCCCollections;
      totalPaymentsPaid;
      totalNetAmount;
      avgFatPercent;
      avgSnfPercent;
    };
  };

  public query ({ caller }) func getVLCCByFarmer(farmerId : Text) : async [CollectionRecord] {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can view VLCC records");
    };
    vlccRecords.values().toArray().filter(
      func(record) { record.farmerId == farmerId }
    ).sort(CollectionRecord.compareByCreatedAt);
  };

  public query ({ caller }) func getMCCByFarmer(farmerId : Text) : async [CollectionRecord] {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can view MCC records");
    };
    mccRecords.values().toArray().filter(
      func(record) { record.farmerId == farmerId }
    ).sort(CollectionRecord.compareByCreatedAt);
  };

  public query ({ caller }) func getPaymentsByFarmer(farmerId : Text) : async [PaymentRecord] {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can view payment records");
    };
    paymentRecords.values().toArray().filter(
      func(record) { record.farmerId == farmerId }
    ).sort(PaymentRecord.compareByCreatedAt);
  };
};
