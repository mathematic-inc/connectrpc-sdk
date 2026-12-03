import { create } from "@bufbuild/protobuf";
import { CodeGeneratorRequestSchema } from "@bufbuild/protobuf/wkt";
import { compileFile } from "@bufbuild/protocompile";
import { describe, expect, test } from "vitest";

import { plugin } from "./plugin.js";

/**
 * Generates the Rust SDK for one schema fragment and returns the source.
 *
 * Drives the plugin through the same request `buf` sends, so the options
 * parsing and the Rust emitter are both covered. Real descriptors compiled
 * from proto text, because the method kind is read off the descriptor; a
 * hand-built literal would not carry it.
 */
function generate(body: string, protoPackage = "test.v1"): string {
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
      parameter:
        "language=rust,service_path=crate::generated::service," +
        "message_path=crate::generated::messages",
      protoFile: [file.proto],
      sourceFileDescriptors: [file.proto],
    }),
  );
  if (response.error !== undefined && response.error !== "") {
    throw new Error(response.error);
  }
  return response.file.map((generated) => generated.content).join("\n");
}

describe("generateRust", () => {
  test.each([
    {
      kind: "unary",
      rpc: "GetWorkspace(Request) returns (Response)",
      spec: "WORKSPACE_SERVICE_GET_WORKSPACE_SPEC",
      call: "call_unary::<_, _, RespView>",
      argument: "request",
    },
    {
      kind: "server-streaming",
      rpc: "WatchWorkspaces(Request) returns (stream Response)",
      spec: "WORKSPACE_SERVICE_WATCH_WORKSPACES_SPEC",
      call: "call_server_stream",
      argument: "request",
    },
    {
      kind: "client-streaming",
      rpc: "RecordWorkspaces(stream Request) returns (Response)",
      spec: "WORKSPACE_SERVICE_RECORD_WORKSPACES_SPEC",
      call: "call_client_stream::<_, _, RespView>",
      argument: "requests",
    },
  ] as const)(
    "$kind BYOT calls use the generated method spec with client origin",
    ({ rpc, spec, call, argument }) => {
      const source = generate(`
      service WorkspaceService {
        rpc ${rpc};
      }
    `);
      // Reusing the service generator's spec keeps its streaming and
      // idempotency metadata; only the origin changes for a client call.
      expect(source).toContain(
        [
          `        ::connectrpc::client::${call}(`,
          "            &self.client.transport,",
          "            &self.client.config,",
          `            crate::generated::service::${spec}.with_origin(::connectrpc::SpecOrigin::Client),`,
          `            ${argument},`,
          "            ::connectrpc::client::CallOptions::default(),",
          "        )",
        ].join("\n"),
      );
    },
  );

  test("emits a file that can be pulled in with include!", () => {
    const source = generate(`
      service WorkspaceService {
        rpc CreateWorkspace(Request) returns (Response);
      }
    `);
    // `include!` splices this into the middle of a module, where an inner doc
    // comment is a compile error. The header therefore cannot use `//!`.
    expect(source).not.toMatch(/^\/\/!/mv);
  });

  test("client-streaming methods accept the transport's async request stream", () => {
    const source = generate(`
      service DeliveryService {
        rpc RecordReceipts(stream Request) returns (Response);
      }
    `);
    // Many requests, one response: the signature must accept the stream, and
    // return the response message rather than a stream of them.
    expect(source).toContain(
      "requests: impl ::connectrpc::client::ClientRequestStream<crate::generated::messages::Request>,",
    );
    expect(source).toContain("requests: impl ::connectrpc::client::ClientRequestStream<Req>,");
    expect(source).toContain(".record_receipts(requests)");
    expect(source).toContain("::connectrpc::client::call_client_stream::<_, _, RespView>(");
  });

  test("a server-streaming method returns the stream", () => {
    const source = generate(`
      service RuntimeService {
        rpc SubscribeEvents(Request) returns (stream Response);
      }
    `);
    expect(source).toContain("::connectrpc::client::ServerStream<T::ResponseBody,");
    expect(source).toContain("::connectrpc::client::call_server_stream(");
  });

  test("names the client of a snake_case package in upper camel case", () => {
    const source = generate(
      `
      service WorkspaceService {
        rpc GetWorkspace(Request) returns (Response);
      }
    `,
      "item_list.v1",
    );
    expect(source).toContain("pub struct ItemListClient<T> {");
  });
});
