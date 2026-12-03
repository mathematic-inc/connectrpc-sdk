import { describe, expect, test } from "vitest";

import { clientNameFor, methodFor, namespaceFor } from "./names.js";

describe("namespaceFor", () => {
  test.for<readonly [string, string]>([
    ["WorkspaceService", "workspaces"],
    ["EntityService", "entities"],
    ["ExportService", "exports"],
    ["EventService", "events"],
    ["AccountService", "accounts"],
    ["AgentSetupService", "agentSetups"],
    ["DevService", "devs"],
    // Pluralization runs on the last word only, since that is the resource.
    ["ExportRunService", "exportRuns"],
    ["CompanyService", "companies"],
    ["AddressService", "addresses"],
    ["BatchService", "batches"],
    // Already plural, so it is left alone rather than doubled.
    ["AnalyticsService", "analytics"],
    // Irregular plurals, which are why pluralization is not a local rule.
    ["PersonService", "people"],
    ["ChildService", "children"],
    ["StatusService", "statuses"],
    // A service named without the suffix still names its resource.
    ["Greeter", "greeters"],
  ])("%s -> %s", ([service, expected]) => {
    expect(namespaceFor(service)).toBe(expected);
  });

  test("an override replaces the derived plural", () => {
    expect(namespaceFor("WorkspaceService", "projects")).toBe("projects");
  });
});

describe("methodFor", () => {
  test.for<readonly [string, string, string]>([
    // The namespace names the resource, so the method drops it.
    ["ListWorkspaces", "workspaces", "list"],
    ["CreateWorkspace", "workspaces", "create"],
    ["GetEntity", "entities", "get"],
    ["ListEntities", "entities", "list"],
    ["ApproveExport", "exports", "approve"],
    ["ExportWorkspaces", "workspaces", "export"],
    // What remains after the resource joins the verb.
    ["GetWorkspaceOverview", "workspaces", "getOverview"],
    ["ListEntityRevisions", "entities", "listRevisions"],
    ["GetAccountStatus", "accounts", "getStatus"],
    ["ActivateAccount", "accounts", "activate"],
    ["GetAgentSetupStatus", "agentSetups", "getStatus"],
    ["ListExportRuns", "exports", "listRuns"],
    ["GetExportRun", "exports", "getRun"],
    ["WatchExportRun", "exports", "watchRun"],
    // Names no resource, so nothing is removed.
    ["SetDraftMode", "workspaces", "setDraftMode"],
    ["CreateCheckpoint", "workspaces", "createCheckpoint"],
    ["DiscardChanges", "workspaces", "discardChanges"],
    ["RestoreCheckpoint", "workspaces", "restoreCheckpoint"],
    ["ListComputations", "workspaces", "listComputations"],
    ["GetApplicationState", "workspaces", "getApplicationState"],
    ["BeginLogin", "accounts", "beginLogin"],
    ["WatchLogin", "accounts", "watchLogin"],
    ["ListBillingOwners", "accounts", "listBillingOwners"],
    ["ClearSession", "accounts", "clearSession"],
    ["OpenBilling", "accounts", "openBilling"],
    ["RefreshAccount", "accounts", "refresh"],
    ["InstallAgentSkill", "agentSetups", "installAgentSkill"],
    ["SubscribeEvents", "events", "subscribe"],
    ["ShutdownDesktop", "devs", "shutdownDesktop"],
    // The resource appears, but not first: these list the exports of an
    // entity, so removing it would name them `listEntity` and `getEntity`.
    ["ListEntityExports", "exports", "listEntityExports"],
    ["GetWorkspaceExport", "exports", "getWorkspaceExport"],
  ])("%s in %s -> %s", ([method, namespace, expected]) => {
    expect(methodFor(method, namespace)).toBe(expected);
  });

  test.for<readonly [string, string, string]>([
    // An irregular namespace still matches its own singular and plural.
    ["ListPeople", "people", "list"],
    ["GetPerson", "people", "get"],
    ["ListChildren", "children", "list"],
    ["GetChild", "children", "get"],
    // The namespace names the resource, so what is left joins the verb.
    ["GetStatusHistory", "statuses", "getHistory"],
  ])("%s in %s -> %s", ([method, namespace, expected]) => {
    expect(methodFor(method, namespace)).toBe(expected);
  });

  test.for<readonly [string, string, string]>([
    ["BatchGetWorkspaces", "workspaces", "batchGet"],
    ["BatchCreateWorkspaces", "workspaces", "batchCreate"],
    ["BatchDeleteWorkspaces", "workspaces", "batchDelete"],
    // What remains after the resource joins the verb.
    ["BatchGetWorkspaceFlags", "workspaces", "batchGetFlags"],
    ["BatchWorkspaces", "workspaces", "batch"],
    ["Batch", "workspaces", "batch"],
  ])("%s in %s -> %s", ([method, namespace, expected]) => {
    expect(methodFor(method, namespace)).toBe(expected);
  });

  test("matches whole words, not substrings", () => {
    // `Accounting` starts with `account`; a substring match would leave
    // `listingPeriods`.
    expect(methodFor("ListAccountingPeriods", "accounts")).toBe("listAccountingPeriods");
  });

  test("an override replaces the derived name", () => {
    expect(methodFor("ListEntityExports", "exports", "listForEntity")).toBe("listForEntity");
  });
});

describe("clientNameFor", () => {
  test.for<readonly [string, string]>([
    ["bookings.v1", "BookingsClient"],
    ["app2.v1", "App2Client"],
    // Each word of a snake_case part is in upper camel case.
    ["item_list.v1", "ItemListClient"],
    ["acme.item_list.v1", "AcmeItemListClient"],
    // A camel-case part splits into its words.
    ["acme.XMLHttp.v1", "AcmeXmlHttpClient"],
    // A pre-release version is dropped too.
    ["bookings.v2beta1", "BookingsClient"],
    // `view` only starts like a version, so it stays.
    ["acme.view.v1", "AcmeViewClient"],
    // The first part is never a version, even when it looks like one.
    ["v1.v1", "V1Client"],
  ])("%s -> %s", ([protoPackage, expected]) => {
    expect(clientNameFor(protoPackage)).toBe(expected);
  });
});
