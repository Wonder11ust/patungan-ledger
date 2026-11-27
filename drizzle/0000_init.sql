CREATE TYPE "public"."account_type" AS ENUM('aset', 'utang', 'ekuitas', 'pendapatan', 'beban');--> statement-breakpoint
CREATE TYPE "public"."bill_status" AS ENUM('OPEN', 'PARTIALLY_SETTLED', 'SETTLED', 'VOID');--> statement-breakpoint
CREATE TYPE "public"."journal_source" AS ENUM('manual', 'split_bill', 'settlement', 'import');--> statement-breakpoint
CREATE TYPE "public"."split_method" AS ENUM('rata', 'per_item', 'manual');--> statement-breakpoint
CREATE TABLE "accounts" (
	"id" bigserial PRIMARY KEY NOT NULL,
	"name" text NOT NULL,
	"type" "account_type" NOT NULL,
	"contact_id" bigint,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "accounts_name_unique" UNIQUE("name"),
	CONSTRAINT "accounts_contact_type" CHECK (contact_id IS NULL OR type IN ('aset', 'utang'))
);
--> statement-breakpoint
CREATE TABLE "bill_item_assignments" (
	"item_id" bigint NOT NULL,
	"participant_id" bigint NOT NULL,
	"ratio" integer DEFAULT 1 NOT NULL,
	CONSTRAINT "bill_item_assignments_item_id_participant_id_pk" PRIMARY KEY("item_id","participant_id"),
	CONSTRAINT "bill_item_assignments_ratio_positive" CHECK (ratio > 0)
);
--> statement-breakpoint
CREATE TABLE "bill_items" (
	"id" bigserial PRIMARY KEY NOT NULL,
	"bill_id" bigint NOT NULL,
	"name" text NOT NULL,
	"amount" bigint NOT NULL,
	CONSTRAINT "bill_items_amount_positive" CHECK (amount > 0)
);
--> statement-breakpoint
CREATE TABLE "bill_participants" (
	"id" bigserial PRIMARY KEY NOT NULL,
	"bill_id" bigint NOT NULL,
	"contact_id" bigint NOT NULL,
	"manual_amount" bigint,
	"share_amount" bigint NOT NULL,
	CONSTRAINT "bill_participants_unique" UNIQUE("bill_id","contact_id"),
	CONSTRAINT "bill_participants_share_non_negative" CHECK (share_amount >= 0),
	CONSTRAINT "bill_participants_manual_non_negative" CHECK (manual_amount IS NULL OR manual_amount >= 0)
);
--> statement-breakpoint
CREATE TABLE "bills" (
	"id" bigserial PRIMARY KEY NOT NULL,
	"description" text NOT NULL,
	"bill_date" date NOT NULL,
	"split_method" "split_method" NOT NULL,
	"paid_by_contact_id" bigint NOT NULL,
	"payment_account_id" bigint,
	"expense_account_id" bigint NOT NULL,
	"tax_amount" bigint DEFAULT 0 NOT NULL,
	"service_amount" bigint DEFAULT 0 NOT NULL,
	"total_amount" bigint NOT NULL,
	"status" "bill_status" DEFAULT 'OPEN' NOT NULL,
	"journal_entry_id" bigint NOT NULL,
	"void_journal_entry_id" bigint,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "bills_journal_entry_unique" UNIQUE("journal_entry_id"),
	CONSTRAINT "bills_void_journal_entry_unique" UNIQUE("void_journal_entry_id"),
	CONSTRAINT "bills_total_positive" CHECK (total_amount > 0),
	CONSTRAINT "bills_tax_non_negative" CHECK (tax_amount >= 0),
	CONSTRAINT "bills_service_non_negative" CHECK (service_amount >= 0),
	CONSTRAINT "bills_void_has_reversal" CHECK ((status = 'VOID') = (void_journal_entry_id IS NOT NULL))
);
--> statement-breakpoint
CREATE TABLE "contacts" (
	"id" bigserial PRIMARY KEY NOT NULL,
	"name" text NOT NULL,
	"is_self" boolean DEFAULT false NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "contacts_name_unique" UNIQUE("name")
);
--> statement-breakpoint
CREATE TABLE "idempotency_keys" (
	"endpoint" text NOT NULL,
	"key" text NOT NULL,
	"request_hash" text NOT NULL,
	"response_status" integer,
	"response_body" jsonb,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "idempotency_keys_endpoint_key_pk" PRIMARY KEY("endpoint","key")
);
--> statement-breakpoint
CREATE TABLE "journal_entries" (
	"id" bigserial PRIMARY KEY NOT NULL,
	"entry_date" date NOT NULL,
	"description" text NOT NULL,
	"source" "journal_source" NOT NULL,
	"reverses_entry_id" bigint,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "journal_entries_reversed_once" UNIQUE("reverses_entry_id"),
	CONSTRAINT "journal_entries_not_self" CHECK (reverses_entry_id <> id)
);
--> statement-breakpoint
CREATE TABLE "postings" (
	"id" bigserial PRIMARY KEY NOT NULL,
	"journal_entry_id" bigint NOT NULL,
	"account_id" bigint NOT NULL,
	"debit" bigint DEFAULT 0 NOT NULL,
	"kredit" bigint DEFAULT 0 NOT NULL,
	"memo" text,
	CONSTRAINT "postings_satu_sisi" CHECK ((debit > 0 AND kredit = 0) OR (debit = 0 AND kredit > 0))
);
--> statement-breakpoint
CREATE TABLE "settlements" (
	"id" bigserial PRIMARY KEY NOT NULL,
	"bill_id" bigint NOT NULL,
	"contact_id" bigint NOT NULL,
	"amount" bigint NOT NULL,
	"account_id" bigint NOT NULL,
	"settled_on" date NOT NULL,
	"journal_entry_id" bigint NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "settlements_journal_entry_unique" UNIQUE("journal_entry_id"),
	CONSTRAINT "settlements_amount_positive" CHECK (amount > 0)
);
--> statement-breakpoint
ALTER TABLE "accounts" ADD CONSTRAINT "accounts_contact_id_contacts_id_fk" FOREIGN KEY ("contact_id") REFERENCES "public"."contacts"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "bill_item_assignments" ADD CONSTRAINT "bill_item_assignments_item_id_bill_items_id_fk" FOREIGN KEY ("item_id") REFERENCES "public"."bill_items"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "bill_item_assignments" ADD CONSTRAINT "bill_item_assignments_participant_id_bill_participants_id_fk" FOREIGN KEY ("participant_id") REFERENCES "public"."bill_participants"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "bill_items" ADD CONSTRAINT "bill_items_bill_id_bills_id_fk" FOREIGN KEY ("bill_id") REFERENCES "public"."bills"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "bill_participants" ADD CONSTRAINT "bill_participants_bill_id_bills_id_fk" FOREIGN KEY ("bill_id") REFERENCES "public"."bills"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "bill_participants" ADD CONSTRAINT "bill_participants_contact_id_contacts_id_fk" FOREIGN KEY ("contact_id") REFERENCES "public"."contacts"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "bills" ADD CONSTRAINT "bills_paid_by_contact_id_contacts_id_fk" FOREIGN KEY ("paid_by_contact_id") REFERENCES "public"."contacts"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "bills" ADD CONSTRAINT "bills_payment_account_id_accounts_id_fk" FOREIGN KEY ("payment_account_id") REFERENCES "public"."accounts"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "bills" ADD CONSTRAINT "bills_expense_account_id_accounts_id_fk" FOREIGN KEY ("expense_account_id") REFERENCES "public"."accounts"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "bills" ADD CONSTRAINT "bills_journal_entry_id_journal_entries_id_fk" FOREIGN KEY ("journal_entry_id") REFERENCES "public"."journal_entries"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "bills" ADD CONSTRAINT "bills_void_journal_entry_id_journal_entries_id_fk" FOREIGN KEY ("void_journal_entry_id") REFERENCES "public"."journal_entries"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "journal_entries" ADD CONSTRAINT "journal_entries_reverses_fk" FOREIGN KEY ("reverses_entry_id") REFERENCES "public"."journal_entries"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "postings" ADD CONSTRAINT "postings_journal_entry_id_journal_entries_id_fk" FOREIGN KEY ("journal_entry_id") REFERENCES "public"."journal_entries"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "postings" ADD CONSTRAINT "postings_account_id_accounts_id_fk" FOREIGN KEY ("account_id") REFERENCES "public"."accounts"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "settlements" ADD CONSTRAINT "settlements_bill_id_bills_id_fk" FOREIGN KEY ("bill_id") REFERENCES "public"."bills"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "settlements" ADD CONSTRAINT "settlements_contact_id_contacts_id_fk" FOREIGN KEY ("contact_id") REFERENCES "public"."contacts"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "settlements" ADD CONSTRAINT "settlements_account_id_accounts_id_fk" FOREIGN KEY ("account_id") REFERENCES "public"."accounts"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "settlements" ADD CONSTRAINT "settlements_journal_entry_id_journal_entries_id_fk" FOREIGN KEY ("journal_entry_id") REFERENCES "public"."journal_entries"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "bill_items_bill_id_idx" ON "bill_items" USING btree ("bill_id");--> statement-breakpoint
CREATE UNIQUE INDEX "contacts_only_one_self" ON "contacts" USING btree ("is_self") WHERE is_self;--> statement-breakpoint
CREATE INDEX "postings_journal_entry_id_idx" ON "postings" USING btree ("journal_entry_id");--> statement-breakpoint
CREATE INDEX "postings_account_id_idx" ON "postings" USING btree ("account_id");--> statement-breakpoint
CREATE INDEX "settlements_bill_id_idx" ON "settlements" USING btree ("bill_id");