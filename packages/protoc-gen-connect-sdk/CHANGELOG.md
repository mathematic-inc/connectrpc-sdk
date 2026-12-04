# Changelog

## [0.2.2](https://github.com/mathematic-inc/connectrpc-sdk/compare/v0.2.1...v0.2.2) (2026-12-04)


### Bug Fixes

* **rust:** Compile facades with acronyms, nested messages or clashing names ([#67](https://github.com/mathematic-inc/connectrpc-sdk/issues/67)) ([31e2484](https://github.com/mathematic-inc/connectrpc-sdk/commit/31e2484007269ca6540041be995baa5d4c2010ea))

## [0.2.1](https://github.com/mathematic-inc/connectrpc-sdk/compare/v0.2.0...v0.2.1) (2026-12-03)


### Bug Fixes

* Report the released plugin version ([#65](https://github.com/mathematic-inc/connectrpc-sdk/issues/65)) ([4f6d71d](https://github.com/mathematic-inc/connectrpc-sdk/commit/4f6d71dfb8e656ea18c1ee825f1bedbab274ecfe))
* **rust:** Escape keywords in facade names ([#64](https://github.com/mathematic-inc/connectrpc-sdk/issues/64)) ([d0a9566](https://github.com/mathematic-inc/connectrpc-sdk/commit/d0a9566abbdf56b59eae96ea3d0c37386cfe0437))

## [0.2.0](https://github.com/mathematic-inc/connectrpc-sdk/compare/v0.1.6...v0.2.0) (2026-12-03)


### ⚠ BREAKING CHANGES

* **names:** name the client of a snake_case package in upper camel case ([#62](https://github.com/mathematic-inc/connectrpc-sdk/issues/62))
* **names:** name batch methods without their resource ([#61](https://github.com/mathematic-inc/connectrpc-sdk/issues/61))

### Bug Fixes

* **names:** Name batch methods without their resource ([#61](https://github.com/mathematic-inc/connectrpc-sdk/issues/61)) ([d0c9936](https://github.com/mathematic-inc/connectrpc-sdk/commit/d0c9936c80199d3bfc78f0e43840d7c1a85398c3))
* **names:** Name the client of a snake_case package in upper camel case ([#62](https://github.com/mathematic-inc/connectrpc-sdk/issues/62)) ([2dd143e](https://github.com/mathematic-inc/connectrpc-sdk/commit/2dd143edafc60ef8fb916760dbeee77187251325))

## [0.1.6](https://github.com/mathematic-inc/connectrpc-sdk/compare/v0.1.5...v0.1.6) (2026-11-07)


### Bug Fixes

* **deps:** Update dependencies across the stack ([#51](https://github.com/mathematic-inc/connectrpc-sdk/issues/51)) ([be5720b](https://github.com/mathematic-inc/connectrpc-sdk/commit/be5720bdc9bfa8442deec543ce67b07b09eb8d3c))

## [0.1.5](https://github.com/mathematic-inc/connectrpc-sdk/compare/v0.1.4...v0.1.5) (2026-09-07)

### Bug Fixes

- **rust:** Align generated SDK calls with ConnectRPC 0.9 ([#19](https://github.com/mathematic-inc/connectrpc-sdk/issues/19)) ([2f69a45](https://github.com/mathematic-inc/connectrpc-sdk/commit/2f69a4505885aa2dc0405cd5c14ec4227a1a6b72))

## [0.1.4](https://github.com/mathematic-inc/connectrpc-sdk/compare/v0.1.3...v0.1.4) (2026-08-27)

### Bug Fixes

- **generator:** Remove external project references ([2569ed2](https://github.com/mathematic-inc/connectrpc-sdk/commit/2569ed248e4b44507319d9e065f031bf1bd87c9f))

## [0.1.3](https://github.com/mathematic-inc/connectrpc-sdk/compare/v0.1.2...v0.1.3) (2026-08-27)

### Bug Fixes

- **codegen:** Declare Node engine floor ([#12](https://github.com/mathematic-inc/connectrpc-sdk/issues/12)) ([21054a5](https://github.com/mathematic-inc/connectrpc-sdk/commit/21054a50a22d8d1a10744f058c3cdc62b546f402))

## [0.1.2](https://github.com/mathematic-inc/connectrpc-sdk/compare/v0.1.1...v0.1.2) (2026-08-18)

### Bug Fixes

- **rust:** Generate includable headers and client-streaming methods ([240e6e9](https://github.com/mathematic-inc/connectrpc-sdk/commit/240e6e91b3345cd094b770b3d562755e9115e08b))

## [0.1.1](https://github.com/mathematic-inc/connectrpc-sdk/compare/v0.1.0...v0.1.1) (2026-08-18)

### Features

- Generate namespaced SDKs over ConnectRPC clients ([7b5f6d5](https://github.com/mathematic-inc/connectrpc-sdk/commit/7b5f6d54499732c397181687dfbbc689a15ae214))
- Pluralize namespaces with pluralize ([eb6df80](https://github.com/mathematic-inc/connectrpc-sdk/commit/eb6df808211522d5869a2921ed0dc57a9eb7d277))

### Bug Fixes

- Mark the built plugin executable ([d5dcc00](https://github.com/mathematic-inc/connectrpc-sdk/commit/d5dcc000f70e00b81a836358057bf982342f3f64))
- Point the package at its repository ([9a3d358](https://github.com/mathematic-inc/connectrpc-sdk/commit/9a3d3589a893858219657959a598f9a353fb9622))
