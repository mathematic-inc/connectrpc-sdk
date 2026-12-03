import { create } from "@bufbuild/protobuf";
import { CodeGeneratorRequestSchema } from "@bufbuild/protobuf/wkt";
import { compileFile } from "@bufbuild/protocompile";

import { plugin } from "../plugin.js";

/**
 * Drives the plugin through the same request `buf` sends, so the options
 * parsing and the emitter are both covered. Real descriptors compiled from
 * proto text, because the method kind is read off the descriptor; a
 * hand-built literal would not carry it.
 */
export function generate(
  body: string,
  {
    parameter,
    protoPackage = "test.v1",
  }: { readonly parameter: string; readonly protoPackage?: string },
): string {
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
      parameter,
      protoFile: [file.proto],
      sourceFileDescriptors: [file.proto],
    }),
  );
  if (response.error !== undefined && response.error !== "") {
    throw new Error(response.error);
  }
  return response.file.map((generated) => generated.content).join("\n");
}
