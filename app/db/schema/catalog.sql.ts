import { sql } from "drizzle-orm";
import { boolean, pgTable, text, uuid } from "drizzle-orm/pg-core";
import { timestamps } from "../utils/column-helper";
import { orgSubDepartmentsTable, orgSubTeamsTable, orgTeamsTable } from "./org.sql";

export const catalogApplicationServicesTable = pgTable(
  "catalog_application_services",
  {
    catalogApplicationServiceId: uuid("catalog_application_service_id")
      .primaryKey()
      .default(sql`uuidv7()`),
    orgSubDepartmentId: uuid("org_sub_department_id")
      .notNull()
      .references(() => orgSubDepartmentsTable.orgSubDepartmentId),
    name: text("name").notNull(),
    description: text("description"),
    ...timestamps(),
  }
);

export const catalogHelpTopicsTable = pgTable("catalog_help_topics", {
  catalogHelpTopicId: uuid("catalog_help_topic_id")
    .primaryKey()
    .default(sql`uuidv7()`),
  catalogApplicationServiceId: uuid("catalog_application_service_id")
    .notNull()
    .references(
      () => catalogApplicationServicesTable.catalogApplicationServiceId
    ),
  title: text("title").notNull(),
  description: text("description"),
  orgTeamId: uuid("org_team_id")
    .notNull()
    .references(() => orgTeamsTable.orgTeamId),
  orgSubTeamId: uuid("org_sub_team_id").references(
    () => orgSubTeamsTable.orgSubTeamId
  ),
  requiresApproval: boolean("requires_approval").default(false).notNull(),
  ...timestamps(),
});
