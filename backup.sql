--
-- PostgreSQL database dump
--

\restrict IxyZEwyJJBXHQY7JmCUWuDtXkPImOZTPRIhd60NPC6dYW95mBHp2ZnkzHgVsJrJ

-- Dumped from database version 18.7 (Debian 18.7-1.pgdg13+5)
-- Dumped by pg_dump version 18.7 (Debian 18.7-1.pgdg13+5)

SET statement_timeout = 0;
SET lock_timeout = 0;
SET idle_in_transaction_session_timeout = 0;
SET transaction_timeout = 0;
SET client_encoding = 'UTF8';
SET standard_conforming_strings = on;
SELECT pg_catalog.set_config('search_path', '', false);
SET check_function_bodies = false;
SET xmloption = content;
SET client_min_messages = warning;
SET row_security = off;

ALTER TABLE IF EXISTS ONLY public.tickets DROP CONSTRAINT IF EXISTS "tickets_zuUt3srZKjYM_fkey";
ALTER TABLE IF EXISTS ONLY public.tickets DROP CONSTRAINT IF EXISTS "tickets_xM6KSApB8pGg_fkey";
ALTER TABLE IF EXISTS ONLY public.tickets DROP CONSTRAINT IF EXISTS tickets_requester_user_id_auth_users_auth_user_id_fkey;
ALTER TABLE IF EXISTS ONLY public.tickets DROP CONSTRAINT IF EXISTS tickets_assigned_team_id_org_teams_org_team_id_fkey;
ALTER TABLE IF EXISTS ONLY public.tickets DROP CONSTRAINT IF EXISTS tickets_assigned_sub_team_id_org_sub_teams_org_sub_team_id_fkey;
ALTER TABLE IF EXISTS ONLY public.tickets DROP CONSTRAINT IF EXISTS tickets_approved_by_user_id_auth_users_auth_user_id_fkey;
ALTER TABLE IF EXISTS ONLY public.ticket_chats DROP CONSTRAINT IF EXISTS ticket_chats_ticket_id_tickets_ticket_id_fkey;
ALTER TABLE IF EXISTS ONLY public.ticket_chats DROP CONSTRAINT IF EXISTS ticket_chats_sender_user_id_auth_users_auth_user_id_fkey;
ALTER TABLE IF EXISTS ONLY public.ticket_chats DROP CONSTRAINT IF EXISTS "ticket_chats_hlxF7VTT4q0H_fkey";
ALTER TABLE IF EXISTS ONLY public.ticket_chat_attachments DROP CONSTRAINT IF EXISTS ticket_chat_attachments_ticket_id_tickets_ticket_id_fkey;
ALTER TABLE IF EXISTS ONLY public.ticket_chat_attachments DROP CONSTRAINT IF EXISTS "ticket_chat_attachments_kOvTmfWB8DHP_fkey";
ALTER TABLE IF EXISTS ONLY public.ticket_chat_attachments DROP CONSTRAINT IF EXISTS "ticket_chat_attachments_dSADcXEvy2Y2_fkey";
ALTER TABLE IF EXISTS ONLY public.ticket_assignments DROP CONSTRAINT IF EXISTS ticket_assignments_ticket_id_tickets_ticket_id_fkey;
ALTER TABLE IF EXISTS ONLY public.ticket_assignments DROP CONSTRAINT IF EXISTS "ticket_assignments_lECbDc4n0w6B_fkey";
ALTER TABLE IF EXISTS ONLY public.ticket_assignments DROP CONSTRAINT IF EXISTS "ticket_assignments_SfxQr76d5ifR_fkey";
ALTER TABLE IF EXISTS ONLY public.ticket_activities DROP CONSTRAINT IF EXISTS ticket_activities_ticket_id_tickets_ticket_id_fkey;
ALTER TABLE IF EXISTS ONLY public.ticket_activities DROP CONSTRAINT IF EXISTS ticket_activities_actor_user_id_auth_users_auth_user_id_fkey;
ALTER TABLE IF EXISTS ONLY public.org_teams DROP CONSTRAINT IF EXISTS "org_teams_aaAgQsFcISyz_fkey";
ALTER TABLE IF EXISTS ONLY public.org_team_members DROP CONSTRAINT IF EXISTS org_team_members_org_team_id_org_teams_org_team_id_fkey;
ALTER TABLE IF EXISTS ONLY public.org_team_members DROP CONSTRAINT IF EXISTS org_team_members_auth_user_id_auth_users_auth_user_id_fkey;
ALTER TABLE IF EXISTS ONLY public.org_team_members DROP CONSTRAINT IF EXISTS "org_team_members_NAWZK6MUdax1_fkey";
ALTER TABLE IF EXISTS ONLY public.org_team_leaders DROP CONSTRAINT IF EXISTS org_team_leaders_org_team_id_org_teams_org_team_id_fkey;
ALTER TABLE IF EXISTS ONLY public.org_team_leaders DROP CONSTRAINT IF EXISTS org_team_leaders_auth_user_id_auth_users_auth_user_id_fkey;
ALTER TABLE IF EXISTS ONLY public.org_sub_teams DROP CONSTRAINT IF EXISTS org_sub_teams_org_team_id_org_teams_org_team_id_fkey;
ALTER TABLE IF EXISTS ONLY public.org_sub_departments DROP CONSTRAINT IF EXISTS "org_sub_departments_i3hBfLJbIQVP_fkey";
ALTER TABLE IF EXISTS ONLY public.org_sub_departments DROP CONSTRAINT IF EXISTS org_sub_departments_auth_user_id_auth_users_auth_user_id_fkey;
ALTER TABLE IF EXISTS ONLY public.org_departements DROP CONSTRAINT IF EXISTS org_departements_auth_user_id_auth_users_auth_user_id_fkey;
ALTER TABLE IF EXISTS ONLY public.org_departements DROP CONSTRAINT IF EXISTS "org_departements_RRM1CzvzrQmp_fkey";
ALTER TABLE IF EXISTS ONLY public.notifications DROP CONSTRAINT IF EXISTS notifications_user_id_auth_users_auth_user_id_fkey;
ALTER TABLE IF EXISTS ONLY public.notifications DROP CONSTRAINT IF EXISTS notifications_ticket_id_tickets_ticket_id_fkey;
ALTER TABLE IF EXISTS ONLY public.catalog_help_topics DROP CONSTRAINT IF EXISTS catalog_help_topics_org_team_id_org_teams_org_team_id_fkey;
ALTER TABLE IF EXISTS ONLY public.catalog_help_topics DROP CONSTRAINT IF EXISTS "catalog_help_topics_XZAy83POOs5K_fkey";
ALTER TABLE IF EXISTS ONLY public.catalog_help_topics DROP CONSTRAINT IF EXISTS "catalog_help_topics_4PZHhKFuFDjJ_fkey";
ALTER TABLE IF EXISTS ONLY public.catalog_application_services DROP CONSTRAINT IF EXISTS "catalog_application_services_PqLuwJxOgjMD_fkey";
ALTER TABLE IF EXISTS ONLY public.auth_sessions DROP CONSTRAINT IF EXISTS auth_sessions_auth_user_id_auth_users_auth_user_id_fkey;
ALTER TABLE IF EXISTS ONLY public.auth_accounts DROP CONSTRAINT IF EXISTS auth_accounts_auth_user_id_auth_users_auth_user_id_fkey;
DROP INDEX IF EXISTS public."tickets_status_createdAt_idx";
DROP INDEX IF EXISTS public."tickets_requesterUserId_idx";
DROP INDEX IF EXISTS public."tickets_assignedTeam_status_idx";
DROP INDEX IF EXISTS public."ticketChats_ticket_createdAt_idx";
DROP INDEX IF EXISTS public."ticketChatAttachments_ticketId_idx";
DROP INDEX IF EXISTS public."ticketChatAttachments_chatId_idx";
DROP INDEX IF EXISTS public."ticketAssignments_ticket_member_uidx";
DROP INDEX IF EXISTS public."ticketAssignments_member_idx";
DROP INDEX IF EXISTS public."ticketActivities_ticket_createdAt_idx";
DROP INDEX IF EXISTS public."orgTeamMembers_team_idx";
DROP INDEX IF EXISTS public."orgTeamMembers_authUserId_idx";
DROP INDEX IF EXISTS public."orgTeamLeaders_user_team_uidx";
DROP INDEX IF EXISTS public."notifications_user_read_createdAt_idx";
DROP INDEX IF EXISTS public."authVerificationsTable_identifier_idx";
DROP INDEX IF EXISTS public."authSessionsTable_authUserId_idx";
DROP INDEX IF EXISTS public."authAccountsTable_issuer_providerAccountId_uidx";
DROP INDEX IF EXISTS public."authAccountsTable_authUserId_idx";
ALTER TABLE IF EXISTS ONLY public.tickets DROP CONSTRAINT IF EXISTS tickets_ticket_number_key;
ALTER TABLE IF EXISTS ONLY public.tickets DROP CONSTRAINT IF EXISTS tickets_seq_number_key;
ALTER TABLE IF EXISTS ONLY public.tickets DROP CONSTRAINT IF EXISTS tickets_pkey;
ALTER TABLE IF EXISTS ONLY public.ticket_chats DROP CONSTRAINT IF EXISTS ticket_chats_pkey;
ALTER TABLE IF EXISTS ONLY public.ticket_chat_attachments DROP CONSTRAINT IF EXISTS ticket_chat_attachments_pkey;
ALTER TABLE IF EXISTS ONLY public.ticket_assignments DROP CONSTRAINT IF EXISTS ticket_assignments_pkey;
ALTER TABLE IF EXISTS ONLY public.ticket_activities DROP CONSTRAINT IF EXISTS ticket_activities_pkey;
ALTER TABLE IF EXISTS ONLY public.org_teams DROP CONSTRAINT IF EXISTS org_teams_pkey;
ALTER TABLE IF EXISTS ONLY public.org_team_members DROP CONSTRAINT IF EXISTS org_team_members_pkey;
ALTER TABLE IF EXISTS ONLY public.org_team_leaders DROP CONSTRAINT IF EXISTS org_team_leaders_pkey;
ALTER TABLE IF EXISTS ONLY public.org_sub_teams DROP CONSTRAINT IF EXISTS org_sub_teams_pkey;
ALTER TABLE IF EXISTS ONLY public.org_sub_departments DROP CONSTRAINT IF EXISTS org_sub_departments_pkey;
ALTER TABLE IF EXISTS ONLY public.org_organizations DROP CONSTRAINT IF EXISTS org_organizations_pkey;
ALTER TABLE IF EXISTS ONLY public.org_departements DROP CONSTRAINT IF EXISTS org_departements_pkey;
ALTER TABLE IF EXISTS ONLY public.notifications DROP CONSTRAINT IF EXISTS notifications_pkey;
ALTER TABLE IF EXISTS ONLY public.catalog_help_topics DROP CONSTRAINT IF EXISTS catalog_help_topics_pkey;
ALTER TABLE IF EXISTS ONLY public.catalog_application_services DROP CONSTRAINT IF EXISTS catalog_application_services_pkey;
ALTER TABLE IF EXISTS ONLY public.auth_verifications DROP CONSTRAINT IF EXISTS auth_verifications_pkey;
ALTER TABLE IF EXISTS ONLY public.auth_users DROP CONSTRAINT IF EXISTS auth_users_pkey;
ALTER TABLE IF EXISTS ONLY public.auth_users DROP CONSTRAINT IF EXISTS auth_users_email_key;
ALTER TABLE IF EXISTS ONLY public.auth_sessions DROP CONSTRAINT IF EXISTS auth_sessions_token_key;
ALTER TABLE IF EXISTS ONLY public.auth_sessions DROP CONSTRAINT IF EXISTS auth_sessions_pkey;
ALTER TABLE IF EXISTS ONLY public.auth_accounts DROP CONSTRAINT IF EXISTS auth_accounts_pkey;
DROP TABLE IF EXISTS public.tickets;
DROP SEQUENCE IF EXISTS public.ticket_number_seq;
DROP TABLE IF EXISTS public.ticket_chats;
DROP TABLE IF EXISTS public.ticket_chat_attachments;
DROP TABLE IF EXISTS public.ticket_assignments;
DROP TABLE IF EXISTS public.ticket_activities;
DROP TABLE IF EXISTS public.org_teams;
DROP TABLE IF EXISTS public.org_team_members;
DROP TABLE IF EXISTS public.org_team_leaders;
DROP TABLE IF EXISTS public.org_sub_teams;
DROP TABLE IF EXISTS public.org_sub_departments;
DROP TABLE IF EXISTS public.org_organizations;
DROP TABLE IF EXISTS public.org_departements;
DROP TABLE IF EXISTS public.notifications;
DROP TABLE IF EXISTS public.catalog_help_topics;
DROP TABLE IF EXISTS public.catalog_application_services;
DROP TABLE IF EXISTS public.auth_verifications;
DROP TABLE IF EXISTS public.auth_users;
DROP TABLE IF EXISTS public.auth_sessions;
DROP TABLE IF EXISTS public.auth_accounts;
DROP TYPE IF EXISTS public.ticket_status;
DROP TYPE IF EXISTS public.ticket_priority;
DROP TYPE IF EXISTS public.org_role_member;
--
-- Name: org_role_member; Type: TYPE; Schema: public; Owner: -
--

CREATE TYPE public.org_role_member AS ENUM (
    'requester',
    'executioner'
);


--
-- Name: ticket_priority; Type: TYPE; Schema: public; Owner: -
--

CREATE TYPE public.ticket_priority AS ENUM (
    'low',
    'medium',
    'high'
);


--
-- Name: ticket_status; Type: TYPE; Schema: public; Owner: -
--

CREATE TYPE public.ticket_status AS ENUM (
    'pending_approval',
    'open',
    'in_progress',
    'resolved',
    'closed',
    'rejected'
);


SET default_tablespace = '';

SET default_table_access_method = heap;

--
-- Name: auth_accounts; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.auth_accounts (
    auth_account_id uuid DEFAULT uuidv7() NOT NULL,
    auth_user_id uuid NOT NULL,
    issuer text,
    provider_account_id text,
    provider_id text NOT NULL,
    access_token text,
    refresh_token text,
    access_token_expires_at timestamp(6) with time zone,
    refresh_token_expires_at timestamp(6) with time zone,
    scope text,
    id_token text,
    password text,
    created_at timestamp(6) with time zone DEFAULT now() NOT NULL,
    updated_at timestamp(6) with time zone DEFAULT now() NOT NULL
);


--
-- Name: auth_sessions; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.auth_sessions (
    auth_session_id uuid DEFAULT uuidv7() NOT NULL,
    auth_user_id uuid NOT NULL,
    token character varying NOT NULL,
    expires_at timestamp(6) with time zone NOT NULL,
    ip_address text,
    user_agent text,
    impersonated_by text,
    created_at timestamp(6) with time zone DEFAULT now() NOT NULL,
    updated_at timestamp(6) with time zone DEFAULT now() NOT NULL
);


--
-- Name: auth_users; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.auth_users (
    auth_user_id uuid DEFAULT uuidv7() NOT NULL,
    name text NOT NULL,
    email character varying NOT NULL,
    email_verified boolean DEFAULT false NOT NULL,
    image text,
    created_at timestamp(6) with time zone DEFAULT now() NOT NULL,
    updated_at timestamp(6) with time zone DEFAULT now() NOT NULL,
    role text,
    banned boolean DEFAULT false NOT NULL,
    ban_reason text,
    ban_expires timestamp(6) with time zone
);


--
-- Name: auth_verifications; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.auth_verifications (
    auth_verification_id uuid DEFAULT uuidv7() NOT NULL,
    identifier text NOT NULL,
    value text NOT NULL,
    expires_at timestamp(6) with time zone NOT NULL,
    created_at timestamp(6) with time zone DEFAULT now() NOT NULL,
    updated_at timestamp(6) with time zone DEFAULT now() NOT NULL
);


--
-- Name: catalog_application_services; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.catalog_application_services (
    catalog_application_service_id uuid DEFAULT uuidv7() CONSTRAINT catalog_application_service_catalog_application_servic_not_null NOT NULL,
    org_sub_department_id uuid NOT NULL,
    name text NOT NULL,
    description text,
    created_at timestamp(6) with time zone DEFAULT now() NOT NULL,
    updated_at timestamp(6) with time zone DEFAULT now() NOT NULL
);


--
-- Name: catalog_help_topics; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.catalog_help_topics (
    catalog_help_topic_id uuid DEFAULT uuidv7() NOT NULL,
    catalog_application_service_id uuid NOT NULL,
    title text NOT NULL,
    description text,
    org_team_id uuid NOT NULL,
    org_sub_team_id uuid,
    requires_approval boolean DEFAULT false NOT NULL,
    created_at timestamp(6) with time zone DEFAULT now() NOT NULL,
    updated_at timestamp(6) with time zone DEFAULT now() NOT NULL
);


--
-- Name: notifications; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.notifications (
    notification_id uuid DEFAULT uuidv7() NOT NULL,
    user_id uuid NOT NULL,
    ticket_id uuid,
    type text NOT NULL,
    title text NOT NULL,
    message text NOT NULL,
    link_url text NOT NULL,
    is_read boolean DEFAULT false NOT NULL,
    created_at timestamp(6) with time zone DEFAULT now() NOT NULL
);


--
-- Name: org_departements; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.org_departements (
    org_departement_id uuid DEFAULT uuidv7() NOT NULL,
    org_organization_id uuid NOT NULL,
    name text NOT NULL,
    auth_user_id uuid NOT NULL,
    created_at timestamp(6) with time zone DEFAULT now() NOT NULL,
    updated_at timestamp(6) with time zone DEFAULT now() NOT NULL
);


--
-- Name: org_organizations; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.org_organizations (
    org_organization_id uuid DEFAULT uuidv7() NOT NULL,
    name text NOT NULL,
    created_at timestamp(6) with time zone DEFAULT now() NOT NULL,
    updated_at timestamp(6) with time zone DEFAULT now() NOT NULL
);


--
-- Name: org_sub_departments; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.org_sub_departments (
    org_sub_department_id uuid DEFAULT uuidv7() NOT NULL,
    name text NOT NULL,
    org_departement_id uuid NOT NULL,
    auth_user_id uuid NOT NULL,
    created_at timestamp(6) with time zone DEFAULT now() NOT NULL,
    updated_at timestamp(6) with time zone DEFAULT now() NOT NULL
);


--
-- Name: org_sub_teams; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.org_sub_teams (
    org_sub_team_id uuid DEFAULT uuidv7() NOT NULL,
    org_team_id uuid NOT NULL,
    name text NOT NULL,
    created_at timestamp(6) with time zone DEFAULT now() NOT NULL,
    updated_at timestamp(6) with time zone DEFAULT now() NOT NULL
);


--
-- Name: org_team_leaders; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.org_team_leaders (
    org_team_leader_id uuid DEFAULT uuidv7() NOT NULL,
    auth_user_id uuid NOT NULL,
    org_team_id uuid NOT NULL,
    created_at timestamp(6) with time zone DEFAULT now() NOT NULL,
    updated_at timestamp(6) with time zone DEFAULT now() NOT NULL
);


--
-- Name: org_team_members; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.org_team_members (
    org_team_member_id uuid DEFAULT uuidv7() NOT NULL,
    auth_user_id uuid NOT NULL,
    org_team_id uuid NOT NULL,
    org_sub_team_id uuid,
    role_member public.org_role_member NOT NULL,
    created_at timestamp(6) with time zone DEFAULT now() NOT NULL,
    updated_at timestamp(6) with time zone DEFAULT now() NOT NULL
);


--
-- Name: org_teams; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.org_teams (
    org_team_id uuid DEFAULT uuidv7() NOT NULL,
    org_sub_department_id uuid NOT NULL,
    name text NOT NULL,
    created_at timestamp(6) with time zone DEFAULT now() NOT NULL,
    updated_at timestamp(6) with time zone DEFAULT now() NOT NULL
);


--
-- Name: ticket_activities; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.ticket_activities (
    ticket_activity_id uuid DEFAULT uuidv7() NOT NULL,
    ticket_id uuid NOT NULL,
    actor_user_id uuid NOT NULL,
    action text NOT NULL,
    detail jsonb NOT NULL,
    created_at timestamp(6) with time zone DEFAULT now() NOT NULL
);


--
-- Name: ticket_assignments; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.ticket_assignments (
    ticket_assignment_id uuid DEFAULT uuidv7() NOT NULL,
    ticket_id uuid NOT NULL,
    assignee_member_id uuid NOT NULL,
    assigned_by_user_id uuid,
    created_at timestamp(6) with time zone DEFAULT now() NOT NULL,
    updated_at timestamp(6) with time zone DEFAULT now() NOT NULL
);


--
-- Name: ticket_chat_attachments; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.ticket_chat_attachments (
    ticket_chat_attachment_id uuid DEFAULT uuidv7() NOT NULL,
    ticket_id uuid NOT NULL,
    ticket_chat_id uuid,
    title text NOT NULL,
    url_file text NOT NULL,
    mime_type text NOT NULL,
    file_size integer NOT NULL,
    uploaded_by_user_id uuid NOT NULL,
    created_at timestamp(6) with time zone DEFAULT now() NOT NULL,
    updated_at timestamp(6) with time zone DEFAULT now() NOT NULL
);


--
-- Name: ticket_chats; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.ticket_chats (
    ticket_chat_id uuid DEFAULT uuidv7() NOT NULL,
    ticket_id uuid NOT NULL,
    sender_user_id uuid NOT NULL,
    org_team_member_id uuid,
    body_chat jsonb NOT NULL,
    is_internal boolean DEFAULT false NOT NULL,
    created_at timestamp(6) with time zone DEFAULT now() NOT NULL,
    updated_at timestamp(6) with time zone DEFAULT now() NOT NULL
);


--
-- Name: ticket_number_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.ticket_number_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: tickets; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.tickets (
    ticket_id uuid DEFAULT uuidv7() NOT NULL,
    seq_number integer NOT NULL,
    ticket_number text NOT NULL,
    org_team_member_id uuid,
    requester_user_id uuid NOT NULL,
    catalog_help_topic_id uuid NOT NULL,
    assigned_team_id uuid NOT NULL,
    assigned_sub_team_id uuid,
    status public.ticket_status DEFAULT 'open'::public.ticket_status NOT NULL,
    priority public.ticket_priority DEFAULT 'medium'::public.ticket_priority NOT NULL,
    title text NOT NULL,
    description jsonb NOT NULL,
    approved_by_user_id uuid,
    approved_at timestamp(6) with time zone,
    rejection_reason text,
    resolved_at timestamp(6) with time zone,
    closed_at timestamp(6) with time zone,
    created_at timestamp(6) with time zone DEFAULT now() NOT NULL,
    updated_at timestamp(6) with time zone DEFAULT now() NOT NULL
);


--
-- Data for Name: auth_accounts; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.auth_accounts (auth_account_id, auth_user_id, issuer, provider_account_id, provider_id, access_token, refresh_token, access_token_expires_at, refresh_token_expires_at, scope, id_token, password, created_at, updated_at) FROM stdin;
01a28583-4e07-70dd-91a3-ad6045f80e90	01a08d95-1300-7000-8000-000000000001	\N	01a08d95-1300-7000-8000-000000000001	credential	\N	\N	\N	\N	\N	\N	991eb2844f3ba3e93cbaa6d26520fe06:0fac49e09b05d7f3b567dc5f19b3c93116979ac66fd1db831a288409964cb37b8ea85f4dc95d73c1e892627efc5fff631417e8de8d4910b236b5bc3138c03d14	2026-12-17 19:38:24.647+00	2026-12-17 19:38:24.647+00
01a28583-4e08-7b6b-85cf-bee974fc371b	01a08d95-136a-73a1-9085-786c189873ab	\N	01a08d95-136a-73a1-9085-786c189873ab	credential	\N	\N	\N	\N	\N	\N	991eb2844f3ba3e93cbaa6d26520fe06:0fac49e09b05d7f3b567dc5f19b3c93116979ac66fd1db831a288409964cb37b8ea85f4dc95d73c1e892627efc5fff631417e8de8d4910b236b5bc3138c03d14	2026-12-17 19:38:24.648691+00	2026-12-17 19:38:24.648691+00
01a28583-4e09-76b4-9706-72c501b19c1e	01a08d95-13b0-762c-a824-584906ef8548	\N	01a08d95-13b0-762c-a824-584906ef8548	credential	\N	\N	\N	\N	\N	\N	991eb2844f3ba3e93cbaa6d26520fe06:0fac49e09b05d7f3b567dc5f19b3c93116979ac66fd1db831a288409964cb37b8ea85f4dc95d73c1e892627efc5fff631417e8de8d4910b236b5bc3138c03d14	2026-12-17 19:38:24.649398+00	2026-12-17 19:38:24.649398+00
01a28583-4e0a-71c2-8b3d-d964d7a671cf	01a08d95-13e6-79d9-8e07-194fa0f4d19a	\N	01a08d95-13e6-79d9-8e07-194fa0f4d19a	credential	\N	\N	\N	\N	\N	\N	991eb2844f3ba3e93cbaa6d26520fe06:0fac49e09b05d7f3b567dc5f19b3c93116979ac66fd1db831a288409964cb37b8ea85f4dc95d73c1e892627efc5fff631417e8de8d4910b236b5bc3138c03d14	2026-12-17 19:38:24.650072+00	2026-12-17 19:38:24.650072+00
01a28583-4e0a-7c65-b5c5-d24354771cc6	01a08d95-141c-7bff-86b6-22ef2d14972a	\N	01a08d95-141c-7bff-86b6-22ef2d14972a	credential	\N	\N	\N	\N	\N	\N	991eb2844f3ba3e93cbaa6d26520fe06:0fac49e09b05d7f3b567dc5f19b3c93116979ac66fd1db831a288409964cb37b8ea85f4dc95d73c1e892627efc5fff631417e8de8d4910b236b5bc3138c03d14	2026-12-17 19:38:24.650755+00	2026-12-17 19:38:24.650755+00
01a28583-4e0b-7406-984d-85be3f8abcc1	01a08d95-1452-7b0e-827c-62500229a3f1	\N	01a08d95-1452-7b0e-827c-62500229a3f1	credential	\N	\N	\N	\N	\N	\N	991eb2844f3ba3e93cbaa6d26520fe06:0fac49e09b05d7f3b567dc5f19b3c93116979ac66fd1db831a288409964cb37b8ea85f4dc95d73c1e892627efc5fff631417e8de8d4910b236b5bc3138c03d14	2026-12-17 19:38:24.651233+00	2026-12-17 19:38:24.651233+00
01a28583-4e0b-7aef-987d-b491e5eced49	01a08d95-1488-75bc-938e-9d343f1816fe	\N	01a08d95-1488-75bc-938e-9d343f1816fe	credential	\N	\N	\N	\N	\N	\N	991eb2844f3ba3e93cbaa6d26520fe06:0fac49e09b05d7f3b567dc5f19b3c93116979ac66fd1db831a288409964cb37b8ea85f4dc95d73c1e892627efc5fff631417e8de8d4910b236b5bc3138c03d14	2026-12-17 19:38:24.651677+00	2026-12-17 19:38:24.651677+00
01a28583-4e0c-71a6-b560-051c3f39db33	01a08d95-14bd-7363-add4-0d5bb590a383	\N	01a08d95-14bd-7363-add4-0d5bb590a383	credential	\N	\N	\N	\N	\N	\N	991eb2844f3ba3e93cbaa6d26520fe06:0fac49e09b05d7f3b567dc5f19b3c93116979ac66fd1db831a288409964cb37b8ea85f4dc95d73c1e892627efc5fff631417e8de8d4910b236b5bc3138c03d14	2026-12-17 19:38:24.652097+00	2026-12-17 19:38:24.652097+00
01a28583-4e0c-7788-b872-370cb522a4e5	01a08d95-14f2-7cfb-93e0-4943ee3849a9	\N	01a08d95-14f2-7cfb-93e0-4943ee3849a9	credential	\N	\N	\N	\N	\N	\N	991eb2844f3ba3e93cbaa6d26520fe06:0fac49e09b05d7f3b567dc5f19b3c93116979ac66fd1db831a288409964cb37b8ea85f4dc95d73c1e892627efc5fff631417e8de8d4910b236b5bc3138c03d14	2026-12-17 19:38:24.652464+00	2026-12-17 19:38:24.652464+00
01a28583-4e0c-7d97-98ac-8d80443077fe	01a08d95-1528-7bdb-8d2f-0058cf681424	\N	01a08d95-1528-7bdb-8d2f-0058cf681424	credential	\N	\N	\N	\N	\N	\N	991eb2844f3ba3e93cbaa6d26520fe06:0fac49e09b05d7f3b567dc5f19b3c93116979ac66fd1db831a288409964cb37b8ea85f4dc95d73c1e892627efc5fff631417e8de8d4910b236b5bc3138c03d14	2026-12-17 19:38:24.652837+00	2026-12-17 19:38:24.652837+00
01a28583-4e0d-7318-8ab4-248188649129	01a08d95-155d-7b06-a8cc-55c89c5cca0c	\N	01a08d95-155d-7b06-a8cc-55c89c5cca0c	credential	\N	\N	\N	\N	\N	\N	991eb2844f3ba3e93cbaa6d26520fe06:0fac49e09b05d7f3b567dc5f19b3c93116979ac66fd1db831a288409964cb37b8ea85f4dc95d73c1e892627efc5fff631417e8de8d4910b236b5bc3138c03d14	2026-12-17 19:38:24.653187+00	2026-12-17 19:38:24.653187+00
01a28583-4e0d-7869-8a6c-c1e88768d0d5	01a08d95-15a0-75ab-9cb8-fcc9be1d721f	\N	01a08d95-15a0-75ab-9cb8-fcc9be1d721f	credential	\N	\N	\N	\N	\N	\N	991eb2844f3ba3e93cbaa6d26520fe06:0fac49e09b05d7f3b567dc5f19b3c93116979ac66fd1db831a288409964cb37b8ea85f4dc95d73c1e892627efc5fff631417e8de8d4910b236b5bc3138c03d14	2026-12-17 19:38:24.653519+00	2026-12-17 19:38:24.653519+00
01a28583-4e0d-7e19-9862-b9d306253002	01a08d95-15d7-7c2c-a013-116b7d67a0a3	\N	01a08d95-15d7-7c2c-a013-116b7d67a0a3	credential	\N	\N	\N	\N	\N	\N	991eb2844f3ba3e93cbaa6d26520fe06:0fac49e09b05d7f3b567dc5f19b3c93116979ac66fd1db831a288409964cb37b8ea85f4dc95d73c1e892627efc5fff631417e8de8d4910b236b5bc3138c03d14	2026-12-17 19:38:24.65387+00	2026-12-17 19:38:24.65387+00
01a28583-4e0e-73b3-a879-cc64102af429	01a08d95-160c-73f0-afa3-41432b23a126	\N	01a08d95-160c-73f0-afa3-41432b23a126	credential	\N	\N	\N	\N	\N	\N	991eb2844f3ba3e93cbaa6d26520fe06:0fac49e09b05d7f3b567dc5f19b3c93116979ac66fd1db831a288409964cb37b8ea85f4dc95d73c1e892627efc5fff631417e8de8d4910b236b5bc3138c03d14	2026-12-17 19:38:24.654224+00	2026-12-17 19:38:24.654224+00
01a28583-4e0e-7a09-ad41-e54300283f33	01a08d95-1641-7407-a5de-eeeac8ab6d42	\N	01a08d95-1641-7407-a5de-eeeac8ab6d42	credential	\N	\N	\N	\N	\N	\N	991eb2844f3ba3e93cbaa6d26520fe06:0fac49e09b05d7f3b567dc5f19b3c93116979ac66fd1db831a288409964cb37b8ea85f4dc95d73c1e892627efc5fff631417e8de8d4910b236b5bc3138c03d14	2026-12-17 19:38:24.654621+00	2026-12-17 19:38:24.654621+00
01a28583-4e0f-7131-a93a-7fe5021d4e86	01a08d95-1675-78a1-900e-278ef0d89815	\N	01a08d95-1675-78a1-900e-278ef0d89815	credential	\N	\N	\N	\N	\N	\N	991eb2844f3ba3e93cbaa6d26520fe06:0fac49e09b05d7f3b567dc5f19b3c93116979ac66fd1db831a288409964cb37b8ea85f4dc95d73c1e892627efc5fff631417e8de8d4910b236b5bc3138c03d14	2026-12-17 19:38:24.655067+00	2026-12-17 19:38:24.655067+00
01a28583-4e0f-7852-92a2-e61efe715c4c	01a08d95-16b3-7d4c-9fa3-0f7ae1a8bb2e	\N	01a08d95-16b3-7d4c-9fa3-0f7ae1a8bb2e	credential	\N	\N	\N	\N	\N	\N	991eb2844f3ba3e93cbaa6d26520fe06:0fac49e09b05d7f3b567dc5f19b3c93116979ac66fd1db831a288409964cb37b8ea85f4dc95d73c1e892627efc5fff631417e8de8d4910b236b5bc3138c03d14	2026-12-17 19:38:24.655514+00	2026-12-17 19:38:24.655514+00
01a28583-4e10-7281-87ce-5f1542876bf5	01a08d95-16e8-7493-a027-462e149249b7	\N	01a08d95-16e8-7493-a027-462e149249b7	credential	\N	\N	\N	\N	\N	\N	991eb2844f3ba3e93cbaa6d26520fe06:0fac49e09b05d7f3b567dc5f19b3c93116979ac66fd1db831a288409964cb37b8ea85f4dc95d73c1e892627efc5fff631417e8de8d4910b236b5bc3138c03d14	2026-12-17 19:38:24.65615+00	2026-12-17 19:38:24.65615+00
01a28583-4e10-78c3-86dd-09b8fb13361a	01a08d95-171c-7e16-8175-6adc43499338	\N	01a08d95-171c-7e16-8175-6adc43499338	credential	\N	\N	\N	\N	\N	\N	991eb2844f3ba3e93cbaa6d26520fe06:0fac49e09b05d7f3b567dc5f19b3c93116979ac66fd1db831a288409964cb37b8ea85f4dc95d73c1e892627efc5fff631417e8de8d4910b236b5bc3138c03d14	2026-12-17 19:38:24.656541+00	2026-12-17 19:38:24.656541+00
01a28583-4e10-7e69-8cc8-a0804b75d0ee	01a08d95-175a-7e9b-869e-c900a83d9af8	\N	01a08d95-175a-7e9b-869e-c900a83d9af8	credential	\N	\N	\N	\N	\N	\N	991eb2844f3ba3e93cbaa6d26520fe06:0fac49e09b05d7f3b567dc5f19b3c93116979ac66fd1db831a288409964cb37b8ea85f4dc95d73c1e892627efc5fff631417e8de8d4910b236b5bc3138c03d14	2026-12-17 19:38:24.656894+00	2026-12-17 19:38:24.656894+00
01a28583-4e11-746a-9da2-ee1a7b059484	01a08d95-178f-7159-981e-6c8d65438174	\N	01a08d95-178f-7159-981e-6c8d65438174	credential	\N	\N	\N	\N	\N	\N	991eb2844f3ba3e93cbaa6d26520fe06:0fac49e09b05d7f3b567dc5f19b3c93116979ac66fd1db831a288409964cb37b8ea85f4dc95d73c1e892627efc5fff631417e8de8d4910b236b5bc3138c03d14	2026-12-17 19:38:24.65727+00	2026-12-17 19:38:24.65727+00
01a28583-4e11-79b6-8356-9755af6251aa	01a08d95-17c3-74fa-8836-1c1c0d91515e	\N	01a08d95-17c3-74fa-8836-1c1c0d91515e	credential	\N	\N	\N	\N	\N	\N	991eb2844f3ba3e93cbaa6d26520fe06:0fac49e09b05d7f3b567dc5f19b3c93116979ac66fd1db831a288409964cb37b8ea85f4dc95d73c1e892627efc5fff631417e8de8d4910b236b5bc3138c03d14	2026-12-17 19:38:24.6576+00	2026-12-17 19:38:24.6576+00
01a28583-4e11-7f0b-b69a-2db5a6fedbaa	01a08d95-1804-773a-bd31-f96973ceebae	\N	01a08d95-1804-773a-bd31-f96973ceebae	credential	\N	\N	\N	\N	\N	\N	991eb2844f3ba3e93cbaa6d26520fe06:0fac49e09b05d7f3b567dc5f19b3c93116979ac66fd1db831a288409964cb37b8ea85f4dc95d73c1e892627efc5fff631417e8de8d4910b236b5bc3138c03d14	2026-12-17 19:38:24.657934+00	2026-12-17 19:38:24.657934+00
01a28583-4e12-740b-89cd-f0089a91bdfc	01a08d95-183a-7a1b-8c76-38e1bb239b3c	\N	01a08d95-183a-7a1b-8c76-38e1bb239b3c	credential	\N	\N	\N	\N	\N	\N	991eb2844f3ba3e93cbaa6d26520fe06:0fac49e09b05d7f3b567dc5f19b3c93116979ac66fd1db831a288409964cb37b8ea85f4dc95d73c1e892627efc5fff631417e8de8d4910b236b5bc3138c03d14	2026-12-17 19:38:24.658247+00	2026-12-17 19:38:24.658247+00
01a28583-4e12-78d5-9361-b520f6ffa138	01a08d95-1873-78c9-86b6-289e0eebc295	\N	01a08d95-1873-78c9-86b6-289e0eebc295	credential	\N	\N	\N	\N	\N	\N	991eb2844f3ba3e93cbaa6d26520fe06:0fac49e09b05d7f3b567dc5f19b3c93116979ac66fd1db831a288409964cb37b8ea85f4dc95d73c1e892627efc5fff631417e8de8d4910b236b5bc3138c03d14	2026-12-17 19:38:24.658546+00	2026-12-17 19:38:24.658546+00
01a28583-4e12-7e21-8952-07c1f0ff5ffe	01a08d95-18aa-799c-ae11-7a6e71911df6	\N	01a08d95-18aa-799c-ae11-7a6e71911df6	credential	\N	\N	\N	\N	\N	\N	991eb2844f3ba3e93cbaa6d26520fe06:0fac49e09b05d7f3b567dc5f19b3c93116979ac66fd1db831a288409964cb37b8ea85f4dc95d73c1e892627efc5fff631417e8de8d4910b236b5bc3138c03d14	2026-12-17 19:38:24.658876+00	2026-12-17 19:38:24.658876+00
\.


--
-- Data for Name: auth_sessions; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.auth_sessions (auth_session_id, auth_user_id, token, expires_at, ip_address, user_agent, impersonated_by, created_at, updated_at) FROM stdin;
01a2858a-8922-73ea-898e-3f099875aa15	01a08d95-1873-78c9-86b6-289e0eebc295	a96bdabd8830ad01189926ea605b961e885b9ce28a33912bda0d2f2d867f2ea9	2026-12-24 19:46:18.529+00	\N	Bun/1.4.5	\N	2026-12-17 19:46:18.530198+00	2026-12-17 19:46:18.530198+00
01a2858b-d389-712b-8bd2-62e92653b770	01a08d95-183a-7a1b-8c76-38e1bb239b3c	8495872d66338796db715209bd8cee89751d6326d02c48c856298475cd4018b9	2026-12-24 19:47:43.112+00	\N	Bun/1.4.5	\N	2026-12-17 19:47:43.113033+00	2026-12-17 19:47:43.113033+00
01a2858b-d434-7444-a443-fd402c6956b3	01a08d95-14bd-7363-add4-0d5bb590a383	421678534a40f103205c38f1cb6edfb9dee80ec489ba7fa4e8a9d4096c1e025e	2026-12-24 19:47:43.283+00	\N	Bun/1.4.5	\N	2026-12-17 19:47:43.284211+00	2026-12-17 19:47:43.284211+00
01a2858b-d62b-760f-876f-ee26045ae744	01a08d95-155d-7b06-a8cc-55c89c5cca0c	85b7d710c4bdc67b83b62a434e2cdfaacb573551335e9e6b4b82f86ddcb9b9fe	2026-12-24 19:47:43.786+00	\N	Bun/1.4.5	\N	2026-12-17 19:47:43.787307+00	2026-12-17 19:47:43.787307+00
01a2858b-d79b-7d32-8d93-01dfb6b58c03	01a08d95-15d7-7c2c-a013-116b7d67a0a3	c4aa1a56fb675d43aa4f9fd307528314cd40814ce3e1f86a67844031fa08f8f1	2026-12-24 19:47:44.155+00	\N	Bun/1.4.5	\N	2026-12-17 19:47:44.155786+00	2026-12-17 19:47:44.155786+00
01a2858b-d8c7-7cc5-9497-a8df41e213e2	01a08d95-141c-7bff-86b6-22ef2d14972a	1e74d3297f4e8ff8b3b8cf16f97aabbac79be42dd11e87e140e1ed254e743361	2026-12-24 19:47:44.455+00	\N	Bun/1.4.5	\N	2026-12-17 19:47:44.455755+00	2026-12-17 19:47:44.455755+00
01a2858b-d919-75a6-87a1-b4e5ef0e4fcf	01a08d95-136a-73a1-9085-786c189873ab	76b14347bb8ba029e832d6d83dc4dd650ba709adbfed7ca7ca3529a0a990b960	2026-12-24 19:47:44.537+00	\N	Bun/1.4.5	\N	2026-12-17 19:47:44.537277+00	2026-12-17 19:47:44.537277+00
01a2858b-d961-71af-899f-e7c242f6adb6	01a08d95-18aa-799c-ae11-7a6e71911df6	3eaba889091adb10e1996f0d6b6f438a01baff6b37d248696100f0aa3bd3b2c1	2026-12-24 19:47:44.608+00	\N	Bun/1.4.5	\N	2026-12-17 19:47:44.609038+00	2026-12-17 19:47:44.609038+00
01a2858b-d9ad-71c7-82be-e0f46976d4d1	01a08d95-1300-7000-8000-000000000001	90b601020f85d508b16755149d40e2342452bb3affcdf174ad7d5ba9a6500a52	2026-12-24 19:47:44.684+00	\N	Bun/1.4.5	\N	2026-12-17 19:47:44.685065+00	2026-12-17 19:47:44.685065+00
01a2858c-07d2-7d40-8b50-d698e2184142	01a08d95-183a-7a1b-8c76-38e1bb239b3c	172a33dceed4cff35a0090bd2c66d93797f32e5bbd856ae1aa658b0f327365ed	2026-12-24 19:47:56.498+00	\N	Bun/1.4.5	\N	2026-12-17 19:47:56.498788+00	2026-12-17 19:47:56.498788+00
01a2858c-08c8-7b26-833e-e967ced524f2	01a08d95-14bd-7363-add4-0d5bb590a383	37f30fd517305416d021219ea7a69ec99028bbedded062bdf7ee7d3bdbe544fb	2026-12-24 19:47:56.744+00	\N	Bun/1.4.5	\N	2026-12-17 19:47:56.744653+00	2026-12-17 19:47:56.744653+00
01a2858c-0a8b-713a-ac88-1b461b4707e0	01a08d95-155d-7b06-a8cc-55c89c5cca0c	e0e7d42363a8659b4c9e7dbd71f92b9c95e922ffd15b62b7d709dea22f565995	2026-12-24 19:47:57.194+00	\N	Bun/1.4.5	\N	2026-12-17 19:47:57.195031+00	2026-12-17 19:47:57.195031+00
01a2858c-0c0b-7786-98fd-00cf7d6b98e9	01a08d95-15d7-7c2c-a013-116b7d67a0a3	d4c21cd87ea0b7e7932a331f6daa8caee3bae25a4a7721c513fda34e0fe73fbf	2026-12-24 19:47:57.579+00	\N	Bun/1.4.5	\N	2026-12-17 19:47:57.579431+00	2026-12-17 19:47:57.579431+00
01a2858c-0d42-7c32-8f9f-bc2677d9fb35	01a08d95-141c-7bff-86b6-22ef2d14972a	7df0057ce68d2dedcf15b5ed78ea398e4accb4c95e73b4b10f44ce61591c7410	2026-12-24 19:47:57.89+00	\N	Bun/1.4.5	\N	2026-12-17 19:47:57.890715+00	2026-12-17 19:47:57.890715+00
01a2858c-0d90-7219-8b10-08489d88c01d	01a08d95-136a-73a1-9085-786c189873ab	931b5080875234c49bcb4d0294fd3f859d1f909ed85c701703aeccfbc5b7f4a6	2026-12-24 19:47:57.967+00	\N	Bun/1.4.5	\N	2026-12-17 19:47:57.968084+00	2026-12-17 19:47:57.968084+00
01a2858c-0de0-7b2b-a274-e93bdec35d5a	01a08d95-18aa-799c-ae11-7a6e71911df6	275178c6637d262a550105f2d76315995665e69b93942def3a6cc22ffe663e77	2026-12-24 19:47:58.048+00	\N	Bun/1.4.5	\N	2026-12-17 19:47:58.048644+00	2026-12-17 19:47:58.048644+00
01a2858c-0e2d-73e4-91cf-4d86a75315a1	01a08d95-1300-7000-8000-000000000001	5fda62d1a44d0eb79f1cacbeb0282e290d2262b0d361695d51e2cbb792dd7af4	2026-12-24 19:47:58.124+00	\N	Bun/1.4.5	\N	2026-12-17 19:47:58.125181+00	2026-12-17 19:47:58.125181+00
01a2858c-5172-70a5-9bed-f5406a2e11b1	01a08d95-183a-7a1b-8c76-38e1bb239b3c	5274cd843a4142a829266df95289ac5ac500e9f13a9df0e65ef46ac5562e65c8	2026-12-24 19:48:15.345+00	\N	Bun/1.4.5	\N	2026-12-17 19:48:15.346001+00	2026-12-17 19:48:15.346001+00
01a2858c-5264-7aa5-8cdc-b32116f32a54	01a08d95-14bd-7363-add4-0d5bb590a383	0925c1ea9087f69a8eb223d544950c650e378c5c1a7489bed86bfdef27cbe0f5	2026-12-24 19:48:15.588+00	\N	Bun/1.4.5	\N	2026-12-17 19:48:15.588612+00	2026-12-17 19:48:15.588612+00
01a2858c-544d-736c-a1ba-44230cd573a9	01a08d95-155d-7b06-a8cc-55c89c5cca0c	ae8b0e5f9c83520dd55490ec42dd7d3c9f5e326b4d62bc0a4a4853ba37a0f5fd	2026-12-24 19:48:16.076+00	\N	Bun/1.4.5	\N	2026-12-17 19:48:16.077151+00	2026-12-17 19:48:16.077151+00
01a2858c-55cd-7362-aa09-051e88c25452	01a08d95-15d7-7c2c-a013-116b7d67a0a3	02a7f23692a15496ed03362aa1ce34bb043ce0a263abb39e18c303db4434f8f0	2026-12-24 19:48:16.46+00	\N	Bun/1.4.5	\N	2026-12-17 19:48:16.461176+00	2026-12-17 19:48:16.461176+00
01a2858c-56f8-7d66-bbc4-aab7ec3b7dd1	01a08d95-141c-7bff-86b6-22ef2d14972a	23c5ef2c1ec39c166a5d4561b13e9d34ebdb1b7bd125a2896b59a1f54db58920	2026-12-24 19:48:16.76+00	\N	Bun/1.4.5	\N	2026-12-17 19:48:16.760784+00	2026-12-17 19:48:16.760784+00
01a2858c-5745-7baf-aa15-ccecf0d4275f	01a08d95-136a-73a1-9085-786c189873ab	0203fc76e4ed0ffb353cbb2c1999fd8e8fd4f639debaf871f3913da3e82cb96b	2026-12-24 19:48:16.837+00	\N	Bun/1.4.5	\N	2026-12-17 19:48:16.837685+00	2026-12-17 19:48:16.837685+00
01a2858c-5796-7437-b9ff-3d9d1d5a5499	01a08d95-18aa-799c-ae11-7a6e71911df6	b2056babe64b01c1b2f782a5299d5eef2beebddecd0c73b18bdbd6952cbbe8af	2026-12-24 19:48:16.917+00	\N	Bun/1.4.5	\N	2026-12-17 19:48:16.918149+00	2026-12-17 19:48:16.918149+00
01a2858c-57e4-75c9-8cea-18fabf8988ae	01a08d95-1300-7000-8000-000000000001	ee0f1474852e917b68a111476c34a330eb692c5b513fcc31cad58c596cb65cae	2026-12-24 19:48:16.996+00	\N	Bun/1.4.5	\N	2026-12-17 19:48:16.996305+00	2026-12-17 19:48:16.996305+00
01a286a0-fd83-7bd8-9f40-4db1dd8d0bc3	01a08d95-183a-7a1b-8c76-38e1bb239b3c	546bc9ebf33550a79b722ec2231f0abb56e2a6440e455a66b93042561fc75b45	2026-12-25 00:50:27.331+00	\N	Bun/1.4.5	\N	2026-12-18 00:50:27.331698+00	2026-12-18 00:50:27.331698+00
01a286a0-fe4e-75d4-a975-645a6f916a74	01a08d95-14bd-7363-add4-0d5bb590a383	993ae8fa98a28c9fda1322018ea5c95a80e891e3b8b17a36d61446ff71f7f2a8	2026-12-25 00:50:27.534+00	\N	Bun/1.4.5	\N	2026-12-18 00:50:27.534318+00	2026-12-18 00:50:27.534318+00
01a286a1-0151-7844-832f-456282ba2121	01a08d95-155d-7b06-a8cc-55c89c5cca0c	a064dff84a1300db8d30394369a1eb315212bf75f16e8db5bb436483a5e1dab1	2026-12-25 00:50:28.305+00	\N	Bun/1.4.5	\N	2026-12-18 00:50:28.305478+00	2026-12-18 00:50:28.305478+00
01a286a1-03b9-7c08-bc5d-75e968fbcc7f	01a08d95-15d7-7c2c-a013-116b7d67a0a3	c77008bf660bd4deacadde4685caee4841c52c251ba3ce6a4c8ed90f5d20d029	2026-12-25 00:50:28.921+00	\N	Bun/1.4.5	\N	2026-12-18 00:50:28.921716+00	2026-12-18 00:50:28.921716+00
01a286a1-0522-7883-9060-f0397f932ca3	01a08d95-141c-7bff-86b6-22ef2d14972a	47d4bbf95f355f9d336d703cd6acc9d5d4e275dce2631fc969fd20c48aa1c3a7	2026-12-25 00:50:29.282+00	\N	Bun/1.4.5	\N	2026-12-18 00:50:29.282488+00	2026-12-18 00:50:29.282488+00
01a286a1-056b-7972-9ca8-8f88d1bbb2f6	01a08d95-136a-73a1-9085-786c189873ab	a4177f06e4411222c9bbcb779a09bccd8ee18bee428a27e0b94f20333c4b158f	2026-12-25 00:50:29.355+00	\N	Bun/1.4.5	\N	2026-12-18 00:50:29.355548+00	2026-12-18 00:50:29.355548+00
01a286a1-05b0-7f21-aee7-e7467c75b251	01a08d95-18aa-799c-ae11-7a6e71911df6	578af431bb03d0cf7bcb09e36a769660d913ef958fe8a8b15b812c2d9be35f27	2026-12-25 00:50:29.424+00	\N	Bun/1.4.5	\N	2026-12-18 00:50:29.424882+00	2026-12-18 00:50:29.424882+00
01a286a1-05fd-7710-b3b4-fd84eca57890	01a08d95-1300-7000-8000-000000000001	80446dff8868b20d74eb15a3ee7b576e4c5e528f40888020644216d91a1606b5	2026-12-25 00:50:29.501+00	\N	Bun/1.4.5	\N	2026-12-18 00:50:29.501387+00	2026-12-18 00:50:29.501387+00
01a286a2-2a0d-7958-b499-f2b3df7e69b7	01a08d95-18aa-799c-ae11-7a6e71911df6	a44ba75ab4cb766f8a910b2a4e305349d4a10385fc22467b6c16cbcbcd377ba9	2026-12-25 00:51:44.269+00	\N	Bun/1.4.5	\N	2026-12-18 00:51:44.269488+00	2026-12-18 00:51:44.269488+00
01a286a2-2a45-7c11-9266-071e0f7ef230	01a08d95-183a-7a1b-8c76-38e1bb239b3c	2399732840930d1180a80b7b68fd4940d0cdd6f31fbe7da26b5596f4f2d99047	2026-12-25 00:51:44.325+00	\N	Bun/1.4.5	\N	2026-12-18 00:51:44.325716+00	2026-12-18 00:51:44.325716+00
01a286a2-2b10-7fb5-b446-41fd1bbf789f	01a08d95-14bd-7363-add4-0d5bb590a383	e268992280ca09f83421b190b6eb462e2cedd969b49311ac58c48aa653afc34a	2026-12-25 00:51:44.528+00	\N	Bun/1.4.5	\N	2026-12-18 00:51:44.528944+00	2026-12-18 00:51:44.528944+00
01a286a2-2fe2-71fc-a191-62f3272bbb4d	01a08d95-155d-7b06-a8cc-55c89c5cca0c	1e93391bd1cee35bb0072bb3cc17d84348b10d3a428715c00b5b3f9f87835312	2026-12-25 00:51:45.761+00	\N	Bun/1.4.5	\N	2026-12-18 00:51:45.762078+00	2026-12-18 00:51:45.762078+00
01a286a2-3002-78d8-aad8-7ce13ae17889	01a08d95-15d7-7c2c-a013-116b7d67a0a3	a9a45ab2edabce7de1233e1dd968070d47a2341321d2b44db2b8831ed94d014a	2026-12-25 00:51:45.794+00	\N	Bun/1.4.5	\N	2026-12-18 00:51:45.79451+00	2026-12-18 00:51:45.79451+00
01a286a2-356a-720d-beed-79dbf7fcdf17	01a08d95-141c-7bff-86b6-22ef2d14972a	c6d473e65869f2160bf23f70ff9154d81a6538a2381a3117f34b09db0ca8078b	2026-12-25 00:51:47.177+00	\N	Bun/1.4.5	\N	2026-12-18 00:51:47.178075+00	2026-12-18 00:51:47.178075+00
01a286a2-3588-77c7-ae01-d75de7814c1d	01a08d95-136a-73a1-9085-786c189873ab	b6c069796c52a60f2eb7c520240540f18bbe7af2b874f10d6eb30544fe36f7eb	2026-12-25 00:51:47.208+00	\N	Bun/1.4.5	\N	2026-12-18 00:51:47.208413+00	2026-12-18 00:51:47.208413+00
01a286a2-393c-7db2-bd9f-aba50a8d25f2	01a08d95-1300-7000-8000-000000000001	9fd3d8570a19804b5793eac58585140aea8f9ef59a150b7040118af6d6391bfd	2026-12-25 00:51:48.156+00	\N	Bun/1.4.5	\N	2026-12-18 00:51:48.156786+00	2026-12-18 00:51:48.156786+00
01a286a2-88ee-758a-893c-72679666bb45	01a08d95-18aa-799c-ae11-7a6e71911df6	eef8ffddaa447db64173241541a9e5e55b01953f38730f6f7f4d8c7de67b2e9b	2026-12-25 00:52:08.558+00	\N	Bun/1.4.5	\N	2026-12-18 00:52:08.558289+00	2026-12-18 00:52:08.558289+00
01a286a2-8920-7941-9e43-8341c6e4f5c5	01a08d95-183a-7a1b-8c76-38e1bb239b3c	85e432a3d1739946c523b39f5b9e7e7b14c0d137203e649ded5738ff4908e92d	2026-12-25 00:52:08.608+00	\N	Bun/1.4.5	\N	2026-12-18 00:52:08.608525+00	2026-12-18 00:52:08.608525+00
01a286a2-89e4-7cf9-b969-ff9322248288	01a08d95-14bd-7363-add4-0d5bb590a383	8e2600af253662f55c3a92734c7f5f496c51973b979105717a4b8fff17085163	2026-12-25 00:52:08.804+00	\N	Bun/1.4.5	\N	2026-12-18 00:52:08.804731+00	2026-12-18 00:52:08.804731+00
01a286a2-8d79-7873-a265-d816a06d73fc	01a08d95-155d-7b06-a8cc-55c89c5cca0c	efc7de7af19ca27704e6fc1cde573c145f87347e01a62287aa2ef59ff0d1c236	2026-12-25 00:52:09.721+00	\N	Bun/1.4.5	\N	2026-12-18 00:52:09.721455+00	2026-12-18 00:52:09.721455+00
01a286a2-8db9-72e2-b3a1-9470074cf72a	01a08d95-15d7-7c2c-a013-116b7d67a0a3	cd4758ab7171c94c80addccfdc19147f3c226863720830c8bec3ca3c7db7a7ca	2026-12-25 00:52:09.785+00	\N	Bun/1.4.5	\N	2026-12-18 00:52:09.78512+00	2026-12-18 00:52:09.78512+00
01a286a2-9195-7c53-b818-fcef65800f4e	01a08d95-141c-7bff-86b6-22ef2d14972a	115249c5e337b27b5e3719e858a65d86b60cf3264fd250c95f89973e771fe949	2026-12-25 00:52:10.773+00	\N	Bun/1.4.5	\N	2026-12-18 00:52:10.773686+00	2026-12-18 00:52:10.773686+00
01a286a2-91b5-7c7e-ba6c-84983eac69ec	01a08d95-136a-73a1-9085-786c189873ab	7de4a22a113b3491df8a2b8fc908be0b792f6a55644f540d235cc59ad5b62503	2026-12-25 00:52:10.805+00	\N	Bun/1.4.5	\N	2026-12-18 00:52:10.805704+00	2026-12-18 00:52:10.805704+00
01a286a2-971e-7b33-8ce7-c358f80eb231	01a08d95-1300-7000-8000-000000000001	d1b2519a08e77f7afb3640ffe35c283fa23941a177fcca51b9215d1a42bc157a	2026-12-25 00:52:12.19+00	\N	Bun/1.4.5	\N	2026-12-18 00:52:12.190646+00	2026-12-18 00:52:12.190646+00
01a286a6-cadb-75e7-9754-d453252c3a72	01a08d95-183a-7a1b-8c76-38e1bb239b3c	9a7d1e898a6d3d08556efcbbe1a44a294240bf27811472a791bafe60fe94ab93	2026-12-25 00:56:47.579+00	\N	Bun/1.4.5	\N	2026-12-18 00:56:47.579325+00	2026-12-18 00:56:47.579325+00
01a286a6-cb8d-73d1-900b-8597f4cc2826	01a08d95-14bd-7363-add4-0d5bb590a383	7cd3640c13e70f1336cf945fef2a8b9b1f97c4cb90a7eae8abae9993b324c46e	2026-12-25 00:56:47.756+00	\N	Bun/1.4.5	\N	2026-12-18 00:56:47.757198+00	2026-12-18 00:56:47.757198+00
01a286a6-ce35-72bf-a954-6c00a6b32406	01a08d95-155d-7b06-a8cc-55c89c5cca0c	955d76831e9452a39a546ee46d43d9bce9e455aaf518e6cc983a594b65ce9e95	2026-12-25 00:56:48.436+00	\N	Bun/1.4.5	\N	2026-12-18 00:56:48.43713+00	2026-12-18 00:56:48.43713+00
01a286a6-d033-7d12-b81c-6ef835503a48	01a08d95-15d7-7c2c-a013-116b7d67a0a3	a4aade72ef19b698b85694d8679a76bb7724c90a2161deb2ab6600f3f51d8e1e	2026-12-25 00:56:48.947+00	\N	Bun/1.4.5	\N	2026-12-18 00:56:48.947781+00	2026-12-18 00:56:48.947781+00
01a286a6-d215-7f92-9e4c-e812e625a0ae	01a08d95-141c-7bff-86b6-22ef2d14972a	7dcc447bec44c4a2eac695209e14ca238f5f3f91f1094df5026b56d229a00b8e	2026-12-25 00:56:49.429+00	\N	Bun/1.4.5	\N	2026-12-18 00:56:49.429928+00	2026-12-18 00:56:49.429928+00
01a286a6-d267-70fd-94fe-d118adffba59	01a08d95-136a-73a1-9085-786c189873ab	5cb1812cbc177a0ae8413f945c2c4ed0886fcdcbebb605c221aa924cfb6205c0	2026-12-25 00:56:49.51+00	\N	Bun/1.4.5	\N	2026-12-18 00:56:49.51101+00	2026-12-18 00:56:49.51101+00
01a286a6-d2ad-7acb-b78e-86dbe858ff57	01a08d95-18aa-799c-ae11-7a6e71911df6	6b9662d1fd74da40215a969e169722527de0aaaef3b3225d40b8afb3746a74df	2026-12-25 00:56:49.581+00	\N	Bun/1.4.5	\N	2026-12-18 00:56:49.581612+00	2026-12-18 00:56:49.581612+00
01a286a6-d2f4-715f-a64a-6064e95bd968	01a08d95-1300-7000-8000-000000000001	60356107b7a46a2a76593f183704cdffccf23439799468a2e9405da5ec45ea38	2026-12-25 00:56:49.651+00	\N	Bun/1.4.5	\N	2026-12-18 00:56:49.652026+00	2026-12-18 00:56:49.652026+00
\.


--
-- Data for Name: auth_users; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.auth_users (auth_user_id, name, email, email_verified, image, created_at, updated_at, role, banned, ban_reason, ban_expires) FROM stdin;
01a08d95-1300-7000-8000-000000000001	Administrator Sistem	admin@iconpln.co.id	t	\N	2026-12-17 19:38:24.641812+00	2026-12-17 19:38:24.641812+00	admin	f	\N	\N
01a08d95-136a-73a1-9085-786c189873ab	Hermawan Asmoko	hermawan.asmoko@iconpln.co.id	t	\N	2026-12-17 19:38:24.641812+00	2026-12-17 19:38:24.641812+00	user	f	\N	\N
01a08d95-13b0-762c-a824-584906ef8548	Fulan VP Lain	fulan.vp.lain@iconpln.co.id	t	\N	2026-12-17 19:38:24.641812+00	2026-12-17 19:38:24.641812+00	user	f	\N	\N
01a08d95-13e6-79d9-8e07-194fa0f4d19a	Yora Yunita	yora.yunita@iconpln.co.id	t	\N	2026-12-17 19:38:24.641812+00	2026-12-17 19:38:24.641812+00	user	f	\N	\N
01a08d95-141c-7bff-86b6-22ef2d14972a	Christland P. Simatupang	christland.p.simatupang@iconpln.co.id	t	\N	2026-12-17 19:38:24.641812+00	2026-12-17 19:38:24.641812+00	user	f	\N	\N
01a08d95-1452-7b0e-827c-62500229a3f1	Andrian	andrian@iconpln.co.id	t	\N	2026-12-17 19:38:24.641812+00	2026-12-17 19:38:24.641812+00	user	f	\N	\N
01a08d95-1488-75bc-938e-9d343f1816fe	Arief Man	arief.man@iconpln.co.id	t	\N	2026-12-17 19:38:24.641812+00	2026-12-17 19:38:24.641812+00	user	f	\N	\N
01a08d95-14bd-7363-add4-0d5bb590a383	Fiqih Alfito	fiqih.alfito@iconpln.co.id	t	\N	2026-12-17 19:38:24.641812+00	2026-12-17 19:38:24.641812+00	user	f	\N	\N
01a08d95-14f2-7cfb-93e0-4943ee3849a9	M. Vickya Ramadhan	m.vickya.ramadhan@iconpln.co.id	t	\N	2026-12-17 19:38:24.641812+00	2026-12-17 19:38:24.641812+00	user	f	\N	\N
01a08d95-1528-7bdb-8d2f-0058cf681424	Herri	herri@iconpln.co.id	t	\N	2026-12-17 19:38:24.641812+00	2026-12-17 19:38:24.641812+00	user	f	\N	\N
01a08d95-155d-7b06-a8cc-55c89c5cca0c	DBA AAA K1	dba.aaa.k1@iconpln.co.id	t	\N	2026-12-17 19:38:24.641812+00	2026-12-17 19:38:24.641812+00	user	f	\N	\N
01a08d95-15a0-75ab-9cb8-fcc9be1d721f	DBA BBB K1	dba.bbb.k1@iconpln.co.id	t	\N	2026-12-17 19:38:24.641812+00	2026-12-17 19:38:24.641812+00	user	f	\N	\N
01a08d95-15d7-7c2c-a013-116b7d67a0a3	Devops AAA K1	devops.aaa.k1@iconpln.co.id	t	\N	2026-12-17 19:38:24.641812+00	2026-12-17 19:38:24.641812+00	user	f	\N	\N
01a08d95-160c-73f0-afa3-41432b23a126	Devops BBB K1	devops.bbb.k1@iconpln.co.id	t	\N	2026-12-17 19:38:24.641812+00	2026-12-17 19:38:24.641812+00	user	f	\N	\N
01a08d95-1641-7407-a5de-eeeac8ab6d42	DBA AAA K2	dba.aaa.k2@iconpln.co.id	t	\N	2026-12-17 19:38:24.641812+00	2026-12-17 19:38:24.641812+00	user	f	\N	\N
01a08d95-1675-78a1-900e-278ef0d89815	DBA BBB K2	dba.bbb.k2@iconpln.co.id	t	\N	2026-12-17 19:38:24.641812+00	2026-12-17 19:38:24.641812+00	user	f	\N	\N
01a08d95-16b3-7d4c-9fa3-0f7ae1a8bb2e	Devops AAA K2	devops.aaa.k2@iconpln.co.id	t	\N	2026-12-17 19:38:24.641812+00	2026-12-17 19:38:24.641812+00	user	f	\N	\N
01a08d95-16e8-7493-a027-462e149249b7	Devops BBB K2	devops.bbb.k2@iconpln.co.id	t	\N	2026-12-17 19:38:24.641812+00	2026-12-17 19:38:24.641812+00	user	f	\N	\N
01a08d95-171c-7e16-8175-6adc43499338	DBA AAA K3	dba.aaa.k3@iconpln.co.id	t	\N	2026-12-17 19:38:24.641812+00	2026-12-17 19:38:24.641812+00	user	f	\N	\N
01a08d95-175a-7e9b-869e-c900a83d9af8	DBA BBB K3	dba.bbb.k3@iconpln.co.id	t	\N	2026-12-17 19:38:24.641812+00	2026-12-17 19:38:24.641812+00	user	f	\N	\N
01a08d95-178f-7159-981e-6c8d65438174	Devops AAA K3	devops.aaa.k3@iconpln.co.id	t	\N	2026-12-17 19:38:24.641812+00	2026-12-17 19:38:24.641812+00	user	f	\N	\N
01a08d95-17c3-74fa-8836-1c1c0d91515e	Devops BBB K3	devops.bbb.k3@iconpln.co.id	t	\N	2026-12-17 19:38:24.641812+00	2026-12-17 19:38:24.641812+00	user	f	\N	\N
01a08d95-1804-773a-bd31-f96973ceebae	Atasan Qonita	atasan.qonita@iconpln.co.id	t	\N	2026-12-17 19:38:24.641812+00	2026-12-17 19:38:24.641812+00	user	f	\N	\N
01a08d95-183a-7a1b-8c76-38e1bb239b3c	Qonita support	qonita.support@iconpln.co.id	t	\N	2026-12-17 19:38:24.641812+00	2026-12-17 19:38:24.641812+00	user	f	\N	\N
01a08d95-1873-78c9-86b6-289e0eebc295	aaa support	aaa.support@iconpln.co.id	t	\N	2026-12-17 19:38:24.641812+00	2026-12-17 19:38:24.641812+00	user	f	\N	\N
01a08d95-18aa-799c-ae11-7a6e71911df6	bbb support	bbb.support@iconpln.co.id	t	\N	2026-12-17 19:38:24.641812+00	2026-12-17 19:38:24.641812+00	user	f	\N	\N
\.


--
-- Data for Name: auth_verifications; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.auth_verifications (auth_verification_id, identifier, value, expires_at, created_at, updated_at) FROM stdin;
\.


--
-- Data for Name: catalog_application_services; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.catalog_application_services (catalog_application_service_id, org_sub_department_id, name, description, created_at, updated_at) FROM stdin;
01a063fa-e4a6-703e-8ecf-c9a85f85c35c	01a063fa-e4a6-703e-8ecf-94bee3c8e046	AMS	Aplikasi Manajemen Surat & Arsip Korporat PLN	2026-12-17 19:38:24.664457+00	2026-12-17 19:38:24.664457+00
01a063fa-e4a6-703e-8ecf-cce5f1ed59ce	01a063fa-e4a6-703e-8ecf-94bee3c8e046	ESPPD	Sistem Elektronik Surat Perintah Perjalanan Dinas	2026-12-17 19:38:24.664457+00	2026-12-17 19:38:24.664457+00
01a063fa-e4a6-703e-8ecf-d2df473f06bb	01a063fa-e4a6-703e-8ecf-94bee3c8e046	PLN Daily	Portal Aktivitas & Laporan Harian Pegawai PLN	2026-12-17 19:38:24.664457+00	2026-12-17 19:38:24.664457+00
\.


--
-- Data for Name: catalog_help_topics; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.catalog_help_topics (catalog_help_topic_id, catalog_application_service_id, title, description, org_team_id, org_sub_team_id, requires_approval, created_at, updated_at) FROM stdin;
01a063fa-e4a6-703e-8ed0-0fd44cc78150	01a063fa-e4a6-703e-8ecf-c9a85f85c35c	Perubahan Data	Permintaan koreksi atau pembaruan data master/transaksi pada database AMS	01a063fa-e4a6-703e-8ecf-a61c08f5250a	01a063fa-e4a6-703e-8ecf-c37ac34a9664	t	2026-12-17 19:38:24.665168+00	2026-12-17 19:38:24.665168+00
01a063fa-e4a6-703e-8ed0-135d13fdbcf2	01a063fa-e4a6-703e-8ecf-c9a85f85c35c	Penambahan User	Registrasi akun atau penyesuaian hak akses pengguna baru AMS	01a063fa-e4a6-703e-8ecf-a61c08f5250a	01a063fa-e4a6-703e-8ecf-c37ac34a9664	t	2026-12-17 19:38:24.665168+00	2026-12-17 19:38:24.665168+00
01a063fa-e4a6-703e-8ed0-135d13fdbcf3	01a063fa-e4a6-703e-8ecf-c9a85f85c35c	Deployment Aplikasi	Permintaan rilis/deployment patch maupun konfigurasi server AMS	01a063fa-e4a6-703e-8ecf-a61c08f5250a	01a063fa-e4a6-703e-8ecf-c72fd338bf16	t	2026-12-17 19:38:24.665168+00	2026-12-17 19:38:24.665168+00
01a063fa-e4a6-703e-8ed0-135d13fdbcf4	01a063fa-e4a6-703e-8ecf-c9a85f85c35c	Kendala Operasional	Pelaporan gangguan teknis atau error layanan AMS (tanpa approval)	01a063fa-e4a6-703e-8ecf-a61c08f5250a	01a063fa-e4a6-703e-8ecf-c72fd338bf16	f	2026-12-17 19:38:24.665168+00	2026-12-17 19:38:24.665168+00
01a063fa-e4a6-703e-8ed0-149f3e4c8cfc	01a063fa-e4a6-703e-8ecf-cce5f1ed59ce	Perubahan Data	Permintaan perbaikan data perjalanan dinas pada ESPPD	01a063fa-e4a6-703e-8ecf-a61c08f5250a	01a063fa-e4a6-703e-8ecf-c37ac34a9664	t	2026-12-17 19:38:24.665168+00	2026-12-17 19:38:24.665168+00
01a063fa-e4a6-703e-8ed0-1b193bc1f7be	01a063fa-e4a6-703e-8ecf-cce5f1ed59ce	Penambahan User	Permintaan penambahan atau aktivasi user ESPPD	01a063fa-e4a6-703e-8ecf-a61c08f5250a	01a063fa-e4a6-703e-8ecf-c37ac34a9664	t	2026-12-17 19:38:24.665168+00	2026-12-17 19:38:24.665168+00
01a063fa-e4a6-703e-8ed0-1b193bc1f7bf	01a063fa-e4a6-703e-8ecf-cce5f1ed59ce	Kendala Operasional	Laporan kendala aplikasi atau integrasi ESPPD	01a063fa-e4a6-703e-8ecf-a61c08f5250a	01a063fa-e4a6-703e-8ecf-c72fd338bf16	f	2026-12-17 19:38:24.665168+00	2026-12-17 19:38:24.665168+00
01a063fa-e4a6-703e-8ed0-1ce0f2d3dd07	01a063fa-e4a6-703e-8ecf-d2df473f06bb	Perubahan Data	Koreksi data absensi/aktivitas harian PLN Daily	01a063fa-e4a6-703e-8ecf-a61c08f5250a	01a063fa-e4a6-703e-8ecf-c37ac34a9664	t	2026-12-17 19:38:24.665168+00	2026-12-17 19:38:24.665168+00
01a063fa-e4a6-703e-8ed0-205dd159ff2e	01a063fa-e4a6-703e-8ecf-d2df473f06bb	Penambahan User	Pendaftaran akun baru dan role unit PLN Daily	01a063fa-e4a6-703e-8ecf-a61c08f5250a	01a063fa-e4a6-703e-8ecf-c37ac34a9664	t	2026-12-17 19:38:24.665168+00	2026-12-17 19:38:24.665168+00
01a063fa-e4a6-703e-8ed0-205dd159ff2f	01a063fa-e4a6-703e-8ecf-d2df473f06bb	Deployment Aplikasi	Rilis fitur atau restart layanan container PLN Daily	01a063fa-e4a6-703e-8ecf-a61c08f5250a	01a063fa-e4a6-703e-8ecf-c72fd338bf16	t	2026-12-17 19:38:24.665168+00	2026-12-17 19:38:24.665168+00
\.


--
-- Data for Name: notifications; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.notifications (notification_id, user_id, ticket_id, type, title, message, link_url, is_read, created_at) FROM stdin;
01a28583-4e1f-721b-9392-10b937c70810	01a08d95-183a-7a1b-8c76-38e1bb239b3c	01a08d96-0001-7000-8000-000000000001	approval_requested	Persetujuan Tiket TKT-0001	aaa support mengajukan tiket Koreksi Nomor Surat AMS Unit Induk Wilayah Jawa Barat	/portal/approvals	f	2026-12-17 19:38:24.671097+00
01a28583-4e1f-745e-a2b8-a87532a22ca7	01a08d95-14bd-7363-add4-0d5bb590a383	01a08d96-0002-7000-8000-000000000002	ticket_open	Tiket Baru Masuk: TKT-0002	Error 502 saat export PDF SPPD batch bulanan (ESPPD - DEVOPS)	/desk/tickets/01a08d96-0002-7000-8000-000000000002	f	2026-12-17 19:38:24.671097+00
01a286a4-56b8-7433-867d-1935fb9a1aec	01a08d95-183a-7a1b-8c76-38e1bb239b3c	01a286a4-56b1-79a8-8610-e9bb29daa4d5	approval_requested	Persetujuan Tiket TKT-0025	aaa support mengajukan tiket: [Browser] Uji Coba Tiket	/portal/approvals	f	2026-12-18 00:54:06.776206+00
01a286a4-bd0a-7dc0-a888-25ff4afd94f7	01a08d95-1873-78c9-86b6-289e0eebc295	01a286a4-56b1-79a8-8610-e9bb29daa4d5	ticket_approved	Tiket TKT-0025 Disetujui	Disetujui oleh Qonita support dan diteruskan ke Seksi Operasional	/portal/tickets/01a286a4-56b1-79a8-8610-e9bb29daa4d5	f	2026-12-18 00:54:32.970791+00
01a286a4-bd0b-7f61-87e9-10157f1935f1	01a08d95-14bd-7363-add4-0d5bb590a383	01a286a4-56b1-79a8-8610-e9bb29daa4d5	ticket_open	Tiket Masuk: TKT-0025	[Browser] Uji Coba Tiket (AMS - DBA)	/desk/tickets/01a286a4-56b1-79a8-8610-e9bb29daa4d5	f	2026-12-18 00:54:32.97189+00
01a286a4-bd0c-7041-866f-bbe310cc9dfc	01a08d95-14f2-7cfb-93e0-4943ee3849a9	01a286a4-56b1-79a8-8610-e9bb29daa4d5	ticket_open	Tiket Masuk: TKT-0025	[Browser] Uji Coba Tiket (AMS - DBA)	/desk/tickets/01a286a4-56b1-79a8-8610-e9bb29daa4d5	f	2026-12-18 00:54:32.97189+00
01a286a4-bd0c-7055-a9f1-34259046eab1	01a08d95-1528-7bdb-8d2f-0058cf681424	01a286a4-56b1-79a8-8610-e9bb29daa4d5	ticket_open	Tiket Masuk: TKT-0025	[Browser] Uji Coba Tiket (AMS - DBA)	/desk/tickets/01a286a4-56b1-79a8-8610-e9bb29daa4d5	f	2026-12-18 00:54:32.97189+00
01a286a4-bd0c-7062-a732-70085aaac454	01a08d95-155d-7b06-a8cc-55c89c5cca0c	01a286a4-56b1-79a8-8610-e9bb29daa4d5	ticket_open	Tiket Masuk: TKT-0025	[Browser] Uji Coba Tiket (AMS - DBA)	/desk/tickets/01a286a4-56b1-79a8-8610-e9bb29daa4d5	f	2026-12-18 00:54:32.97189+00
01a286a4-bd0c-706e-b1ca-ac1159aeb996	01a08d95-15a0-75ab-9cb8-fcc9be1d721f	01a286a4-56b1-79a8-8610-e9bb29daa4d5	ticket_open	Tiket Masuk: TKT-0025	[Browser] Uji Coba Tiket (AMS - DBA)	/desk/tickets/01a286a4-56b1-79a8-8610-e9bb29daa4d5	f	2026-12-18 00:54:32.97189+00
01a286a4-bd0c-707a-904a-fb4a5c928ad7	01a08d95-1641-7407-a5de-eeeac8ab6d42	01a286a4-56b1-79a8-8610-e9bb29daa4d5	ticket_open	Tiket Masuk: TKT-0025	[Browser] Uji Coba Tiket (AMS - DBA)	/desk/tickets/01a286a4-56b1-79a8-8610-e9bb29daa4d5	f	2026-12-18 00:54:32.97189+00
01a286a4-bd0c-7087-8cfb-b308f6c5d10a	01a08d95-1675-78a1-900e-278ef0d89815	01a286a4-56b1-79a8-8610-e9bb29daa4d5	ticket_open	Tiket Masuk: TKT-0025	[Browser] Uji Coba Tiket (AMS - DBA)	/desk/tickets/01a286a4-56b1-79a8-8610-e9bb29daa4d5	f	2026-12-18 00:54:32.97189+00
01a286a4-bd0c-7093-b54e-b9a2aea99636	01a08d95-171c-7e16-8175-6adc43499338	01a286a4-56b1-79a8-8610-e9bb29daa4d5	ticket_open	Tiket Masuk: TKT-0025	[Browser] Uji Coba Tiket (AMS - DBA)	/desk/tickets/01a286a4-56b1-79a8-8610-e9bb29daa4d5	f	2026-12-18 00:54:32.97189+00
01a286a4-bd0c-709f-97ef-c1a1c98e9c9f	01a08d95-175a-7e9b-869e-c900a83d9af8	01a286a4-56b1-79a8-8610-e9bb29daa4d5	ticket_open	Tiket Masuk: TKT-0025	[Browser] Uji Coba Tiket (AMS - DBA)	/desk/tickets/01a286a4-56b1-79a8-8610-e9bb29daa4d5	f	2026-12-18 00:54:32.97189+00
01a286a5-54a5-748d-a3bc-20d6a4894edb	01a08d95-155d-7b06-a8cc-55c89c5cca0c	01a286a4-56b1-79a8-8610-e9bb29daa4d5	ticket_assigned	Penugasan Tiket TKT-0025	Fiqih Alfito menugaskan Anda pada tiket: [Browser] Uji Coba Tiket	/desk/tickets/01a286a4-56b1-79a8-8610-e9bb29daa4d5	f	2026-12-18 00:55:11.781233+00
01a286a5-5a0c-7848-8f4a-c38365c3201b	01a08d95-155d-7b06-a8cc-55c89c5cca0c	01a286a4-56b1-79a8-8610-e9bb29daa4d5	internal_note	Internal Note: TKT-0025	Fiqih Alfito: Catatan internal browser test	/desk/tickets/01a286a4-56b1-79a8-8610-e9bb29daa4d5	f	2026-12-18 00:55:13.164475+00
01a286a5-5a0c-78f6-bb46-77b8ceca9712	01a08d95-14f2-7cfb-93e0-4943ee3849a9	01a286a4-56b1-79a8-8610-e9bb29daa4d5	internal_note	Internal Note: TKT-0025	Fiqih Alfito: Catatan internal browser test	/desk/tickets/01a286a4-56b1-79a8-8610-e9bb29daa4d5	f	2026-12-18 00:55:13.164475+00
01a286a5-5a0c-7908-9605-6bbb121f40be	01a08d95-1528-7bdb-8d2f-0058cf681424	01a286a4-56b1-79a8-8610-e9bb29daa4d5	internal_note	Internal Note: TKT-0025	Fiqih Alfito: Catatan internal browser test	/desk/tickets/01a286a4-56b1-79a8-8610-e9bb29daa4d5	f	2026-12-18 00:55:13.164475+00
01a286a5-a939-7fbb-92cc-0d49256d7a42	01a08d95-1873-78c9-86b6-289e0eebc295	01a286a4-56b1-79a8-8610-e9bb29daa4d5	status_changed	Status TKT-0025: Sedang Dikerjakan	DBA AAA K1 memperbarui status tiket Anda menjadi Sedang Dikerjakan.	/portal/tickets/01a286a4-56b1-79a8-8610-e9bb29daa4d5	f	2026-12-18 00:55:33.433889+00
01a286a5-ae0b-71c7-8ce4-ed65b8f8ac66	01a08d95-1873-78c9-86b6-289e0eebc295	01a286a4-56b1-79a8-8610-e9bb29daa4d5	status_changed	Status TKT-0025: Selesai (Menunggu Konfirmasi)	DBA AAA K1 memperbarui status tiket Anda menjadi Selesai (Menunggu Konfirmasi).	/portal/tickets/01a286a4-56b1-79a8-8610-e9bb29daa4d5	f	2026-12-18 00:55:34.667059+00
01a286a5-b45f-7448-b24c-b8c4f05db470	01a08d95-1873-78c9-86b6-289e0eebc295	01a286a4-56b1-79a8-8610-e9bb29daa4d5	chat_message	Balasan Tiket: TKT-0025	DBA AAA K1: Sudah selesai dikerjakan via browser	/portal/tickets/01a286a4-56b1-79a8-8610-e9bb29daa4d5	f	2026-12-18 00:55:36.287209+00
01a286a5-fbbe-766a-9d0b-8ef7bcf152ca	01a08d95-155d-7b06-a8cc-55c89c5cca0c	01a286a4-56b1-79a8-8610-e9bb29daa4d5	ticket_closed	Tiket TKT-0025 Ditutup	aaa support mengonfirmasi tiket telah selesai.	/desk/tickets/01a286a4-56b1-79a8-8610-e9bb29daa4d5	f	2026-12-18 00:55:54.558334+00
\.


--
-- Data for Name: org_departements; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.org_departements (org_departement_id, org_organization_id, name, auth_user_id, created_at, updated_at) FROM stdin;
01a063fa-e4a6-703e-8ecf-8b267a3b47e9	01a063fa-e4a6-703e-8ecf-7da7cb01ce2c	Digitalisasi PLN 2	01a08d95-136a-73a1-9085-786c189873ab	2026-12-17 19:38:24.659808+00	2026-12-17 19:38:24.659808+00
01a063fa-e4a6-703e-8ecf-8c3b11ace2fe	01a063fa-e4a6-703e-8ecf-7da7cb01ce2c	Operasi PLN	01a08d95-13b0-762c-a824-584906ef8548	2026-12-17 19:38:24.659808+00	2026-12-17 19:38:24.659808+00
01a063fa-e4a6-703e-8ecf-9059fbe14ca8	01a063fa-e4a6-703e-8ecf-8432c1a6eceb	Outsourcing etc	01a08d95-13b0-762c-a824-584906ef8548	2026-12-17 19:38:24.659808+00	2026-12-17 19:38:24.659808+00
\.


--
-- Data for Name: org_organizations; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.org_organizations (org_organization_id, name, created_at, updated_at) FROM stdin;
01a063fa-e4a6-703e-8ecf-7da7cb01ce2c	PLN Icon Plus	2026-12-17 19:38:24.659293+00	2026-12-17 19:38:24.659293+00
01a063fa-e4a6-703e-8ecf-8003d9a19f78	PLN Pusat	2026-12-17 19:38:24.659293+00	2026-12-17 19:38:24.659293+00
01a063fa-e4a6-703e-8ecf-8432c1a6eceb	Perusahaan External	2026-12-17 19:38:24.659293+00	2026-12-17 19:38:24.659293+00
\.


--
-- Data for Name: org_sub_departments; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.org_sub_departments (org_sub_department_id, name, org_departement_id, auth_user_id, created_at, updated_at) FROM stdin;
01a063fa-e4a6-703e-8ecf-94bee3c8e046	Aplikasi PLN Korporat dan Pelayanan Pelanggan 1	01a063fa-e4a6-703e-8ecf-8b267a3b47e9	01a08d95-141c-7bff-86b6-22ef2d14972a	2026-12-17 19:38:24.660521+00	2026-12-17 19:38:24.660521+00
01a063fa-e4a6-703e-8ecf-9a45c6bd98f7	Aplikasi PLN Korporat dan Pelayanan Pelanggan 2	01a063fa-e4a6-703e-8ecf-8b267a3b47e9	01a08d95-1488-75bc-938e-9d343f1816fe	2026-12-17 19:38:24.660521+00	2026-12-17 19:38:24.660521+00
01a063fa-e4a6-703e-8ecf-9c7c57033d89	Aplikasi PLN Korporat dan Pelayanan Pelanggan 3	01a063fa-e4a6-703e-8ecf-8b267a3b47e9	01a08d95-1452-7b0e-827c-62500229a3f1	2026-12-17 19:38:24.660521+00	2026-12-17 19:38:24.660521+00
01a063fa-e4a6-703e-8ecf-a211240e1881	PLN Operasi	01a063fa-e4a6-703e-8ecf-8c3b11ace2fe	01a08d95-1804-773a-bd31-f96973ceebae	2026-12-17 19:38:24.660521+00	2026-12-17 19:38:24.660521+00
\.


--
-- Data for Name: org_sub_teams; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.org_sub_teams (org_sub_team_id, org_team_id, name, created_at, updated_at) FROM stdin;
01a063fa-e4a6-703e-8ecf-c37ac34a9664	01a063fa-e4a6-703e-8ecf-a61c08f5250a	DBA	2026-12-17 19:38:24.661998+00	2026-12-17 19:38:24.661998+00
01a063fa-e4a6-703e-8ecf-c72fd338bf16	01a063fa-e4a6-703e-8ecf-a61c08f5250a	DEVOPS	2026-12-17 19:38:24.661998+00	2026-12-17 19:38:24.661998+00
\.


--
-- Data for Name: org_team_leaders; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.org_team_leaders (org_team_leader_id, auth_user_id, org_team_id, created_at, updated_at) FROM stdin;
01a063fa-e4a6-703e-8ecf-b3c3dd74e66d	01a08d95-14bd-7363-add4-0d5bb590a383	01a063fa-e4a6-703e-8ecf-a61c08f5250a	2026-12-17 19:38:24.662517+00	2026-12-17 19:38:24.662517+00
01a063fa-e4a6-703e-8ecf-b61b9a844a29	01a08d95-14f2-7cfb-93e0-4943ee3849a9	01a063fa-e4a6-703e-8ecf-a61c08f5250a	2026-12-17 19:38:24.662517+00	2026-12-17 19:38:24.662517+00
01a063fa-e4a6-703e-8ecf-b996b71fdedd	01a08d95-1528-7bdb-8d2f-0058cf681424	01a063fa-e4a6-703e-8ecf-a61c08f5250a	2026-12-17 19:38:24.662517+00	2026-12-17 19:38:24.662517+00
01a063fa-e4a6-703e-8ecf-be64606843e8	01a08d95-183a-7a1b-8c76-38e1bb239b3c	01a063fa-e4a6-703e-8ecf-ae7257ac25a9	2026-12-17 19:38:24.662517+00	2026-12-17 19:38:24.662517+00
\.


--
-- Data for Name: org_team_members; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.org_team_members (org_team_member_id, auth_user_id, org_team_id, org_sub_team_id, role_member, created_at, updated_at) FROM stdin;
01a063fa-e4a6-703e-8ecf-d785be58ffaf	01a08d95-155d-7b06-a8cc-55c89c5cca0c	01a063fa-e4a6-703e-8ecf-a61c08f5250a	01a063fa-e4a6-703e-8ecf-c37ac34a9664	executioner	2026-12-17 19:38:24.663349+00	2026-12-17 19:38:24.663349+00
01a063fa-e4a6-703e-8ecf-d83566e4c943	01a08d95-15a0-75ab-9cb8-fcc9be1d721f	01a063fa-e4a6-703e-8ecf-a61c08f5250a	01a063fa-e4a6-703e-8ecf-c37ac34a9664	executioner	2026-12-17 19:38:24.663349+00	2026-12-17 19:38:24.663349+00
01a063fa-e4a6-703e-8ecf-dcc43762ac22	01a08d95-15d7-7c2c-a013-116b7d67a0a3	01a063fa-e4a6-703e-8ecf-a61c08f5250a	01a063fa-e4a6-703e-8ecf-c72fd338bf16	executioner	2026-12-17 19:38:24.663349+00	2026-12-17 19:38:24.663349+00
01a063fa-e4a6-703e-8ecf-e2415ab62553	01a08d95-160c-73f0-afa3-41432b23a126	01a063fa-e4a6-703e-8ecf-a61c08f5250a	01a063fa-e4a6-703e-8ecf-c72fd338bf16	executioner	2026-12-17 19:38:24.663349+00	2026-12-17 19:38:24.663349+00
01a063fa-e4a6-703e-8ecf-e45249c9bd8a	01a08d95-1641-7407-a5de-eeeac8ab6d42	01a063fa-e4a6-703e-8ecf-a61c08f5250a	01a063fa-e4a6-703e-8ecf-c37ac34a9664	executioner	2026-12-17 19:38:24.663349+00	2026-12-17 19:38:24.663349+00
01a063fa-e4a6-703e-8ecf-e99dc3a08342	01a08d95-1675-78a1-900e-278ef0d89815	01a063fa-e4a6-703e-8ecf-a61c08f5250a	01a063fa-e4a6-703e-8ecf-c37ac34a9664	executioner	2026-12-17 19:38:24.663349+00	2026-12-17 19:38:24.663349+00
01a063fa-e4a6-703e-8ecf-ec84707a262b	01a08d95-16b3-7d4c-9fa3-0f7ae1a8bb2e	01a063fa-e4a6-703e-8ecf-a61c08f5250a	01a063fa-e4a6-703e-8ecf-c72fd338bf16	executioner	2026-12-17 19:38:24.663349+00	2026-12-17 19:38:24.663349+00
01a063fa-e4a6-703e-8ecf-f09de2306c1d	01a08d95-16e8-7493-a027-462e149249b7	01a063fa-e4a6-703e-8ecf-a61c08f5250a	01a063fa-e4a6-703e-8ecf-c72fd338bf16	executioner	2026-12-17 19:38:24.663349+00	2026-12-17 19:38:24.663349+00
01a063fa-e4a6-703e-8ecf-f6eccb908735	01a08d95-171c-7e16-8175-6adc43499338	01a063fa-e4a6-703e-8ecf-a61c08f5250a	01a063fa-e4a6-703e-8ecf-c37ac34a9664	executioner	2026-12-17 19:38:24.663349+00	2026-12-17 19:38:24.663349+00
01a063fa-e4a6-703e-8ecf-f933d38e9d9e	01a08d95-175a-7e9b-869e-c900a83d9af8	01a063fa-e4a6-703e-8ecf-a61c08f5250a	01a063fa-e4a6-703e-8ecf-c37ac34a9664	executioner	2026-12-17 19:38:24.663349+00	2026-12-17 19:38:24.663349+00
01a063fa-e4a6-703e-8ecf-ffff55754ad1	01a08d95-178f-7159-981e-6c8d65438174	01a063fa-e4a6-703e-8ecf-a61c08f5250a	01a063fa-e4a6-703e-8ecf-c72fd338bf16	executioner	2026-12-17 19:38:24.663349+00	2026-12-17 19:38:24.663349+00
01a063fa-e4a6-703e-8ed0-03e4d13e0fe8	01a08d95-17c3-74fa-8836-1c1c0d91515e	01a063fa-e4a6-703e-8ecf-a61c08f5250a	01a063fa-e4a6-703e-8ecf-c72fd338bf16	executioner	2026-12-17 19:38:24.663349+00	2026-12-17 19:38:24.663349+00
01a063fa-e4a6-703e-8ed0-0491a8a66764	01a08d95-1873-78c9-86b6-289e0eebc295	01a063fa-e4a6-703e-8ecf-ae7257ac25a9	\N	requester	2026-12-17 19:38:24.663349+00	2026-12-17 19:38:24.663349+00
01a063fa-e4a6-703e-8ed0-0ad6138050b5	01a08d95-18aa-799c-ae11-7a6e71911df6	01a063fa-e4a6-703e-8ecf-ae7257ac25a9	\N	requester	2026-12-17 19:38:24.663349+00	2026-12-17 19:38:24.663349+00
\.


--
-- Data for Name: org_teams; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.org_teams (org_team_id, org_sub_department_id, name, created_at, updated_at) FROM stdin;
01a063fa-e4a6-703e-8ecf-a61c08f5250a	01a063fa-e4a6-703e-8ecf-94bee3c8e046	Seksi Operasional	2026-12-17 19:38:24.661371+00	2026-12-17 19:38:24.661371+00
01a063fa-e4a6-703e-8ecf-a8f9d623b606	01a063fa-e4a6-703e-8ecf-94bee3c8e046	Seksi Pengembangan	2026-12-17 19:38:24.661371+00	2026-12-17 19:38:24.661371+00
01a063fa-e4a6-703e-8ecf-ae7257ac25a9	01a063fa-e4a6-703e-8ecf-a211240e1881	Seksi Support Qonita	2026-12-17 19:38:24.661371+00	2026-12-17 19:38:24.661371+00
\.


--
-- Data for Name: ticket_activities; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.ticket_activities (ticket_activity_id, ticket_id, actor_user_id, action, detail, created_at) FROM stdin;
01a28583-4e1e-74b3-896a-866161ce87cd	01a08d96-0001-7000-8000-000000000001	01a08d95-1873-78c9-86b6-289e0eebc295	created	{"status": "pending_approval", "ticketNumber": "TKT-0001"}	2026-12-17 19:38:24.670251+00
01a28583-4e1e-765f-b194-a84b2f0c079a	01a08d96-0002-7000-8000-000000000002	01a08d95-18aa-799c-ae11-7a6e71911df6	created	{"status": "open", "ticketNumber": "TKT-0002"}	2026-12-17 19:38:24.670251+00
01a28583-4e1e-767b-890c-5a9c25917539	01a08d96-0003-7000-8000-000000000003	01a08d95-1873-78c9-86b6-289e0eebc295	created	{"status": "pending_approval", "ticketNumber": "TKT-0003"}	2026-12-17 19:38:24.670251+00
01a28583-4e1e-7687-bc3c-b7b050030624	01a08d96-0003-7000-8000-000000000003	01a08d95-183a-7a1b-8c76-38e1bb239b3c	approved	{"to": "open", "from": "pending_approval"}	2026-12-17 19:38:24.670251+00
01a28583-4e1e-7693-9e16-4e7982736b37	01a08d96-0003-7000-8000-000000000003	01a08d95-14bd-7363-add4-0d5bb590a383	assigned	{"assignees": ["DBA AAA K1"]}	2026-12-17 19:38:24.670251+00
01a28583-4e1e-769f-9c42-79063cc283a9	01a08d96-0003-7000-8000-000000000003	01a08d95-155d-7b06-a8cc-55c89c5cca0c	status_changed	{"to": "in_progress", "from": "open"}	2026-12-17 19:38:24.670251+00
01a286a4-56b2-765d-b354-7d15fbca019a	01a286a4-56b1-79a8-8610-e9bb29daa4d5	01a08d95-1873-78c9-86b6-289e0eebc295	created	{"topic": "Perubahan Data", "status": "pending_approval", "service": "AMS", "ticketNumber": "TKT-0025"}	2026-12-18 00:54:06.768098+00
01a286a4-bc0d-79ae-a257-513304006ee8	01a286a4-56b1-79a8-8610-e9bb29daa4d5	01a08d95-183a-7a1b-8c76-38e1bb239b3c	approved	{"to": "open", "from": "pending_approval"}	2026-12-18 00:54:32.71615+00
01a286a5-539b-7b99-a9ce-6f0c21553fdd	01a286a4-56b1-79a8-8610-e9bb29daa4d5	01a08d95-14bd-7363-add4-0d5bb590a383	assigned	{"count": 1, "assignees": ["DBA AAA K1"]}	2026-12-18 00:55:11.514134+00
01a286a5-a935-71cd-b7d5-8aaa40abf8c3	01a286a4-56b1-79a8-8610-e9bb29daa4d5	01a08d95-155d-7b06-a8cc-55c89c5cca0c	status_changed	{"to": "in_progress", "from": "open"}	2026-12-18 00:55:33.428235+00
01a286a5-ae06-781f-97b4-236f34ecc33b	01a286a4-56b1-79a8-8610-e9bb29daa4d5	01a08d95-155d-7b06-a8cc-55c89c5cca0c	status_changed	{"to": "resolved", "from": "in_progress"}	2026-12-18 00:55:34.661353+00
01a286a5-fbb9-77bf-be86-ac4c6651d816	01a286a4-56b1-79a8-8610-e9bb29daa4d5	01a08d95-1873-78c9-86b6-289e0eebc295	confirmed_closed	{"to": "closed", "from": "resolved"}	2026-12-18 00:55:54.552614+00
\.


--
-- Data for Name: ticket_assignments; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.ticket_assignments (ticket_assignment_id, ticket_id, assignee_member_id, assigned_by_user_id, created_at, updated_at) FROM stdin;
01a28583-4e1c-76ed-a940-0271ef45a28c	01a08d96-0003-7000-8000-000000000003	01a063fa-e4a6-703e-8ecf-d785be58ffaf	01a08d95-14bd-7363-add4-0d5bb590a383	2026-12-17 19:38:24.668403+00	2026-12-17 19:38:24.668403+00
01a286a5-539b-7080-9f41-ef023ee9697e	01a286a4-56b1-79a8-8610-e9bb29daa4d5	01a063fa-e4a6-703e-8ecf-d785be58ffaf	01a08d95-14bd-7363-add4-0d5bb590a383	2026-12-18 00:55:11.514134+00	2026-12-18 00:55:11.514134+00
\.


--
-- Data for Name: ticket_chat_attachments; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.ticket_chat_attachments (ticket_chat_attachment_id, ticket_id, ticket_chat_id, title, url_file, mime_type, file_size, uploaded_by_user_id, created_at, updated_at) FROM stdin;
\.


--
-- Data for Name: ticket_chats; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.ticket_chats (ticket_chat_id, ticket_id, sender_user_id, org_team_member_id, body_chat, is_internal, created_at, updated_at) FROM stdin;
01a28583-4e1d-75fa-9707-317d9d7aff6f	01a08d96-0003-7000-8000-000000000003	01a08d95-14bd-7363-add4-0d5bb590a383	\N	{"type": "doc", "content": [{"type": "paragraph", "content": [{"text": "Mohon dibantu tim DBA untuk eksekusi batch user baru ini.", "type": "text"}]}]}	t	2026-12-17 19:38:24.669337+00	2026-12-17 19:38:24.669337+00
01a28583-4e1d-77ab-a56c-363c40b4d26a	01a08d96-0003-7000-8000-000000000003	01a08d95-155d-7b06-a8cc-55c89c5cca0c	01a063fa-e4a6-703e-8ecf-d785be58ffaf	{"type": "doc", "content": [{"type": "paragraph", "content": [{"text": "Baik Pak, sedang kami proses verifikasi NIP dan insert role ke database PLN Daily.", "type": "text"}]}]}	f	2026-12-17 19:38:24.669337+00	2026-12-17 19:38:24.669337+00
01a286a5-5a07-70a3-bed8-6c78dd0bb68d	01a286a4-56b1-79a8-8610-e9bb29daa4d5	01a08d95-14bd-7363-add4-0d5bb590a383	\N	{"type": "doc", "content": [{"type": "paragraph", "content": [{"text": "Catatan internal browser test", "type": "text"}]}]}	t	2026-12-18 00:55:13.158997+00	2026-12-18 00:55:13.158997+00
01a286a5-b45a-7c22-aa8e-d3b740108b48	01a286a4-56b1-79a8-8610-e9bb29daa4d5	01a08d95-155d-7b06-a8cc-55c89c5cca0c	01a063fa-e4a6-703e-8ecf-d785be58ffaf	{"type": "doc", "content": [{"type": "paragraph", "content": [{"text": "Sudah selesai dikerjakan via browser", "type": "text"}]}]}	f	2026-12-18 00:55:36.282717+00	2026-12-18 00:55:36.282717+00
\.


--
-- Data for Name: tickets; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.tickets (ticket_id, seq_number, ticket_number, org_team_member_id, requester_user_id, catalog_help_topic_id, assigned_team_id, assigned_sub_team_id, status, priority, title, description, approved_by_user_id, approved_at, rejection_reason, resolved_at, closed_at, created_at, updated_at) FROM stdin;
01a08d96-0001-7000-8000-000000000001	1	TKT-0001	01a063fa-e4a6-703e-8ed0-0491a8a66764	01a08d95-1873-78c9-86b6-289e0eebc295	01a063fa-e4a6-703e-8ed0-0fd44cc78150	01a063fa-e4a6-703e-8ecf-a61c08f5250a	01a063fa-e4a6-703e-8ecf-c37ac34a9664	pending_approval	high	Koreksi Nomor Surat AMS Unit Induk Wilayah Jawa Barat	{"type": "doc", "content": [{"type": "paragraph", "content": [{"text": "Mohon bantuannya untuk memperbaiki penomoran surat AMS ID #44129 yang terduplikasi akibat timeout saat sinkronisasi.", "type": "text"}]}]}	\N	\N	\N	\N	\N	2026-12-17 19:38:24.667299+00	2026-12-17 19:38:24.667299+00
01a08d96-0002-7000-8000-000000000002	2	TKT-0002	01a063fa-e4a6-703e-8ed0-0ad6138050b5	01a08d95-18aa-799c-ae11-7a6e71911df6	01a063fa-e4a6-703e-8ed0-1b193bc1f7bf	01a063fa-e4a6-703e-8ecf-a61c08f5250a	01a063fa-e4a6-703e-8ecf-c72fd338bf16	open	medium	Error 502 saat export PDF SPPD batch bulanan	{"type": "doc", "content": [{"type": "paragraph", "content": [{"text": "Saat melakukan export laporan SPPD lebih dari 50 dokumen secara bersamaan, muncul halaman 502 Bad Gateway.", "type": "text"}]}]}	\N	\N	\N	\N	\N	2026-12-17 19:38:24.667299+00	2026-12-17 19:38:24.667299+00
01a08d96-0003-7000-8000-000000000003	3	TKT-0003	01a063fa-e4a6-703e-8ed0-0491a8a66764	01a08d95-1873-78c9-86b6-289e0eebc295	01a063fa-e4a6-703e-8ed0-205dd159ff2e	01a063fa-e4a6-703e-8ecf-a61c08f5250a	01a063fa-e4a6-703e-8ecf-c37ac34a9664	in_progress	medium	Penambahan 5 Akun Pegawai Baru Unit Pelaksana Bandung	{"type": "doc", "content": [{"type": "paragraph", "content": [{"text": "Terlampir permintaan aktivasi 5 akun pegawai mutasi baru untuk akses modul PLN Daily.", "type": "text"}]}]}	01a08d95-183a-7a1b-8c76-38e1bb239b3c	2026-12-17 14:38:24.666+00	\N	\N	\N	2026-12-17 19:38:24.667299+00	2026-12-17 19:38:24.667299+00
01a286a4-56b1-79a8-8610-e9bb29daa4d5	25	TKT-0025	01a063fa-e4a6-703e-8ed0-0491a8a66764	01a08d95-1873-78c9-86b6-289e0eebc295	01a063fa-e4a6-703e-8ed0-0fd44cc78150	01a063fa-e4a6-703e-8ecf-a61c08f5250a	01a063fa-e4a6-703e-8ecf-c37ac34a9664	closed	medium	[Browser] Uji Coba Tiket	{"type": "doc", "content": [{"type": "paragraph", "content": [{"text": "Simulasi pembuatan tiket via browser untuk pengujian workflow end-to-end.", "type": "text"}]}]}	01a08d95-183a-7a1b-8c76-38e1bb239b3c	2026-12-18 00:54:32.716+00	\N	2026-12-18 00:55:34.661+00	2026-12-18 00:55:54.552+00	2026-12-18 00:54:06.768098+00	2026-12-18 00:55:54.552+00
\.


--
-- Name: ticket_number_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.ticket_number_seq', 28, true);


--
-- Name: auth_accounts auth_accounts_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.auth_accounts
    ADD CONSTRAINT auth_accounts_pkey PRIMARY KEY (auth_account_id);


--
-- Name: auth_sessions auth_sessions_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.auth_sessions
    ADD CONSTRAINT auth_sessions_pkey PRIMARY KEY (auth_session_id);


--
-- Name: auth_sessions auth_sessions_token_key; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.auth_sessions
    ADD CONSTRAINT auth_sessions_token_key UNIQUE (token);


--
-- Name: auth_users auth_users_email_key; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.auth_users
    ADD CONSTRAINT auth_users_email_key UNIQUE (email);


--
-- Name: auth_users auth_users_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.auth_users
    ADD CONSTRAINT auth_users_pkey PRIMARY KEY (auth_user_id);


--
-- Name: auth_verifications auth_verifications_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.auth_verifications
    ADD CONSTRAINT auth_verifications_pkey PRIMARY KEY (auth_verification_id);


--
-- Name: catalog_application_services catalog_application_services_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.catalog_application_services
    ADD CONSTRAINT catalog_application_services_pkey PRIMARY KEY (catalog_application_service_id);


--
-- Name: catalog_help_topics catalog_help_topics_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.catalog_help_topics
    ADD CONSTRAINT catalog_help_topics_pkey PRIMARY KEY (catalog_help_topic_id);


--
-- Name: notifications notifications_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.notifications
    ADD CONSTRAINT notifications_pkey PRIMARY KEY (notification_id);


--
-- Name: org_departements org_departements_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.org_departements
    ADD CONSTRAINT org_departements_pkey PRIMARY KEY (org_departement_id);


--
-- Name: org_organizations org_organizations_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.org_organizations
    ADD CONSTRAINT org_organizations_pkey PRIMARY KEY (org_organization_id);


--
-- Name: org_sub_departments org_sub_departments_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.org_sub_departments
    ADD CONSTRAINT org_sub_departments_pkey PRIMARY KEY (org_sub_department_id);


--
-- Name: org_sub_teams org_sub_teams_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.org_sub_teams
    ADD CONSTRAINT org_sub_teams_pkey PRIMARY KEY (org_sub_team_id);


--
-- Name: org_team_leaders org_team_leaders_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.org_team_leaders
    ADD CONSTRAINT org_team_leaders_pkey PRIMARY KEY (org_team_leader_id);


--
-- Name: org_team_members org_team_members_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.org_team_members
    ADD CONSTRAINT org_team_members_pkey PRIMARY KEY (org_team_member_id);


--
-- Name: org_teams org_teams_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.org_teams
    ADD CONSTRAINT org_teams_pkey PRIMARY KEY (org_team_id);


--
-- Name: ticket_activities ticket_activities_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.ticket_activities
    ADD CONSTRAINT ticket_activities_pkey PRIMARY KEY (ticket_activity_id);


--
-- Name: ticket_assignments ticket_assignments_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.ticket_assignments
    ADD CONSTRAINT ticket_assignments_pkey PRIMARY KEY (ticket_assignment_id);


--
-- Name: ticket_chat_attachments ticket_chat_attachments_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.ticket_chat_attachments
    ADD CONSTRAINT ticket_chat_attachments_pkey PRIMARY KEY (ticket_chat_attachment_id);


--
-- Name: ticket_chats ticket_chats_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.ticket_chats
    ADD CONSTRAINT ticket_chats_pkey PRIMARY KEY (ticket_chat_id);


--
-- Name: tickets tickets_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.tickets
    ADD CONSTRAINT tickets_pkey PRIMARY KEY (ticket_id);


--
-- Name: tickets tickets_seq_number_key; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.tickets
    ADD CONSTRAINT tickets_seq_number_key UNIQUE (seq_number);


--
-- Name: tickets tickets_ticket_number_key; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.tickets
    ADD CONSTRAINT tickets_ticket_number_key UNIQUE (ticket_number);


--
-- Name: authAccountsTable_authUserId_idx; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX "authAccountsTable_authUserId_idx" ON public.auth_accounts USING btree (auth_user_id);


--
-- Name: authAccountsTable_issuer_providerAccountId_uidx; Type: INDEX; Schema: public; Owner: -
--

CREATE UNIQUE INDEX "authAccountsTable_issuer_providerAccountId_uidx" ON public.auth_accounts USING btree (issuer, provider_account_id);


--
-- Name: authSessionsTable_authUserId_idx; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX "authSessionsTable_authUserId_idx" ON public.auth_sessions USING btree (auth_user_id);


--
-- Name: authVerificationsTable_identifier_idx; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX "authVerificationsTable_identifier_idx" ON public.auth_verifications USING btree (identifier);


--
-- Name: notifications_user_read_createdAt_idx; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX "notifications_user_read_createdAt_idx" ON public.notifications USING btree (user_id, is_read, created_at);


--
-- Name: orgTeamLeaders_user_team_uidx; Type: INDEX; Schema: public; Owner: -
--

CREATE UNIQUE INDEX "orgTeamLeaders_user_team_uidx" ON public.org_team_leaders USING btree (auth_user_id, org_team_id);


--
-- Name: orgTeamMembers_authUserId_idx; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX "orgTeamMembers_authUserId_idx" ON public.org_team_members USING btree (auth_user_id);


--
-- Name: orgTeamMembers_team_idx; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX "orgTeamMembers_team_idx" ON public.org_team_members USING btree (org_team_id, org_sub_team_id);


--
-- Name: ticketActivities_ticket_createdAt_idx; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX "ticketActivities_ticket_createdAt_idx" ON public.ticket_activities USING btree (ticket_id, created_at);


--
-- Name: ticketAssignments_member_idx; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX "ticketAssignments_member_idx" ON public.ticket_assignments USING btree (assignee_member_id);


--
-- Name: ticketAssignments_ticket_member_uidx; Type: INDEX; Schema: public; Owner: -
--

CREATE UNIQUE INDEX "ticketAssignments_ticket_member_uidx" ON public.ticket_assignments USING btree (ticket_id, assignee_member_id);


--
-- Name: ticketChatAttachments_chatId_idx; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX "ticketChatAttachments_chatId_idx" ON public.ticket_chat_attachments USING btree (ticket_chat_id);


--
-- Name: ticketChatAttachments_ticketId_idx; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX "ticketChatAttachments_ticketId_idx" ON public.ticket_chat_attachments USING btree (ticket_id);


--
-- Name: ticketChats_ticket_createdAt_idx; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX "ticketChats_ticket_createdAt_idx" ON public.ticket_chats USING btree (ticket_id, created_at);


--
-- Name: tickets_assignedTeam_status_idx; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX "tickets_assignedTeam_status_idx" ON public.tickets USING btree (assigned_team_id, assigned_sub_team_id, status);


--
-- Name: tickets_requesterUserId_idx; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX "tickets_requesterUserId_idx" ON public.tickets USING btree (requester_user_id);


--
-- Name: tickets_status_createdAt_idx; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX "tickets_status_createdAt_idx" ON public.tickets USING btree (status, created_at);


--
-- Name: auth_accounts auth_accounts_auth_user_id_auth_users_auth_user_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.auth_accounts
    ADD CONSTRAINT auth_accounts_auth_user_id_auth_users_auth_user_id_fkey FOREIGN KEY (auth_user_id) REFERENCES public.auth_users(auth_user_id) ON DELETE CASCADE;


--
-- Name: auth_sessions auth_sessions_auth_user_id_auth_users_auth_user_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.auth_sessions
    ADD CONSTRAINT auth_sessions_auth_user_id_auth_users_auth_user_id_fkey FOREIGN KEY (auth_user_id) REFERENCES public.auth_users(auth_user_id) ON DELETE CASCADE;


--
-- Name: catalog_application_services catalog_application_services_PqLuwJxOgjMD_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.catalog_application_services
    ADD CONSTRAINT "catalog_application_services_PqLuwJxOgjMD_fkey" FOREIGN KEY (org_sub_department_id) REFERENCES public.org_sub_departments(org_sub_department_id);


--
-- Name: catalog_help_topics catalog_help_topics_4PZHhKFuFDjJ_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.catalog_help_topics
    ADD CONSTRAINT "catalog_help_topics_4PZHhKFuFDjJ_fkey" FOREIGN KEY (org_sub_team_id) REFERENCES public.org_sub_teams(org_sub_team_id);


--
-- Name: catalog_help_topics catalog_help_topics_XZAy83POOs5K_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.catalog_help_topics
    ADD CONSTRAINT "catalog_help_topics_XZAy83POOs5K_fkey" FOREIGN KEY (catalog_application_service_id) REFERENCES public.catalog_application_services(catalog_application_service_id);


--
-- Name: catalog_help_topics catalog_help_topics_org_team_id_org_teams_org_team_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.catalog_help_topics
    ADD CONSTRAINT catalog_help_topics_org_team_id_org_teams_org_team_id_fkey FOREIGN KEY (org_team_id) REFERENCES public.org_teams(org_team_id);


--
-- Name: notifications notifications_ticket_id_tickets_ticket_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.notifications
    ADD CONSTRAINT notifications_ticket_id_tickets_ticket_id_fkey FOREIGN KEY (ticket_id) REFERENCES public.tickets(ticket_id) ON DELETE CASCADE;


--
-- Name: notifications notifications_user_id_auth_users_auth_user_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.notifications
    ADD CONSTRAINT notifications_user_id_auth_users_auth_user_id_fkey FOREIGN KEY (user_id) REFERENCES public.auth_users(auth_user_id) ON DELETE CASCADE;


--
-- Name: org_departements org_departements_RRM1CzvzrQmp_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.org_departements
    ADD CONSTRAINT "org_departements_RRM1CzvzrQmp_fkey" FOREIGN KEY (org_organization_id) REFERENCES public.org_organizations(org_organization_id);


--
-- Name: org_departements org_departements_auth_user_id_auth_users_auth_user_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.org_departements
    ADD CONSTRAINT org_departements_auth_user_id_auth_users_auth_user_id_fkey FOREIGN KEY (auth_user_id) REFERENCES public.auth_users(auth_user_id);


--
-- Name: org_sub_departments org_sub_departments_auth_user_id_auth_users_auth_user_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.org_sub_departments
    ADD CONSTRAINT org_sub_departments_auth_user_id_auth_users_auth_user_id_fkey FOREIGN KEY (auth_user_id) REFERENCES public.auth_users(auth_user_id);


--
-- Name: org_sub_departments org_sub_departments_i3hBfLJbIQVP_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.org_sub_departments
    ADD CONSTRAINT "org_sub_departments_i3hBfLJbIQVP_fkey" FOREIGN KEY (org_departement_id) REFERENCES public.org_departements(org_departement_id);


--
-- Name: org_sub_teams org_sub_teams_org_team_id_org_teams_org_team_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.org_sub_teams
    ADD CONSTRAINT org_sub_teams_org_team_id_org_teams_org_team_id_fkey FOREIGN KEY (org_team_id) REFERENCES public.org_teams(org_team_id);


--
-- Name: org_team_leaders org_team_leaders_auth_user_id_auth_users_auth_user_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.org_team_leaders
    ADD CONSTRAINT org_team_leaders_auth_user_id_auth_users_auth_user_id_fkey FOREIGN KEY (auth_user_id) REFERENCES public.auth_users(auth_user_id);


--
-- Name: org_team_leaders org_team_leaders_org_team_id_org_teams_org_team_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.org_team_leaders
    ADD CONSTRAINT org_team_leaders_org_team_id_org_teams_org_team_id_fkey FOREIGN KEY (org_team_id) REFERENCES public.org_teams(org_team_id);


--
-- Name: org_team_members org_team_members_NAWZK6MUdax1_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.org_team_members
    ADD CONSTRAINT "org_team_members_NAWZK6MUdax1_fkey" FOREIGN KEY (org_sub_team_id) REFERENCES public.org_sub_teams(org_sub_team_id);


--
-- Name: org_team_members org_team_members_auth_user_id_auth_users_auth_user_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.org_team_members
    ADD CONSTRAINT org_team_members_auth_user_id_auth_users_auth_user_id_fkey FOREIGN KEY (auth_user_id) REFERENCES public.auth_users(auth_user_id);


--
-- Name: org_team_members org_team_members_org_team_id_org_teams_org_team_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.org_team_members
    ADD CONSTRAINT org_team_members_org_team_id_org_teams_org_team_id_fkey FOREIGN KEY (org_team_id) REFERENCES public.org_teams(org_team_id);


--
-- Name: org_teams org_teams_aaAgQsFcISyz_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.org_teams
    ADD CONSTRAINT "org_teams_aaAgQsFcISyz_fkey" FOREIGN KEY (org_sub_department_id) REFERENCES public.org_sub_departments(org_sub_department_id);


--
-- Name: ticket_activities ticket_activities_actor_user_id_auth_users_auth_user_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.ticket_activities
    ADD CONSTRAINT ticket_activities_actor_user_id_auth_users_auth_user_id_fkey FOREIGN KEY (actor_user_id) REFERENCES public.auth_users(auth_user_id);


--
-- Name: ticket_activities ticket_activities_ticket_id_tickets_ticket_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.ticket_activities
    ADD CONSTRAINT ticket_activities_ticket_id_tickets_ticket_id_fkey FOREIGN KEY (ticket_id) REFERENCES public.tickets(ticket_id) ON DELETE CASCADE;


--
-- Name: ticket_assignments ticket_assignments_SfxQr76d5ifR_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.ticket_assignments
    ADD CONSTRAINT "ticket_assignments_SfxQr76d5ifR_fkey" FOREIGN KEY (assigned_by_user_id) REFERENCES public.auth_users(auth_user_id);


--
-- Name: ticket_assignments ticket_assignments_lECbDc4n0w6B_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.ticket_assignments
    ADD CONSTRAINT "ticket_assignments_lECbDc4n0w6B_fkey" FOREIGN KEY (assignee_member_id) REFERENCES public.org_team_members(org_team_member_id);


--
-- Name: ticket_assignments ticket_assignments_ticket_id_tickets_ticket_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.ticket_assignments
    ADD CONSTRAINT ticket_assignments_ticket_id_tickets_ticket_id_fkey FOREIGN KEY (ticket_id) REFERENCES public.tickets(ticket_id) ON DELETE CASCADE;


--
-- Name: ticket_chat_attachments ticket_chat_attachments_dSADcXEvy2Y2_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.ticket_chat_attachments
    ADD CONSTRAINT "ticket_chat_attachments_dSADcXEvy2Y2_fkey" FOREIGN KEY (uploaded_by_user_id) REFERENCES public.auth_users(auth_user_id);


--
-- Name: ticket_chat_attachments ticket_chat_attachments_kOvTmfWB8DHP_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.ticket_chat_attachments
    ADD CONSTRAINT "ticket_chat_attachments_kOvTmfWB8DHP_fkey" FOREIGN KEY (ticket_chat_id) REFERENCES public.ticket_chats(ticket_chat_id) ON DELETE CASCADE;


--
-- Name: ticket_chat_attachments ticket_chat_attachments_ticket_id_tickets_ticket_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.ticket_chat_attachments
    ADD CONSTRAINT ticket_chat_attachments_ticket_id_tickets_ticket_id_fkey FOREIGN KEY (ticket_id) REFERENCES public.tickets(ticket_id) ON DELETE CASCADE;


--
-- Name: ticket_chats ticket_chats_hlxF7VTT4q0H_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.ticket_chats
    ADD CONSTRAINT "ticket_chats_hlxF7VTT4q0H_fkey" FOREIGN KEY (org_team_member_id) REFERENCES public.org_team_members(org_team_member_id);


--
-- Name: ticket_chats ticket_chats_sender_user_id_auth_users_auth_user_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.ticket_chats
    ADD CONSTRAINT ticket_chats_sender_user_id_auth_users_auth_user_id_fkey FOREIGN KEY (sender_user_id) REFERENCES public.auth_users(auth_user_id);


--
-- Name: ticket_chats ticket_chats_ticket_id_tickets_ticket_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.ticket_chats
    ADD CONSTRAINT ticket_chats_ticket_id_tickets_ticket_id_fkey FOREIGN KEY (ticket_id) REFERENCES public.tickets(ticket_id) ON DELETE CASCADE;


--
-- Name: tickets tickets_approved_by_user_id_auth_users_auth_user_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.tickets
    ADD CONSTRAINT tickets_approved_by_user_id_auth_users_auth_user_id_fkey FOREIGN KEY (approved_by_user_id) REFERENCES public.auth_users(auth_user_id);


--
-- Name: tickets tickets_assigned_sub_team_id_org_sub_teams_org_sub_team_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.tickets
    ADD CONSTRAINT tickets_assigned_sub_team_id_org_sub_teams_org_sub_team_id_fkey FOREIGN KEY (assigned_sub_team_id) REFERENCES public.org_sub_teams(org_sub_team_id);


--
-- Name: tickets tickets_assigned_team_id_org_teams_org_team_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.tickets
    ADD CONSTRAINT tickets_assigned_team_id_org_teams_org_team_id_fkey FOREIGN KEY (assigned_team_id) REFERENCES public.org_teams(org_team_id);


--
-- Name: tickets tickets_requester_user_id_auth_users_auth_user_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.tickets
    ADD CONSTRAINT tickets_requester_user_id_auth_users_auth_user_id_fkey FOREIGN KEY (requester_user_id) REFERENCES public.auth_users(auth_user_id);


--
-- Name: tickets tickets_xM6KSApB8pGg_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.tickets
    ADD CONSTRAINT "tickets_xM6KSApB8pGg_fkey" FOREIGN KEY (catalog_help_topic_id) REFERENCES public.catalog_help_topics(catalog_help_topic_id);


--
-- Name: tickets tickets_zuUt3srZKjYM_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.tickets
    ADD CONSTRAINT "tickets_zuUt3srZKjYM_fkey" FOREIGN KEY (org_team_member_id) REFERENCES public.org_team_members(org_team_member_id);


--
-- PostgreSQL database dump complete
--

\unrestrict IxyZEwyJJBXHQY7JmCUWuDtXkPImOZTPRIhd60NPC6dYW95mBHp2ZnkzHgVsJrJ

