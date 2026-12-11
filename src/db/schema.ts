import {
  pgTable,
  text,
  timestamp,
  integer,
  boolean,
  pgEnum,
  uuid,
  index,
} from "drizzle-orm/pg-core";

export const roleEnum = pgEnum("role", [
  "SUPER_ADMIN",
  "OWNER",
  "MANAGER",
  "FRONT_DESK",
  "TRAINER",
  "MEMBER",
]);

export const membershipStatusEnum = pgEnum("membership_status", [
  "ACTIVE",
  "FROZEN",
  "EXPIRED",
  "PAST_DUE",
  "CANCELLED",
]);

export const paymentMethodEnum = pgEnum("payment_method", [
  "STRIPE",
  "CASH",
  "POS_CARD",
  "BANK_TRANSFER",
]);

export const invoiceStatusEnum = pgEnum("invoice_status", [
  "PAID",
  "OPEN",
  "VOID",
  "UNCOLLECTIBLE",
]);

export const checkInStatusEnum = pgEnum("check_in_status", [
  "GRANTED",
  "DENIED",
]);

export const bookingStatusEnum = pgEnum("booking_status", [
  "BOOKED",
  "WAITLISTED",
  "CANCELLED",
  "ATTENDED",
]);

// 1. Organizations (Root Tenant)
export const organizations = pgTable("organizations", {
  id: uuid("id").defaultRandom().primaryKey(),
  name: text("name").notNull(),
  slug: text("slug").notNull().unique(),
  saasPlan: text("saas_plan").default("STARTER").notNull(),
  saasStatus: text("saas_status").default("TRIALING").notNull(),
  stripeCustomerId: text("stripe_customer_id"),
  stripeConnectAccountId: text("stripe_connect_account_id"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

// 2. Branches (Belongs to Organization)
export const branches = pgTable(
  "branches",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    organizationId: uuid("organization_id")
      .references(() => organizations.id, { onDelete: "cascade" })
      .notNull(),
    name: text("name").notNull(),
    timezone: text("timezone").default("UTC").notNull(),
    address: text("address"),
    phone: text("phone"),
    isActive: boolean("is_active").default(true).notNull(),
    createdAt: timestamp("created_at").defaultNow().notNull(),
  },
  (table) => [index("branches_org_idx").on(table.organizationId)]
);

// 3. Users (Independent Identity)
export const users = pgTable("users", {
  id: uuid("id").defaultRandom().primaryKey(),
  name: text("name").notNull(),
  email: text("email").notNull().unique(),
  emailVerified: boolean("email_verified").default(false).notNull(),
  phone: text("phone"),
  image: text("image"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

// 4. Organization Members (Joins User <-> Organization, optional home Branch)
export const organizationMembers = pgTable(
  "organization_members",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    organizationId: uuid("organization_id")
      .references(() => organizations.id, { onDelete: "cascade" })
      .notNull(),
    branchId: uuid("branch_id").references(() => branches.id, {
      onDelete: "set null",
    }),
    userId: uuid("user_id")
      .references(() => users.id, { onDelete: "cascade" })
      .notNull(),
    role: roleEnum("role").default("MEMBER").notNull(),
    qrToken: text("qr_token").unique(),
    emergencyContact: text("emergency_contact"),
    waiverSignedAt: timestamp("waiver_signed_at"),
    createdAt: timestamp("created_at").defaultNow().notNull(),
  },
  (table) => [
    index("org_members_org_user_idx").on(table.organizationId, table.userId),
  ]
);

// 5. Plans (Belongs to Organization)
export const plans = pgTable(
  "plans",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    organizationId: uuid("organization_id")
      .references(() => organizations.id, { onDelete: "cascade" })
      .notNull(),
    name: text("name").notNull(),
    description: text("description"),
    priceCents: integer("price_cents").notNull(),
    currency: text("currency").default("usd").notNull(),
    interval: text("interval").default("month").notNull(),
    stripePriceId: text("stripe_price_id"),
    isActive: boolean("is_active").default(true).notNull(),
    createdAt: timestamp("created_at").defaultNow().notNull(),
  },
  (table) => [index("plans_org_idx").on(table.organizationId)]
);

// 6. Memberships (Joins Member <-> Plan; org/branch derived via Member)
export const memberships = pgTable(
  "memberships",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    memberId: uuid("member_id")
      .references(() => organizationMembers.id, { onDelete: "cascade" })
      .notNull(),
    planId: uuid("plan_id")
      .references(() => plans.id, { onDelete: "restrict" })
      .notNull(),
    status: membershipStatusEnum("status").default("ACTIVE").notNull(),
    stripeSubscriptionId: text("stripe_subscription_id"),
    currentPeriodStart: timestamp("current_period_start").notNull(),
    currentPeriodEnd: timestamp("current_period_end").notNull(),
    frozenAt: timestamp("frozen_at"),
    createdAt: timestamp("created_at").defaultNow().notNull(),
  },
  (table) => [index("memberships_member_status_idx").on(table.memberId, table.status)]
);

// 7. Invoices (Belongs to Member, optional Membership)
export const invoices = pgTable(
  "invoices",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    memberId: uuid("member_id")
      .references(() => organizationMembers.id, { onDelete: "cascade" })
      .notNull(),
    membershipId: uuid("membership_id").references(() => memberships.id, {
      onDelete: "set null",
    }),
    amountCents: integer("amount_cents").notNull(),
    currency: text("currency").default("usd").notNull(),
    paymentMethod: paymentMethodEnum("payment_method").notNull(),
    status: invoiceStatusEnum("status").default("PAID").notNull(),
    stripeInvoiceId: text("stripe_invoice_id"),
    recordedByUserId: uuid("recorded_by_user_id").references(() => users.id, {
      onDelete: "set null",
    }),
    paidAt: timestamp("paid_at"),
    createdAt: timestamp("created_at").defaultNow().notNull(),
  },
  (table) => [index("invoices_member_idx").on(table.memberId)]
);

// 8. Check-Ins (Joins Branch <-> Member)
export const checkIns = pgTable(
  "check_ins",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    branchId: uuid("branch_id")
      .references(() => branches.id, { onDelete: "cascade" })
      .notNull(),
    memberId: uuid("member_id")
      .references(() => organizationMembers.id, { onDelete: "cascade" })
      .notNull(),
    status: checkInStatusEnum("status").notNull(),
    denialReason: text("denial_reason"),
    checkedInAt: timestamp("checked_in_at").defaultNow().notNull(),
  },
  (table) => [
    index("check_ins_branch_time_idx").on(table.branchId, table.checkedInAt),
  ]
);

// 9. Classes (Belongs to Branch, optional Trainer)
export const classes = pgTable(
  "classes",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    branchId: uuid("branch_id")
      .references(() => branches.id, { onDelete: "cascade" })
      .notNull(),
    trainerId: uuid("trainer_id").references(() => organizationMembers.id, {
      onDelete: "set null",
    }),
    title: text("title").notNull(),
    description: text("description"),
    capacity: integer("capacity").default(20).notNull(),
    startsAt: timestamp("starts_at").notNull(),
    endsAt: timestamp("ends_at").notNull(),
    createdAt: timestamp("created_at").defaultNow().notNull(),
  },
  (table) => [index("classes_branch_time_idx").on(table.branchId, table.startsAt)]
);

// 10. Class Bookings (Joins Class <-> Member)
export const classBookings = pgTable(
  "class_bookings",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    classId: uuid("class_id")
      .references(() => classes.id, { onDelete: "cascade" })
      .notNull(),
    memberId: uuid("member_id")
      .references(() => organizationMembers.id, { onDelete: "cascade" })
      .notNull(),
    status: bookingStatusEnum("status").default("BOOKED").notNull(),
    createdAt: timestamp("created_at").defaultNow().notNull(),
  },
  (table) => [index("bookings_class_idx").on(table.classId)]
);

export * from "./auth-schema";

export const logLevelEnum = pgEnum("log_level", [
  "INFO",
  "WARN",
  "ERROR",
  "CRITICAL",
]);

// 11. System & Error Logs (Maintenance & Insights)
export const systemLogs = pgTable(
  "system_logs",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    organizationId: uuid("organization_id").references(() => organizations.id, {
      onDelete: "set null",
    }),
    level: logLevelEnum("level").default("INFO").notNull(),
    source: text("source").notNull(), // e.g. auth, kiosk, stripe, onboarding
    message: text("message").notNull(),
    metadata: text("metadata"),
    resolved: boolean("resolved").default(false).notNull(),
    createdAt: timestamp("created_at").defaultNow().notNull(),
  },
  (table) => [
    index("system_logs_level_time_idx").on(table.level, table.createdAt),
  ]
);
