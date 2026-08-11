CREATE TABLE "branches" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"level_id" uuid NOT NULL,
	"code" text NOT NULL,
	"name" text NOT NULL,
	"full_name" text NOT NULL
);
--> statement-breakpoint
CREATE TABLE "conversations" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"user_id" uuid NOT NULL,
	"title" text NOT NULL,
	"messages" jsonb DEFAULT '[]' NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "documents" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"user_id" uuid NOT NULL,
	"lesson_id" uuid,
	"title" text NOT NULL,
	"type" text NOT NULL,
	"level" text NOT NULL,
	"unit" text,
	"content" text NOT NULL,
	"structured_content" jsonb,
	"metadata" jsonb,
	"is_favorite" boolean DEFAULT false,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "domains" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"branch_id" uuid NOT NULL,
	"code" text NOT NULL,
	"name" text NOT NULL,
	"order" integer NOT NULL
);
--> statement-breakpoint
CREATE TABLE "knowledge_chunks" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"file_id" uuid,
	"source" text NOT NULL,
	"source_title" text NOT NULL,
	"level_code" text,
	"branch_code" text,
	"lesson_title" text,
	"chunk_type" text NOT NULL,
	"title" text NOT NULL,
	"content" text NOT NULL,
	"metadata" jsonb,
	"search_text" text NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "lessons" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"unit_id" uuid NOT NULL,
	"code" text NOT NULL,
	"title" text NOT NULL,
	"order" integer NOT NULL,
	"duration" text,
	"sessions_count" integer,
	"target_learnings" jsonb,
	"knowledge_resources" jsonb,
	"method_resources" jsonb,
	"value_resources" jsonb,
	"transversal_competencies" jsonb,
	"prerequisites" jsonb,
	"key_concepts" jsonb,
	"keywords" jsonb,
	"textbook_pages" text,
	"textbook_activities" jsonb,
	"textbook_documents" jsonb,
	"objectives" jsonb,
	"indicators" jsonb,
	"pedagogical_tools" jsonb,
	"evaluation_criteria" jsonb
);
--> statement-breakpoint
CREATE TABLE "levels" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"code" text NOT NULL,
	"name" text NOT NULL,
	"order" integer NOT NULL,
	CONSTRAINT "levels_code_unique" UNIQUE("code")
);
--> statement-breakpoint
CREATE TABLE "library_files" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"user_id" uuid NOT NULL,
	"title" text NOT NULL,
	"description" text,
	"category" text NOT NULL,
	"level_code" text,
	"branch_code" text,
	"domain_name" text,
	"unit_name" text,
	"lesson_title" text,
	"file_type" text NOT NULL,
	"file_name" text NOT NULL,
	"file_size" integer,
	"file_data" text NOT NULL,
	"tags" jsonb,
	"is_public" boolean DEFAULT false,
	"created_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "units" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"domain_id" uuid NOT NULL,
	"code" text NOT NULL,
	"name" text NOT NULL,
	"order" integer NOT NULL,
	"duration" text,
	"terminal_competency" text,
	"stage_competency" text
);
--> statement-breakpoint
CREATE TABLE "users" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"name" text NOT NULL,
	"email" text NOT NULL,
	"password" text NOT NULL,
	"role" text DEFAULT 'teacher' NOT NULL,
	"level" text,
	"wilaya" text,
	"institution" text,
	"created_at" timestamp DEFAULT now() NOT NULL,
	CONSTRAINT "users_email_unique" UNIQUE("email")
);
--> statement-breakpoint
ALTER TABLE "branches" ADD CONSTRAINT "branches_level_id_levels_id_fk" FOREIGN KEY ("level_id") REFERENCES "public"."levels"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "conversations" ADD CONSTRAINT "conversations_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "documents" ADD CONSTRAINT "documents_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "documents" ADD CONSTRAINT "documents_lesson_id_lessons_id_fk" FOREIGN KEY ("lesson_id") REFERENCES "public"."lessons"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "domains" ADD CONSTRAINT "domains_branch_id_branches_id_fk" FOREIGN KEY ("branch_id") REFERENCES "public"."branches"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "knowledge_chunks" ADD CONSTRAINT "knowledge_chunks_file_id_library_files_id_fk" FOREIGN KEY ("file_id") REFERENCES "public"."library_files"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "lessons" ADD CONSTRAINT "lessons_unit_id_units_id_fk" FOREIGN KEY ("unit_id") REFERENCES "public"."units"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "library_files" ADD CONSTRAINT "library_files_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "units" ADD CONSTRAINT "units_domain_id_domains_id_fk" FOREIGN KEY ("domain_id") REFERENCES "public"."domains"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "idx_branches_level_id" ON "branches" USING btree ("level_id");--> statement-breakpoint
CREATE INDEX "idx_conversations_user_id" ON "conversations" USING btree ("user_id");--> statement-breakpoint
CREATE INDEX "idx_documents_user_id" ON "documents" USING btree ("user_id");--> statement-breakpoint
CREATE INDEX "idx_documents_lesson_id" ON "documents" USING btree ("lesson_id");--> statement-breakpoint
CREATE INDEX "idx_documents_type" ON "documents" USING btree ("type");--> statement-breakpoint
CREATE INDEX "idx_domains_branch_id" ON "domains" USING btree ("branch_id");--> statement-breakpoint
CREATE INDEX "idx_knowledge_chunks_file_id" ON "knowledge_chunks" USING btree ("file_id");--> statement-breakpoint
CREATE INDEX "idx_knowledge_chunks_level_code" ON "knowledge_chunks" USING btree ("level_code");--> statement-breakpoint
CREATE INDEX "idx_knowledge_chunks_branch_code" ON "knowledge_chunks" USING btree ("branch_code");--> statement-breakpoint
CREATE INDEX "idx_knowledge_chunks_lesson_title" ON "knowledge_chunks" USING btree ("lesson_title");--> statement-breakpoint
CREATE INDEX "idx_knowledge_chunks_chunk_type" ON "knowledge_chunks" USING btree ("chunk_type");--> statement-breakpoint
CREATE INDEX "idx_lessons_unit_id" ON "lessons" USING btree ("unit_id");--> statement-breakpoint
CREATE INDEX "idx_library_files_user_id" ON "library_files" USING btree ("user_id");--> statement-breakpoint
CREATE INDEX "idx_library_files_category" ON "library_files" USING btree ("category");--> statement-breakpoint
CREATE INDEX "idx_library_files_level_code" ON "library_files" USING btree ("level_code");--> statement-breakpoint
CREATE INDEX "idx_units_domain_id" ON "units" USING btree ("domain_id");