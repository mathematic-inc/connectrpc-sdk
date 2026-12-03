/**
 * The naming rules both generators share.
 *
 * A Connect schema names methods so they stand alone: `CreateWorkspace` says
 * what it creates because nothing around it does. An SDK groups those methods
 * under a namespace that already says it, so the name repeats itself —
 * `workspaces.createWorkspace`. These rules remove the repetition and leave
 * `workspaces.create`.
 *
 * Everything here works on camel-case words rather than raw substrings. That
 * distinction is the difference between `AccountService.ListAccountingPeriods`
 * deriving `listAccountingPeriods` and deriving `listingPeriods`.
 */

import pluralize from "pluralize";

/** Splits an identifier into its words, lower-cased. */
export function words(name: string): string[] {
  return (
    name
      // `ExportRunID` splits after `Run` and keeps `ID` whole.
      .replaceAll(/([a-z0-9])([A-Z])/gv, "$1 $2")
      .replaceAll(/([A-Z]+)([A-Z][a-z])/gv, "$1 $2")
      .split(/[\s_]+/v)
      .filter((word) => word !== "")
      .map((word) => word.toLowerCase())
  );
}

/** Joins words as lower camel case, the casing of every namespace and method name. */
export function lowerCamel(parts: readonly string[]): string {
  return (parts[0] ?? "") + upperCamel(parts.slice(1));
}

export function upperCamel(parts: readonly string[]): string {
  return parts.map((part) => part.charAt(0).toUpperCase() + part.slice(1)).join("");
}

/**
 * The namespace a service's methods group under.
 *
 * `WorkspaceService` gives `workspaces`, and `AgentSetupService` gives
 * `agentSetups` — plural because a namespace holds a collection, and the
 * pluralized last word because that is the resource the service is named for.
 *
 * Pluralization comes from `pluralize`, so the irregular resources English
 * actually has — `person`, `child`, `status` — come out right rather than
 * needing an override each.
 */
export function namespaceFor(serviceName: string, override?: string): string {
  if (override !== undefined && override !== "") {
    return override;
  }
  const parts = words(serviceName);
  if (parts.at(-1) === "service") {
    parts.pop();
  }
  const last = parts.pop();
  return last === undefined ? "service" : lowerCamel([...parts, pluralize.plural(last)]);
}

/**
 * The name a method takes inside its namespace.
 *
 * The leading verb is split off first, then the resource the namespace
 * already names is removed from what follows: `ListWorkspaces` leaves `list`,
 * and `ApproveExport` leaves `approve`.
 *
 * AIP-231 names a batch method `Batch`, a verb and the resource
 * (https://google.aip.dev/231), so `Batch` takes the next word into its verb.
 *
 * Only a leading occurrence is removed, so `ListEntityExports` — which lists
 * the exports *of an entity* rather than a collection of entities — keeps
 * every word. Removing the resource wherever it appeared would name that
 * method `listEntity`, which reads as listing entities.
 *
 * A method naming no resource keeps all its words, because there is nothing
 * to remove: `SetDraftMode` stays `setDraftMode`.
 */
export function methodFor(methodName: string, namespace: string, override?: string): string {
  if (override !== undefined && override !== "") {
    return override;
  }
  const parts = words(methodName);
  const verb = parts.splice(0, 1);

  const resource = words(namespace);
  const last = resource.pop();
  // A namespace is plural, so a method naming one member of it is singular:
  // `workspaces` matches both `ListWorkspaces` and `GetWorkspace`.
  const forms: readonly (readonly string[])[] =
    last === undefined
      ? []
      : [...new Set([last, pluralize.singular(last)])].map((form) => [...resource, form]);

  const resourceForm = (afterVerb: readonly string[]) =>
    forms.find((form) => startsWithWords(afterVerb, form));

  if (verb[0] === "batch" && resourceForm(parts) === undefined) {
    verb.push(...parts.splice(0, 1));
  }
  return lowerCamel([...verb, ...parts.slice(resourceForm(parts)?.length ?? 0)]);
}

/** Whether `parts` begins with every word of `prefix`, compared word by word. */
function startsWithWords(parts: readonly string[], prefix: readonly string[]): boolean {
  return prefix.length > 0 && prefix.every((word, index) => parts[index] === word);
}

/**
 * Drops version parts: a client is imported from a versioned path, so a
 * version in its name would repeat it. The first part is never a version,
 * because a version follows a name: `v1.v1` gives `V1Client`.
 */
export function clientNameFor(protoPackage: string): string {
  const parts = protoPackage
    .split(".")
    .filter((part, index) => index === 0 || !/^v\d+(?:[a-z]\w*)?$/v.test(part))
    .flatMap((part) => words(part));
  return `${upperCamel(parts)}Client`;
}
