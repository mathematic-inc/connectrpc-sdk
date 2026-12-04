import { describe, expect, test } from "vitest";

import { annotationImports } from "./testing/annotations.js";
import { generate } from "./testing/generate.js";

const rustParameter =
  "language=rust,service_path=crate::generated::service,message_path=crate::generated::messages";

describe("generateRust", () => {
  test.each([
    ["IAMPolicy", "IamPolicyClient", "IAM_POLICY"],
    ["EC2Instance", "Ec2InstanceClient", "EC2_INSTANCE"],
    ["Oauth2Token", "Oauth2TokenClient", "OAUTH2_TOKEN"],
    ["SHA256RPC", "Sha256rpcClient", "SHA256RPC"],
  ])("delegates %s to %s", (service, client, spec) => {
    const source = generate(`service ${service} { rpc MD5RPC(Request) returns (Response); }`, {
      parameter: rustParameter,
    });
    expect(source).toContain(`crate::generated::service::${client}<T>,`);
    expect(source).toContain(`crate::generated::service::${client}::new(`);
    expect(source).toContain(".md5rpc(request)");
    expect(source).toContain(`crate::generated::service::${spec}_MD5RPC_SPEC.with_origin(`);
  });

  test("escapes the derived move method and links to it from move_byot", () => {
    const source = generate(
      "service WorkspaceService { rpc MoveWorkspace(Request) returns (Response); }",
      { parameter: rustParameter },
    );
    expect(source).toContain("pub async fn r#move(");
    expect(source).toContain(".move_workspace(request)");
    expect(source).toContain("[`r#move`](Self::move)");
    expect(source).toContain("pub async fn move_byot<");
  });

  test("uses the parent module for a nested request, response and view", () => {
    const source = generate(
      `message GetHTTPResponse { message Inner {} }
       service Items {
         rpc Get(GetHTTPResponse.Inner) returns (GetHTTPResponse.Inner);
         rpc Watch(GetHTTPResponse.Inner) returns (stream GetHTTPResponse.Inner);
       }`,
      { parameter: rustParameter },
    );
    expect(source).toContain("request: crate::generated::messages::get_http_response::Inner,");
    expect(source).toContain("Result<crate::generated::messages::get_http_response::Inner,");
    expect(source).toContain(
      "crate::generated::messages::__buffa::view::get_http_response::InnerView<'static>",
    );
  });

  test("uses the extern package and escapes each nested message module", () => {
    const type = "shared.v1.Http2Api__Item.Type.Super.Inner";
    const source = generate(
      `import "shared.proto";
       service Items {
         rpc Get(${type}) returns (${type});
         rpc Watch(${type}) returns (stream ${type});
       }`,
      {
        parameter: `${rustParameter},extern_path=.shared.v1=::shared`,
        imports: {
          "shared.proto": `syntax = "proto3";
            package shared.v1;
            message Http2Api__Item { message Type { message Super { message Inner {} } } }`,
        },
      },
    );
    const nested = "http2api__item::r#type::super_::Inner";
    expect(source).toContain(`request: ::shared::${nested},`);
    expect(source).toContain(`Result<::shared::${nested},`);
    expect(source).toContain(`::shared::__buffa::view::${nested}View<'static>`);
  });

  test("adds an underscore to self and calls the stock self_ method", () => {
    const source = generate(
      "service WorkspaceService { rpc Self(stream Request) returns (Response); }",
      { parameter: rustParameter },
    );
    expect(source).toContain("pub async fn self_(");
    expect(source).toContain(".self_(requests)");
    expect(source).toContain("[`self_`](Self::self_)");
    expect(source).toContain("pub async fn self_byot<");
  });

  test("escapes the as namespace, service field and stock move method", () => {
    const source = generate("service As { rpc Move(Request) returns (stream Response); }", {
      parameter: rustParameter,
    });
    expect(source).toContain("pub fn r#as(&self) -> self::As<'_, T>");
    expect(source).toContain("r#as: crate::generated::service::AsClient<T>");
    expect(source).toContain("r#as: crate::generated::service::AsClient::new(");
    expect(source).toContain("pub async fn r#move(");
    expect(source).toContain("self.client.r#as.r#move(request).await");
    expect(source).toContain("client.r#as().r#move(request)");
  });

  test("keeps the Transport and Config service fields separate from the BYOT fields", () => {
    const source = generate("service Transport {} service Config {}", { parameter: rustParameter });
    expect(source).toContain("transport: crate::generated::service::TransportClient<T>,");
    expect(source).toContain("config: crate::generated::service::ConfigClient<T>,");
    expect(source).toContain("__transport: T,");
    expect(source).toContain("__config: ::connectrpc::client::ClientConfig,");
    expect(source).toContain("__transport: transport.clone(),");
    expect(source).toContain("__config: config.clone(),");
  });

  test("refuses a namespace named New, which clashes with the new constructor", () => {
    expect(() =>
      generate(
        `import "connectsdk/v1/annotations.proto";
         service Items { option (connectsdk.v1.namespace) = "New"; }`,
        { parameter: rustParameter, imports: annotationImports },
      ),
    ).toThrow(
      'The client constructor and namespace "New" are both named "new". ' +
        "Set option (connectsdk.v1.namespace) to a different name.",
    );
  });

  test("writes self:: before group types and ::std:: before Clone and Send", () => {
    const source = generate(
      `import "connectsdk/v1/annotations.proto";
       service First { option (connectsdk.v1.namespace) = "T"; }
       service Second { option (connectsdk.v1.namespace) = "Clone"; }
       service Third {
         option (connectsdk.v1.namespace) = "Send";
         rpc Get(Request) returns (Response);
       }`,
      { parameter: rustParameter, imports: annotationImports },
    );
    expect(source).toContain("pub fn t(&self) -> self::T<'_, T>");
    expect(source).toContain("self::T { client: self }");
    expect(source).toContain("impl<T> self::T<'_, T>");
    expect(source).toContain("T: ::std::clone::Clone,");
    expect(source).toContain("::buffa::view::MessageView<'static> + ::std::marker::Send,");
  });

  test("names each client field as Connect Rust names its client", () => {
    const source = generate("service AB1C {} service AB1_C {}", { parameter: rustParameter });
    expect(source).toContain("ab1c: crate::generated::service::Ab1cClient<T>,");
    expect(source).toContain("ab1_c: crate::generated::service::Ab1CClient<T>,");
  });

  test.each([
    {
      owner: "the client",
      services: `service Items { option (connectsdk.v1.namespace) = "testClient"; }`,
      error:
        'The client and namespace "testClient" are both named "TestClient". ' +
        "Set option (connectsdk.v1.namespace) to a different name.",
    },
    {
      owner: "another group",
      services: `service First { option (connectsdk.v1.namespace) = "itemSets"; }
                 service Second { option (connectsdk.v1.namespace) = "item_sets"; }`,
      error:
        'Namespaces "itemSets" and "item_sets" are both named "ItemSets". ' +
        "Set option (connectsdk.v1.namespace) on one of them.",
    },
  ] as const)("refuses a group type with the name of $owner", ({ services, error }) => {
    expect(() =>
      generate(`import "connectsdk/v1/annotations.proto"; ${services}`, {
        parameter: rustParameter,
        imports: annotationImports,
      }),
    ).toThrow(error);
  });

  test.each([
    {
      clash: "a byot twin",
      methods: `rpc Get(Request) returns (Response);
                rpc GetByot(Request) returns (Response);`,
      error:
        'Methods "get" and "getByot" in "items" both generate the Rust method "get_byot". ' +
        "Set option (connectsdk.v1.method) on one of them.",
    },
    {
      clash: "snake case",
      methods: `rpc First(Request) returns (Response) { option (connectsdk.v1.method) = "getItem"; }
                rpc Second(Request) returns (Response) { option (connectsdk.v1.method) = "get_item"; }`,
      error:
        'Methods "getItem" and "get_item" in "items" both generate the Rust method "get_item". ' +
        "Set option (connectsdk.v1.method) on one of them.",
    },
  ] as const)(
    "refuses two methods that generate one Rust method through $clash",
    ({ methods, error }) => {
      expect(() =>
        generate(`import "connectsdk/v1/annotations.proto"; service Items { ${methods} }`, {
          parameter: rustParameter,
          imports: annotationImports,
        }),
      ).toThrow(error);
    },
  );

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
      const source = generate(
        `
      service WorkspaceService {
        rpc ${rpc};
      }
    `,
        { parameter: rustParameter },
      );
      // Reusing the service generator's spec keeps its streaming and
      // idempotency metadata; only the origin changes for a client call.
      expect(source).toContain(
        [
          `        ::connectrpc::client::${call}(`,
          "            &self.client.__transport,",
          "            &self.client.__config,",
          `            crate::generated::service::${spec}.with_origin(::connectrpc::SpecOrigin::Client),`,
          `            ${argument},`,
          "            ::connectrpc::client::CallOptions::default(),",
          "        )",
        ].join("\n"),
      );
    },
  );

  test("emits a file that can be pulled in with include!", () => {
    const source = generate(
      `
      service WorkspaceService {
        rpc CreateWorkspace(Request) returns (Response);
      }
    `,
      { parameter: rustParameter },
    );
    // `include!` splices this into the middle of a module, where an inner doc
    // comment is a compile error. The header therefore cannot use `//!`.
    expect(source).not.toMatch(/^\/\/!/mv);
  });

  test("client-streaming methods accept the transport's async request stream", () => {
    const source = generate(
      `
      service DeliveryService {
        rpc RecordReceipts(stream Request) returns (Response);
      }
    `,
      { parameter: rustParameter },
    );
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
    const source = generate(
      `
      service RuntimeService {
        rpc SubscribeEvents(Request) returns (stream Response);
      }
    `,
      { parameter: rustParameter },
    );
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
      { parameter: rustParameter, protoPackage: "item_list.v1" },
    );
    expect(source).toContain("pub struct ItemListClient<T> {");
  });
});
