import { describe, expect, test } from "vitest";

import { generate } from "./testing/generate.js";

describe("generateTypeScript", () => {
  test("names the client of a snake_case package in upper camel case", () => {
    const source = generate(
      `
      service WorkspaceService {
        rpc GetWorkspace(Request) returns (Response);
      }
    `,
      { parameter: "target=ts", protoPackage: "item_list.v1" },
    );
    expect(source).toContain("export interface ItemListClient {");
    expect(source).toContain("export function createItemListClient(");
  });
});
