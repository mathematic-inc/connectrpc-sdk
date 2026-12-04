import { readFileSync } from "node:fs";

export const annotationImports: Readonly<Record<string, string>> = {
  "connectsdk/v1/annotations.proto": readFileSync(
    new URL("../../../../proto/connectsdk/v1/annotations.proto", import.meta.url),
    "utf8",
  ),
};
