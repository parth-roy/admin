// ─────────────────────────────────────────────────────────────────────────────
// Admin API Type Definitions — mirrors Prisma models returned by the backend
// ─────────────────────────────────────────────────────────────────────────────

export type UserRole = 'CUSTOMER' | 'DRIVER' | 'FLEET_OWNER' | 'ADMIN';
export type DriverStatus = 'OFFLINE' | 'AVAILABLE' | 'ON_TRIP' | 'BREAK';
export type BookingStatus = 'DRAFT' | 'CONFIRMED' | 'DRIVER_ASSIGNED' | 'DRIVER_ARRIVING' | 'PICKED_UP' | 'IN_TRANSIT' | 'DELIVERED' | 'COMPLETED' | 'CANCELLED';
export type PaymentStatus = 'PENDING' | 'PAID' | 'REFUNDED' | 'FAILED';
export type VehicleType = 'BIKE' | 'THREE_WHEELER' | 'TATA_ACE' | 'MINI_TRUCK';
export type SubscriptionPlan = 'BASIC' | 'STANDARD' | 'PRO' | 'PREMIUM';
export type UlipVerifStatus = 'PENDING' | 'VERIFIED' | 'FAILED' | 'MANUAL_REVIEW';
export type DocumentStatus = 'PENDING' | 'VERIFIED' | 'REJECTED';
export type SupportTicketStatus = 'OPEN' | 'IN_PROGRESS' | 'RESOLVED' | 'CLOSED';
export type WalletTransactionType = 'CREDIT' | 'DEBIT';
export type WalletTransactionReason = 'TOP_UP' | 'BOOKING_PAYMENT' | 'REFUND' | 'CASHBACK' | 'ADMIN_CREDIT';

// ── Paginated response wrapper ────────────────────────────────────────────────
export interface Paginated<T> {
  total: number;
  page: number;
  limit: number;
  data: T[];
}

// ── API Success wrapper ───────────────────────────────────────────────────────
export interface ApiResponse<T> {
  success: boolean;
  data: T;
}

// ── Auth ─────────────────────────────────────────────────────────────────────
export interface AdminUser {
  id: string;
  name: string | null;
  email: string | null;
  phone: string;
  role: UserRole;
  profileImageUrl: string | null;
  createdAt: string;
}

export interface AuthTokens {
  accessToken: string;
  refreshToken: string;
  admin: AdminUser;
}

// ── Dashboard ─────────────────────────────────────────────────────────────────
export interface DashboardStats {
  activeBookings: number;
  driversOnline: number;
  pendingAssignment: number;
  openTickets: number;
  todayRevenue: number;
  todayBookings: number;
  newUsers: number;
  driverApplications: number;
  totalBookings?: number;
  totalRevenue?: number;
  totalDrivers?: number;
  totalCustomers?: number;
  totalWorkforce?: number;
  statusDistribution?: Record<string, number>;
  activeWorkforceJobs?: number;
  formDriverLeadsCount?: number;
  formGigLeadsCount?: number;
}

export interface RevenueTrendPoint {
  day: string;
  revenue: number;
  bookings: number;
}

export interface DashboardAlerts {
  ulipManualReview: number;
  docsPending: number;
  fleetDocsExpiring: number;
  paymentFailures: number;
  subscriptionsExpiring: number;
}

export interface AgentDriverDetails {
  quoteId: string;
  status: string;
  negotiatedAmount: number;
  flatFeeBounty: number;
  isDriverVerified: boolean;
  createdAt: string;
  agent: {
    id: string;
    name: string;
    phone: string;
    primaryCity: string;
    isKycVerified: boolean;
  };
  driver: {
    name: string;
    phone: string;
    altPhone?: string | null;
    licenseNo?: string | null;
    licensePhotoUrl?: string | null;
    aadhaarNo?: string | null;
    aadhaarPhotoUrl?: string | null;
    city?: string | null;
    isOwnerDriver?: boolean;
    ownerName?: string | null;
    ownerPhone?: string | null;
  };
  truck: {
    vehicleRegNo: string;
    vehicleType: string;
    vehicleBodyType: string;
    vehicleRcPhotoUrl: string;
    vehiclePhotoUrl?: string | null;
    permitType?: string;
    fitnessValidTill?: string | null;
    insuranceValidTill?: string | null;
  };
  terms: {
    negotiatedAmount: number;
    advanceRequired: number;
    readyToLoadAt: string;
    agentNotes: string;
  };
  load?: {
    loadId?: string;
    pickupCity?: string;
    dropCity?: string;
    pickupAddress?: string;
    dropAddress?: string;
    customerBudget?: number;
  } | null;
}

// ── Bookings ──────────────────────────────────────────────────────────────────
export interface BookingListItem {
  id: string;
  bookingNumber: string;
  status: BookingStatus;
  vehicleType: VehicleType;
  totalFare: number;
  paymentStatus: PaymentStatus;
  createdAt: string;
  customer: { id: string; name: string | null; phone: string };
  driver: { user: { name: string | null; phone: string } } | null;
  driverId: string | null;
  bookingPersona?: "INDIVIDUAL" | "ENTERPRISE" | "CONTRACTUAL";
  truckCount?: number;
  contractDuration?: string | null;
  urgencyWindow?: string;
  slaExpiresAt?: string | null;
  hasAgentDriver?: boolean;
  agentDriverCount?: number;
  agentDriverDetails?: AgentDriverDetails | null;
  pickupAddress?: string;
  grandTotal?: number;
}

export interface BookingStop {
  id: string;
  sequence: number;
  address: string;
  lat?: number | null;
  lng?: number | null;
  latitude?: number | null;
  longitude?: number | null;
  receiverName?: string | null;
  receiverPhone?: string | null;
  isCompleted?: boolean;
  podPhotoUrl?: string | null;
  podVerifiedAt?: string | null;
}

export interface BookingDetail extends BookingListItem {
  stops: BookingStop[];
  pickupLat?: number;
  pickupLng?: number;
  pickupAddress: string;
  cancellationReason: string | null;
  cancelledBy: string | null;
  cancellationTime?: string | null;
  earning: DriverEarning | null;
  fleetEarning?: any;
  pricingAuditLog?: any[];
  grandTotal?: number;
  gstAmount?: number;
  taxAmount?: number;
  baseFare?: number;
  distanceFare?: number;
  timeFare?: number;
  fuelSurcharge?: number;
  loadingCharge?: number;
  laborCharge?: number;
  hasLoadingService?: boolean;
  laborRequired?: boolean;
  laborersCount?: number | null;
  laborType?: string | null;
  tollCharge?: number;
  waitingCharge?: number;
  discountAmount?: number;
  coinsRedeemed?: number;
  surgeMultiplier?: number;
  estimatedDistance?: number;
  estimatedDuration?: number;
  estimatedPickupEta?: number;
  etaMinutes?: number;
  actualPickupTime?: string | null;
  actualDeliveryTime?: string | null;
  paymentMethod?: string | null;
  paymentRef?: string | null;
  razorpayOrderId?: string | null;
  pickupOtp?: string | null;
  goodsType?: string;
  goodsDescription?: string | null;
  goodsWeightKg?: number | null;
  goodsQuantity?: number;
  goodsLengthCm?: number | null;
  goodsWidthCm?: number | null;
  goodsHeightCm?: number | null;
  declaredGoodsValue?: number | null;
  handlingInstructions?: string | null;
  containsRestrictedGoods?: boolean;
  goodsImageUrls?: string[];
  receiverName?: string | null;
  receiverPhone?: string | null;
  gstin?: string | null;
  gstBusinessName?: string | null;
  customerNote?: string | null;
  customerRating?: number | null;
  driverRating?: number | null;
  invoiceUrl?: string | null;
  locationHistory?: Array<{ latitude: number; longitude: number; recordedAt: string }>;
  driver?: {
    id?: string;
    currentLat?: number | null;
    currentLng?: number | null;
    user?: { id?: string; name: string | null; phone: string; email?: string | null; profileImageUrl?: string | null };
    vehicle?: { id?: string; registrationNo: string; type: string; model?: string | null } | null;
  } | null;
  truckAssignment?: any;
}

export interface MatchedOnboardedDriver {
  driverId: string;
  userId: string;
  name: string;
  phone: string;
  email?: string | null;
  profileImageUrl?: string | null;
  rating: number;
  totalTrips: number;
  status: 'AVAILABLE' | 'OFFLINE' | 'ON_TRIP' | 'BREAK';
  isDocVerified: boolean;
  dlNumber?: string | null;
  rtoCode?: string;
  locationName: string;
  locationSource: 'LIVE_GPS' | 'RTO_REGISTRATION' | 'STATE_CAPITAL';
  lat?: number | null;
  lng?: number | null;
  distanceKm: number | null;
  tier: 'LOCAL' | 'NEARBY' | 'REGIONAL' | 'EXTENDED';
  isVehicleMatch: boolean;
  matchScore: number;
  matchBadges: string[];
  isCurrentlyAssigned: boolean;
  vehicle?: {
    id: string;
    registrationNo: string;
    type: string;
    model?: string | null;
    capacityKg?: number | null;
    year?: number | null;
    color?: string | null;
    rcVerifStatus?: string;
  } | null;
}

export interface MatchedDriversResponse {
  booking: {
    id: string;
    bookingNumber: string;
    pickupAddress: string;
    vehicleType: string;
    goodsType?: string;
    status: string;
    assignedDriverId?: string | null;
  };
  totalMatched: number;
  drivers: MatchedOnboardedDriver[];
}

// ── Users ─────────────────────────────────────────────────────────────────────
export interface UserListItem {
  id: string;
  name: string | null;
  phone: string;
  email: string | null;
  role: UserRole;
  isActive: boolean;
  createdAt: string;
  wallet: { cachedBalance: number } | null;
  coinBalance: { cachedBalance: number } | null;
  _count: { bookings: number };
}

export interface UserDetail extends UserListItem {
  driver: DriverDetail | null;
  fleetOwner: FleetOwnerDetail | null;
  supportTickets: SupportTicket[];
  bookings: BookingListItem[];
}

// ── Drivers ───────────────────────────────────────────────────────────────────
export interface DriverDocument {
  id: string;
  type: string;
  status: DocumentStatus;
  fileUrl?: string | null;
  rejectedReason?: string | null;
  createdAt?: string;
  verifiedAt?: string | null;
}

export interface DriverSubscription {
  id: string;
  plan: SubscriptionPlan;
  endDate: string;
  isActive: boolean;
}

export interface DriverVehicle {
  id: string;
  registrationNo: string;
  type: VehicleType | string;
  rcVerifStatus: UlipVerifStatus | string;
  make?: string;
  model?: string;
}

export interface DriverListItem {
  id: string;
  userId: string;
  licenseNumber: string;
  status: DriverStatus;
  dlVerifStatus: UlipVerifStatus;
  isDocVerified: boolean;
  rating: number;
  totalTrips: number;
  createdAt: string;
  user: { id: string; name: string | null; phone: string; email: string | null; isActive: boolean };
  vehicle?: { id: string; registrationNo: string; type: string; rcVerifStatus: string; make?: string; model?: string } | null;
  fleetOwner?: { id: string; companyName: string; user?: { name: string; phone: string } } | null;
  subscription: DriverSubscription | null;
  documents: DriverDocument[];
  complianceScore?: number;
  source?: 'APP' | 'WEBSITE';
  leadId?: string;
  websiteLeadDetails?: {
    city?: string;
    state?: string;
    alternatePhone?: string | null;
    transportHub?: string | null;
    aadharNumber?: string;
    givenAddress?: string | null;
    autoAddress?: string | null;
    isLocationVerified?: boolean;
    locationDistance?: number | null;
    status?: string;
  };
}

export interface DriverEarning {
  id: string;
  grossAmount: number;
  commission: number;
  netAmount: number;
  paidAt: string | null;
  createdAt: string;
  booking: { bookingNumber: string };
  driver?: { user: { name: string | null; phone: string } };
}

export interface VerificationLog {
  id: string;
  entityType: string;
  entityId: string;
  apiType: string;
  status: string;
  rawResponse: any;
  calledAt: string;
}

export interface DriverDetail extends DriverListItem {
  dlNumber?: string | null;
  dob?: string | null;
  permitTypes?: string | null;
  dlVerifiedAt?: string | null;
  dlUlipRawResponse?: any;
  bankAccountNo?: string | null;
  bankIfsc?: string | null;
  bankName?: string | null;
  bankAccountHolderName?: string | null;
  bankVerified?: boolean;
  user: {
    id: string;
    name: string | null;
    phone: string;
    email: string | null;
    isActive: boolean;
    profileImageUrl?: string | null;
    wallet?: { cachedBalance: number } | null;
    coinBalance?: { balance: number } | null;
  };
  vehicle?: {
    id: string;
    registrationNo: string;
    type: string;
    make?: string;
    model?: string;
    year?: number;
    color?: string | null;
    capacityKg?: number;
    ownerName?: string | null;
    chassisNumber?: string | null;
    engineNumber?: string | null;
    rcVerifStatus: string;
    rcVerifiedAt?: string | null;
  } | null;
  documents: DriverDocument[];
  earnings: DriverEarning[];
  verificationLogs: VerificationLog[];
  bookings?: Array<{
    id: string;
    bookingNumber: string;
    status: string;
    totalFare: number;
    pickupAddress: string;
    createdAt: string;
  }>;
}

// ── Fleet ─────────────────────────────────────────────────────────────────────
export interface FleetOwnerListItem {
  id: string;
  userId: string;
  companyName: string | null;
  isVerified: boolean;
  isActive: boolean;
  createdAt: string;
  user: { id: string; name: string | null; phone: string; email: string | null; isActive: boolean };
  wallet: { cachedBalance: number } | null;
  _count: { trucks: number; drivers: number };
  complianceScore?: number;
}

export interface FleetTruck {
  id: string;
  registrationNo: string;
  vehicleType: VehicleType;
  insuranceExpiry: string | null;
  fitnessExpiry: string | null;
  pucExpiry: string | null;
  permitExpiry: string | null;
  rcVerifStatus: UlipVerifStatus;
  fleetOwner: { companyName: string | null; user: { name: string | null } };
}

export interface FleetOwnerDetail extends FleetOwnerListItem {
  trucks: FleetTruck[];
}

// ── Finance ───────────────────────────────────────────────────────────────────
export interface RevenueOverview {
  totalRevenue: number;
  totalBookings: number;
  platformCommission: number;
  activeSubscriptions: number;
  totalRefunds: number;
}

export interface FleetEarning {
  id: string;
  amount: number;
  fleetNet: number;
  paidAt: string | null;
  createdAt: string;
  fleetOwner: { companyName: string | null };
  booking: { bookingNumber: string };
}

export interface WalletTransaction {
  id: string;
  type: WalletTransactionType;
  reason: WalletTransactionReason;
  amount: number;
  balanceAfter: number;
  note: string | null;
  createdAt: string;
  wallet: { user: { name: string | null; phone: string } };
}

// ── Support ───────────────────────────────────────────────────────────────────
export interface SupportMessage {
  id: string;
  senderId: string;
  isAgent: boolean;
  content: string;
  createdAt: string;
}

export interface SupportTicket {
  id: string;
  subject: string;
  status: SupportTicketStatus;
  createdAt: string;
  user: { id: string; name: string | null; phone: string; role: UserRole };
  bookingId: string | null;
  messages: SupportMessage[];
}

// ── Platform ──────────────────────────────────────────────────────────────────
export interface VehicleTypePricing {
  id: string;
  vehicleType: VehicleType;
  displayName: string;
  baseFare: number;
  pricePerKm: number;
  minFare: number;
  capacityKg: number | null;
  capacityDesc: string | null;
  isActive: boolean;
}

export interface Announcement {
  id: string;
  title: string;
  body: string;
  imageUrl: string | null;
  linkUrl: string | null;
  isActive: boolean;
  startsAt: string | null;
  endsAt: string | null;
  createdAt: string;
}

// ── Pagination Params ─────────────────────────────────────────────────────────
export interface PaginationParams {
  page?: number;
  limit?: number;
}

export interface BookingsParams extends PaginationParams {
  status?: BookingStatus | string;
  vehicleType?: VehicleType;
  paymentStatus?: PaymentStatus;
  search?: string;
  unassigned?: boolean;
  from?: string;
  to?: string;
  hasAgentDriver?: boolean;
}

export interface UsersParams extends PaginationParams {
  role?: UserRole;
  isActive?: boolean;
  search?: string;
}

export interface DriverStatsSummary {
  total: number;
  totalDrivers: number;
  totalLeads: number;
  available: number;
  onTrip: number;
  offline: number;
  docsPending: number;
  docsVerified: number;
  blocked: number;
}

export interface DriversParams extends PaginationParams {
  status?: DriverStatus;
  dlVerifStatus?: UlipVerifStatus;
  rcVerifStatus?: UlipVerifStatus;
  isDocVerified?: boolean;
  plan?: SubscriptionPlan;
  search?: string;
  vehicleType?: string;
  source?: 'ALL' | 'ONBOARDED' | 'LEADS' | 'APP' | 'WEBSITE';
  includeLeads?: boolean;
  accountStatus?: 'ALL' | 'ACTIVE' | 'BLOCKED';
  state?: string;
  tripsFilter?: 'ALL' | 'HAS_TRIPS' | 'ZERO_TRIPS';
  sortBy?: string;
}

export interface FleetParams extends PaginationParams {
  search?: string;
  isVerified?: boolean;
  isActive?: boolean;
}

export interface FinanceParams extends PaginationParams {
  from?: string;
  to?: string;
  driverId?: string;
  fleetId?: string;
  plan?: SubscriptionPlan;
  isActive?: boolean;
  reason?: WalletTransactionReason;
  userId?: string;
}

export interface TicketsParams extends PaginationParams {
  status?: SupportTicketStatus;
  search?: string;
}
export interface Withdrawal {
  id: string;
  driverId?: string;
  fleetId?: string;
  workerId?: string;
  amount: number;
  status: 'PENDING' | 'PROCESSING' | 'COMPLETED' | 'FAILED';
  razorpayPayoutId?: string;
  failureReason?: string;
  createdAt: string;
  updatedAt: string;
  driver?: { user: { name: string; phone: string } };
  fleet?: { companyName: string; ownerName: string };
  worker?: { name: string; phone: string };
}

// ── Marketplace / Driver Bids ────────────────────────────────────────────────
export type MarketplaceBidStatus = 'OPEN' | 'AWARDED' | 'REJECTED' | 'WITHDRAWN' | 'EXPIRED' | 'CLOSED';

export interface DriverBidRevision {
  id: string;
  revisionNumber: number;
  quotedAmount: number;
  gstAmount: number;
  customerTotal: number;
  pickupCommitmentAt: string;
  transitMinutes: number;
  vehicleType: VehicleType;
  inclusions: string[];
  exclusions: string[];
  note?: string | null;
  createdAt: string;
}

export interface DriverBidListItem {
  id: string;
  bookingId: string;
  bookingNumber: string;
  pickupAddress: string;
  dropoffAddress: string;
  bookingStatus: BookingStatus;
  bookingEstimatedPrice: number;
  pickupDate?: string;
  customerName: string;
  customerPhone: string;

  driverId: string | null;
  driverName: string;
  driverPhone: string;
  driverRating: number;
  driverTotalTrips: number;
  isDocVerified: boolean;
  vehicleReg: string;
  vehicleType: VehicleType;

  fleetOwnerCompany?: string | null;

  status: MarketplaceBidStatus;
  revisionCount: number;
  latestRevision: DriverBidRevision | null;
  awardDetails?: any | null;
  submittedAt: string;
  withdrawnAt?: string | null;
  rejectedAt?: string | null;
  closedAt?: string | null;
}

export interface DriverBidsStats {
  total: number;
  open: number;
  awarded: number;
  rejected: number;
  withdrawn: number;
  expired: number;
  closed: number;
}

export interface DriverBidsResponse {
  total: number;
  page: number;
  limit: number;
  totalPages: number;
  stats: DriverBidsStats;
  data: DriverBidListItem[];
}

export interface DriverBidsParams extends PaginationParams {
  search?: string;
  status?: string;
  vehicleType?: string;
  driverId?: string;
  bookingId?: string;
  from?: string;
  to?: string;
  sortBy?: 'submittedAt' | 'quotedAmount' | 'customerTotal';
  sortOrder?: 'asc' | 'desc';
}

// ── Dispatch Alerts & Telemetry Audit ─────────────────────────────────────────

export type DriverActionType =
  | 'DETAILS_VIEWED'
  | 'CONTACT_UNMASKED'
  | 'PHONE_CALL_INITIATED'
  | 'WHATSAPP_CLICKED'
  | 'BID_SUBMITTED'
  | 'INSTANT_ACCEPTED'
  | 'LOAD_DECLINED';

export type DispatchAlertSeverity =
  | 'INFO'
  | 'WARNING'
  | 'CRITICAL_TIMEOUT'
  | 'SUSPECTED_DISINTERMEDIATION';

export interface AdminDispatchAlertItem {
  id: string;
  bookingId: string;
  severity: DispatchAlertSeverity;
  reason: string;
  isResolved: boolean;
  resolvedByAdminId?: string | null;
  resolvedAt?: string | null;
  notes?: string | null;
  createdAt: string;
  booking: {
    id: string;
    bookingNumber: string;
    pickupAddress: string;
    dropAddress: string;
    totalFare: number;
    vehicleType: string;
    status: string;
    bookingChannel?: string;
    dispatchedAt?: string | null;
    dispatchTimeoutAt?: string | null;
    isOpsEscalated: boolean;
    customer?: { id: string; name: string | null; phone: string } | null;
    driver?: {
      id: string;
      user: { name: string | null; phone: string };
      vehicle?: { registrationNo: string | null } | null;
    } | null;
  };
}

export interface DriverEngagementAuditItem {
  id: string;
  bookingId: string;
  driverId: string;
  action: DriverActionType;
  driverLat?: number | null;
  driverLng?: number | null;
  metadata?: Record<string, any> | null;
  createdAt: string;
  driver: {
    id: string;
    user: { id: string; name: string | null; phone: string };
    vehicle?: { id: string; registrationNo: string; type: string } | null;
  };
  booking?: {
    id: string;
    bookingNumber: string;
    pickupAddress: string;
    dropAddress: string;
    totalFare: number;
    status: string;
    customer?: { id: string; name: string | null; phone: string } | null;
  } | null;
}

