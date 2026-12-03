import { create } from "@bufbuild/protobuf";
import { CodeGeneratorRequestSchema } from "@bufbuild/protobuf/wkt";
import { compileFile } from "@bufbuild/protocompile";
import { describe, expect, test } from "vitest";

import { plugin } from "./plugin.js";

/**
 * Generates the TypeScript SDK for one schema fragment and returns the source.
 *
 * Drives the plugin through the same request `buf` sends, with real
 * descriptors compiled from proto text.
 */
function generate(body: string, protoPackage: string): string {
  const file = compileFile(
    `
      syntax = "proto3";
      package ${protoPackage};

      message Request {}
      message Response {}

      ${body}
    `,
  );
  const response = plugin.run(
    create(CodeGeneratorRequestSchema, {
      fileToGenerate: [file.proto.name],
      parameter: "target=ts",
      protoFile: [file.proto],
      sourceFileDescriptors: [file.proto],
    }),
  );
  if (response.error !== undefined && response.error !== "") {
    throw new Error(response.error);
  }
  return response.file.map((generated) => generated.content).join("\n");
}

describe("generateTypeScript", () => {
  test("names the client of a snake_case package in upper camel case", () => {
    const source = generate(
      `
      service WorkspaceService {
        rpc GetWorkspace(Request) returns (Response);
      }
    `,
      "item_list.v1",
    );
    expect(source).toContain("export interface ItemListClient {");
    expect(source).toContain("export function createItemListClient(");
  });
});
