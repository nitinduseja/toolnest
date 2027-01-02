# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.0.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [2.11.2] - 2027-01-02

### Changed

- **Dependency Maintenance & 93%+ Line Coverage Expansion**: Upgraded `dompurify` (`3.5.2` → `3.5.3`) while holding `@types/node` (`24.19.4`) and `typescript` (`6.0.3`), and expanded UI component tests across `Layouts.test.tsx` (`PortalShell`), `SvgPatterns.test.tsx` (`PatternPreviewStage`), `BoxShadowGenerator.test.tsx` (`ShadowPreviewStage`), `ChmodCalculator.test.tsx` (`PermissionMatrix`), `GradientGenerator.test.tsx` (`GradientGenerator`), `SubnetCalculator.test.tsx` (`SubnetCalculatorTool`), `WebhookTester.test.tsx` (`WebhookTesterTool`), `CurlConverter.test.tsx` (`CurlConverterTool`), `ImageCompressorWorkflow.test.tsx` (`CompressionControls`), and `MetaTagPreview.test.tsx` (`SocialPreviews`) — reaching `93.23%` lines / `90.75%` statements / `81.66%` branches / `84.14%` functions across `966` Vitest tests (`187` suites) and `76` Playwright E2E specs with `0` `pnpm audit` advisories, and synced release metadata to `2.11.2`.

## [2.11.1] - 2027-01-01

### Changed

- **Dependency Maintenance**: Upgraded `lucide-react` (`1.96.0` → `1.98.0`) while holding `@types/node` (`24.19.4`) and `typescript` (`6.0.3`); verified `pnpm format:check`, `pnpm lint`, `tsc -b`, `pnpm exec vitest run --coverage --maxWorkers=2`, and `pnpm build` with `0` `pnpm audit` advisories; and bumped release metadata to `2.11.1`.

## [2.11.0] - 2026-12-31

### Added

- **Number Base Converter & Bitwise Calculator (`number-base-converter`)**: Added Toolnest's 61st production tool under `math-converters` (`src/tools/number-base-converter/`), featuring arbitrary-precision `BigInt` conversion across Binary, Octal, Decimal, Hexadecimal, and custom bases `2–36` (supporting `0b`/`0o`/`0x` prefixes, digit separators, and signed values), signed/unsigned two's complement inspection (`8`/`16`/`32`/`64`-bit), an interactive clickable bit visualizer grid, and a full Bitwise Calculator (`AND`, `OR`, `XOR`, `NOT`, `LSH`, `RSH`) with aligned binary comparison and copy controls.
- **Unit, Component & E2E Tests**: Added `numberBaseLogic.test.ts`, `NumberBaseConverter.test.tsx`, and a Playwright E2E workflow in `tests/e2e/more-tools.spec.ts` (`958` Vitest tests across `187` suites, `92.55%` lines / `90.03%` statements / `81.00%` branches / `82.48%` functions, zero `act(...)` warnings, and `76` passing Playwright E2E specs on Desktop Chrome and Mobile Chrome).

### Changed

- **Dynamic Tool Count in PWA Section & Release Sync**: Updated `PwaOfflineSection.tsx` to display `ALL_TOOLS.length` dynamically instead of hardcoded `60`, updated `registry.test.ts`, `directory-filtering.spec.ts`, `pwa-offline.spec.ts`, and `README.md` to reflect `61` tools (`3` in Math & Converters), and bumped release metadata to `2.11.0`.

## [2.10.21] - 2026-12-30

### Security

- **Patched `minimatch` Advisory (`GHSA-p9q2-3w37-w9wr`)**: Added `minimatch: '>=11.0.25'` override in `pnpm-workspace.yaml` to resolve the moderate compile-time CPU DoS advisory across transitive dev dependencies (`0` `pnpm audit` advisories).

### Changed

- **Dependency Maintenance**: Upgraded `js-yaml` (`5.6.1` → `5.6.2`) and `typescript-eslint` (`8.77.0` → `8.79.0`, still requiring `typescript <6.1.0`) while holding `@types/node` (`24.19.4`) and `typescript` (`6.0.3`); verified `pnpm format:check`, `pnpm lint`, `tsc -b`, `pnpm exec vitest run --coverage --maxWorkers=2`, and `pnpm build`; and bumped release metadata to `2.10.21`.

## [2.10.20] - 2026-12-29

### Changed

- **CI Coverage Thresholds & E2E Verification**: Added Vitest V8 coverage regression thresholds in `vite.config.ts` (`lines: 90`, `statements: 88`, `branches: 80`, `functions: 80`), verified `pnpm format:check`, `pnpm lint`, `tsc -b`, `pnpm exec vitest run --coverage --maxWorkers=2` (`950` tests / `185` suites), `pnpm build`, and all `74` Playwright E2E specs on Desktop Chrome and Mobile Chrome with `0` `pnpm audit` advisories, and bumped release metadata to `2.10.20`.

## [2.10.19] - 2026-12-28

### Fixed

- **Test `act(...)` Warning (`DockerComposeConverter.test.tsx`)**: Awaited the async `Copied!` state update after clicking `Copy YAML` so the test completes with zero React `act(...)` warnings.

### Changed

- **90%+ Statement & 82.5%+ Function Coverage Milestone**: Expanded component/workflow tests across `DockerComposeConverter.test.tsx`, `CsvToJson.test.tsx`, `JsonFormatter.test.tsx`, `JwtStudio.test.tsx`, `SvgOptimizer.test.tsx`, `YamlJson.test.tsx`, `CssLayoutBuilder.test.tsx`, `HashGenerator.test.tsx`, `QrGenerator.test.tsx`, `SqlFormatter.test.tsx`, and `JsonToTypescript.test.tsx` — reaching **`92.56%` lines / `90.02%` statements / `80.85%` branches / `82.57%` functions** across `950` Vitest tests (`185` suites) with zero `act(...)` warnings; verified `pnpm format:check`, `pnpm lint`, `tsc -b`, and `pnpm build`; and bumped release metadata to `2.10.19`.

## [2.10.18] - 2026-12-27

### Changed

- **80%+ Branch Coverage Milestone & E2E Verification**: Added [collectionImportLogic.test.ts](src/tools/rest-api-client/collectionImportLogic.test.ts) and expanded branch/function tests across `dockerLogic.test.ts`, `crossToolHandoff.test.ts`, `uaParserLogic.test.ts`, `statsEngine.test.ts`, `base64ImageLogic.test.ts`, `glassmorphismLogic.test.ts`, `keycodeLogic.test.ts`, and `codeImageLogic.test.ts` — reaching **`91.38%` lines / `88.93%` statements / `80.04%` branches / `81.06%` functions** across `939` Vitest tests (`185` suites); verified `pnpm format:check`, `pnpm lint`, `tsc -b`, `pnpm build`, and all `74` Playwright E2E specs on Desktop Chrome and Mobile Chrome with `0` `pnpm audit` advisories; and bumped release metadata to `2.10.18`.

## [2.10.17] - 2026-12-26

### Changed

- **Branch Coverage Expansion & LF Line-Ending Policy**: Added `.gitattributes` (`* text=auto eol=lf` with binary asset exclusions) so `pnpm format:check` passes cleanly on Windows checkouts; expanded branch tests across `securityHeadersLogic.test.ts`, `restApiLogic.test.ts` (`curlLogic`), `ogLogic.test.ts`, `openapiLogic.test.ts`, and `curlLogic.test.ts` (`curlGenerators`) — lifting coverage to **`91.01%` lines / `88.23%` statements / `78.41%` branches / `80.92%` functions** across `928` Vitest tests (`184` suites); verified `pnpm format:check`, `pnpm lint`, `tsc -b`, and `pnpm build`; and bumped release metadata to `2.10.17`.

## [2.10.16] - 2026-12-25

### Changed

- **Dependency Maintenance & `diff` v10 Upgrade**: Upgraded `diff` (`9.0.0` → `10.0.1`), `vite` (`8.4.5` → `8.4.6`), and `lucide-react` (`1.95.0` → `1.96.0`) while holding `@types/node` (`24.19.4`) and `typescript` (`6.0.3`); confirmed `src/tools/text-diff/diffLogic.ts` only uses `diffLines`, `diffWords`, `createPatch`, and `Change` (unaffected by v10 breaking changes); verified `922` Vitest tests across `184` suites (`90.66%` lines / `87.85%` statements / `76.83%` branches / `80.97%` functions) and `74` Playwright E2E specs on Desktop Chrome and Mobile Chrome with `0` `pnpm audit` advisories; and bumped release metadata to `2.10.16`.

## [2.10.15] - 2026-12-24

### Changed

- **Dependency Maintenance, 90%+ Coverage Milestone, Doc Sync & E2E Verification**: Upgraded `@vitejs/plugin-react` (`6.3.1` → `6.4.0`), `lucide-react` (`1.94.0` → `1.95.0`), `globals` (`17.15.0` → `17.15.1`), `vite` (`8.4.4` → `8.4.5`), and `typescript-eslint` (`8.76.0` → `8.77.0`) while holding `@types/node` (`24.19.4`) and `typescript` (`6.0.3`); expanded unit tests in `pwaManager.test.ts`, `ThemeToggle.test.tsx`, `codeGenLogic.test.ts`, and `perspectiveLogic.test.ts` reaching `90.45%` lines / `87.62%` statements / `76.83%` branches / `80.97%` functions across `922` Vitest tests (`184` suites); synced `README.md`, `.ai/PROJECT_MEMORY.md`, and `.ai/SESSION_STATE.md`; verified all `74` Playwright E2E specs pass across Desktop Chrome and Mobile Chrome with `0` `pnpm audit` advisories; and bumped release metadata to `2.10.15`.

## [2.10.14] - 2026-12-22

### Changed

- **Dependency Maintenance & 89.5%+ Coverage Push**: Upgraded `dompurify` (`3.5.1` → `3.5.2`) and `lint-staged` (`17.7.0` → `17.7.1`) while holding `@types/node` (`24.19.4`) and `typescript` (`6.0.3`), verified `codeImageLogic.ts` and `svgGenerator.ts` remain active barrel modules, and expanded tests across `HeroSearchBar.test.tsx`, `ToolCard.test.tsx`, `commandPaletteActions.test.ts`, `PrivacyStorageDashboard.test.tsx`, `KeycodeInspector.test.tsx`, `CssAnimationBuilder.test.tsx`, `ScannerCaptureModals.test.tsx`, `MockDataGenerator.test.tsx`, `JsonFormatter.test.tsx`, `CsvToJson.test.tsx`, `UrlEncoder.test.tsx`, `ChmodCalculator.test.tsx`, `YamlJson.test.tsx`, and `BcryptGenerator.test.tsx` — reaching `89.51%` lines / `86.75%` statements / `76.06%` branches / `80.41%` functions across `914` Vitest tests (`182` suites) and `74` Playwright E2E specs with `0` `pnpm audit` advisories, and synced release metadata to `2.10.14`.

## [2.10.13] - 2026-12-21

### Changed

- **88%+ Coverage Expansion & Shell/Tool Tests**: Expanded and added unit/component tests across `NavigationComponents.test.tsx` (`ResponsiveFloatingNav`), `PwaOfflineSection.test.tsx` (`PwaOfflineSection`), `RestApiClient.test.tsx` (`RestApiClientTool`), `RestApiEditors.test.tsx` (`AssertionsEditor`, `webhookLogic`), `ColorPalette.test.tsx` (`PaletteExportModal`), `CronTimeline.test.tsx` (`ImportCrontabModal`), `CssLayoutBuilder.test.tsx` (`GridControls`), `OpenApiInspector.test.tsx` (`OpenApiEndpointDrawer`), `PdfMergerSplitter.test.tsx` (`PdfMergerSplitterTool`), `BcryptGenerator.test.tsx` (`BcryptBenchmark`), and `FaviconGenerator.test.tsx` (`FaviconGeneratorTool`) while holding `@types/node` (`24.19.4`) and `typescript` (`6.0.3`) — reaching `88.31%` lines / `85.58%` statements / `75.06%` branches across `906` Vitest tests (`182` suites) and `74` Playwright E2E specs with `0` `pnpm audit` advisories, and synced release metadata to `2.10.13`.

## [2.10.12] - 2026-12-20

### Changed

- **Dependency Maintenance & 87%+ Coverage Expansion**: Upgraded `js-yaml` (`5.6.0` → `5.6.1`) while holding `@types/node` (`24.19.4`) and `typescript` (`6.0.3`), added UI component and workflow tests across `rest-api-client` (`RestApiHistoryAndHeaders.test.tsx`), `color-palette` (`HarmonicPaletteGenerator`), `document-scanner` (`DocumentScannerTool`), `password-generator` (`PasswordControls`), `http-status-lookup` (`HeaderCard`), `markdown-exporter` (`MarkdownExportToolbar`), `css-layout-builder` (`FlexControls`), `gradient-generator` (`ColorStopControls`), `open-graph-preview` (`OgConfigForm`), and `markdown-table` (`MarkdownTableTool`) — reaching `87.14%` lines / `84.41%` statements / `74.34%` branches across `896` Vitest tests (`181` suites) and `74` Playwright E2E specs with `0` `pnpm audit` advisories, and synced release metadata to `2.10.12`.

## [2.10.11] - 2026-12-19

### Changed

- **Dependency Maintenance & 85%+ Coverage Expansion**: Upgraded `@playwright/test` (`1.66.0` → `1.66.1`) and `lucide-react` (`1.93.0` → `1.94.0`) while holding `@types/node` (`24.19.4`) and `typescript` (`6.0.3`), added UI component tests across `rest-api-client` (`RestApiCoreViews.test.tsx`), `document-scanner` (`ExportPdfModal`), `base64-image` (`Base64Image.test.tsx`), `data-chart` (`DataPreviewStage`, `DataTableView`), `regex-tester` (`RegexCheatSheet`), `csv-json` (`CsvJsonToolbar`), `cron-timeline` (`TimelineJobsManager`), and `http-status-lookup` (`StatusCodeCard`) — reaching `85.78%` lines / `82.99%` statements / `73.63%` branches across `886` Vitest tests (`180` suites) and `74` Playwright E2E specs with `0` `pnpm audit` advisories, and synced release metadata to `2.10.11`.

## [2.10.10] - 2026-12-18

### Changed

- **Dependency Maintenance & 84%+ Coverage Expansion**: Upgraded `react-router-dom` (`7.18.7` → `7.18.8`) and `lucide-react` (`1.92.0` → `1.93.0`) while holding `@types/node` (`24.19.4`) and `typescript` (`6.0.3`), added unit/UI tests across `qr-generator` (`QrTemplateForms`), `rest-api-client` (`RestApiRunnerAndManager.test.tsx`, `BodyEditor`), `regex-tester` (`RegexReplacePanel`), `data-chart` (`DataImportModal`), `document-scanner` (`ScannerEditorAndHistory.test.tsx`, `edgeDetectionLogic`), `css-animation-builder` (`KeyframeTimeline`), and `color-palette` (`ImagePaletteExtractor`) — reaching `84.19%` lines / `81.50%` statements / `72.09%` branches across `876` Vitest tests (`179` suites) and `74` Playwright E2E specs with `0` `pnpm audit` advisories, and synced release metadata to `2.10.10`.

## [2.10.9] - 2026-12-17

### Changed

- **Dependency Updates & UI Coverage Expansion (`82.31%` Lines)**: Upgraded `vite` (`8.4.3` → `8.4.4`) and `lucide-react` (`1.91.0` → `1.92.0`) while holding `@types/node` (`24.19.4`) and `typescript` (`6.0.3`), added UI component and workflow tests across `image-compressor` (`ImageCompressorWorkflow.test.tsx`), `document-scanner` (`PageThumbnailsStrip`), `box-shadow-generator` (`ShadowLayerCard`), `code-to-image` (`CodePreviewStage`), `rest-api-client` (`RestApiEditors.test.tsx`), `hash-generator` (`HmacHasher`), and `qr-generator` (`QrOptionsPanel`) — reaching `82.31%` lines / `79.58%` statements / `70.59%` branches across `864` Vitest tests (`177` suites) and `74` Playwright E2E specs with `0` `pnpm audit` advisories, and synced release metadata to `2.10.9`.

## [2.10.8] - 2026-12-16

### Fixed

- **REST API Collection Folder Toggle (`CollectionsList.tsx`)**: Fixed `toggleFolder` state inversion so default-expanded collection folders collapse cleanly on the first click (`prev[name] === false`) instead of requiring two clicks.

### Changed

- **Dependency Maintenance, Security Overrides & 80%+ Test Coverage**: Upgraded `papaparse` (`5.7.1` → `5.7.2`), `@types/react` (`19.3.3` → `19.3.4`), `typescript-eslint` (`8.75.0` → `8.76.0`), and `vite` (`8.4.2` → `8.4.3`), added `semver` overrides (`~6.3.2` and `>=7.8.6`) in `pnpm-workspace.yaml` (`0` `pnpm audit` advisories) while holding `@types/node` (`24.19.4`) and `typescript` (`6.0.3`), and added unit/UI tests across `rest-api-client` (`RestApiModals.test.tsx`), `document-scanner` (`scannerHelpers.test.ts`, `ScannerOverlayModals.test.tsx`, `ScannerCaptureModals.test.tsx`), `code-to-image` (`canvasRenderer.test.ts`), `glassmorphism-generator`, `hash-generator`, and `base64-image` — reaching `80.65%` lines / `77.86%` statements / `69.31%` branches across `854` Vitest tests (`175` suites) and `74` Playwright E2E specs, and synced release metadata to `2.10.8`.

## [2.10.7] - 2026-12-15

### Changed

- **DevDependencies Maintenance & IndexedDB/Image-Compressor Coverage**: Upgraded `@types/papaparse` (`5.5.2` → `5.5.3`), `prettier` (`3.10.2` → `3.10.3`), and `jsdom` (`31.2.0` → `31.3.0`) while keeping `@types/node` (`24.19.4`) and `typescript` (`6.0.3`); added IndexedDB persistence tests (`apiStorage.test.ts`, `scannerDb.test.ts`) and expanded `ImageCompressor.test.tsx` (`ImageListTable` + `ImageComparisonModal`) bringing V8 coverage to `75.93%` lines / `73.47%` statements / `65.40%` branches across `833` Vitest tests (`170` suites) and `74` Playwright E2E specs (`0` `pnpm audit` advisories), and synced release metadata to `2.10.7`.

## [2.10.6] - 2026-12-14

### Changed

- **Dependency Updates & Coverage Expansion**: Upgraded `js-yaml` (`5.5.1` → `5.6.0`), `lucide-react` (`1.89.0` → `1.91.0`), `@testing-library/user-event` (`14.6.14` → `14.6.15`), `postcss` (`8.5.34` → `8.5.35`), `@playwright/test` (`1.65.2` → `1.66.0`), `eslint` (`10.16.0` → `10.17.0`), and `jsdom` (`31.0.1` → `31.2.0`) while holding `typescript` (`6.0.3`) and `@types/node` (`24.19.4`); expanded unit/component coverage across `faviconLogic`, `compressorLogic`, `SettingsPage`, and `document-scanner` (`828` Vitest tests across `168` suites, `74.43%` lines / `71.93%` statements / `64.73%` branches V8 coverage, `74` Playwright E2E specs, `0` `pnpm audit` advisories), and synced release metadata to `2.10.6`.

## [2.10.5] - 2026-12-10

### Added

- **Client-Side PDF Compression (`pdf-merger-splitter`)**: Added a `Compress PDF` mode powered by `pdfCompressLogic.ts` and `PdfCompressView.tsx`, supporting `Lossless Structure` (object-stream packing, orphan pruning via page repacking, max-level `fflate` `zlibSync` re-deflation), `Balanced` (`150 DPI / 72% JPEG`), and `Maximum` (`96 DPI / 48% JPEG`) presets, optional metadata stripping and interactive AcroForm flattening, size-regression fallback protection, and updated tool discovery metadata in `src/registry/advanced-tools.ts` plus `pdfLogic.ts` shared helpers (`formatPdfBytes`, `downloadPdfBytes`).
- **Expanded Unit & E2E Coverage**: Added dedicated unit/component suites for `useGlobalShortcuts`, `pwaManager`, `requestExecutorLogic`, `pdfCompressLogic`, and `PdfDropZone`/`PdfMergeView`/`PdfSplitRotateView`/`PdfCompressView`, plus a Playwright PDF compression workflow test (`822` Vitest tests across `168` suites, `72.91%` lines / `70.54%` statements / `64.03%` branches V8 coverage, `74` Playwright E2E specs).

### Changed

- **Dependencies & Release Sync**: Upgraded `lucide-react` (`1.88.0` → `1.89.0`) and `vite` (`8.4.1` → `8.4.2`) with `0` `pnpm audit` advisories, and bumped release metadata to `2.10.5`.

## [2.10.4] - 2026-12-09

### Changed

- **CI Node 24 LTS & Dependency Maintenance**: Updated `.github/workflows/ci.yml` (`validate` and `e2e` jobs) from Node `22` to Node `24` LTS alongside `@types/node` (`24.19.4`), upgraded `fflate` (`0.8.4`), `js-yaml` (`5.5.1`), `lint-staged` (`17.7.0`), and `typescript-eslint` (`8.75.0`), held `typescript` at `6.0.3` until `typescript-eslint` supports TypeScript `7.x`, verified `166` Vitest suites (`812` tests, `71.27%` lines / `69.06%` statements V8 coverage), `72` Playwright E2E specs, `0` peer dependency issues, and `0` `pnpm audit` advisories, and bumped release version metadata (`package.json`, `vite.config.ts`, `SettingsPage.tsx`) to `2.10.4`.

## [2.10.3] - 2026-12-08

### Fixed

- **Recent Activity Dot Synchronization**: Updated `useRecentTools.ts` to broadcast same-tab `toolnest:recent-tools-updated` events, read latest `localStorage` state before mutating, remove `toolnest_recent_tools` when cleared, and clear React state on `StorageEvent` removals (`newValue: null`) so clearing history immediately removes the `Recent` dot indicator in `DesktopFloatingNav.tsx`.
- **Command Palette E2E Stability**: Hardened `tests/e2e/app.spec.ts` and `tests/e2e/advanced-workflows.spec.ts` by waiting for page hydration, focusing before dispatching `Control+KeyK` inside `toPass()`, and using role/placeholder Playwright locators.

### Changed

- **Dependencies & Release Coverage**: Upgraded `lucide-react` to `1.88.0`, added regression coverage in `useRecentTools.test.ts` and `NavigationComponents.test.tsx` (`166` Vitest suites, `812` tests, `71.27%` lines / `69.07%` statements V8 coverage), and updated `package.json`, `vite.config.ts` precache manifest version, `.ai/SESSION_STATE.md`, and Settings version display to `2.10.3`.

## [2.10.2] - 2026-12-06

### Fixed

- **Command Palette Search Scroll Reset**: Attached `listRef` to `Command.List` in `CommandPalette.tsx` to anchor `scrollTop` to `0` on open, search query updates, and tab switches so results always start at the top, and ordered `Command.Item` values with tool/category names first in `CommandPaletteItem.tsx` for cleaner prefix ranking.
- **Desktop PWA Header Theme Consistency**: Synchronized `<meta name="theme-color">` and `document.documentElement.style.colorScheme` in both [ThemeProvider.tsx](src/features/theme/ThemeProvider.tsx) and the synchronous boot script in `index.html` (`#ffffff` in Light mode, `#121318` in Dark mode), fixed JSON-serialized `toolnest_theme` parsing before first paint, and updated `public/site.webmanifest` (`theme_color: "#121318"` instead of `#6366f1`, added `id`, `scope`, `categories`, and split `512x512` `any` and `maskable` icons).
- **Service Worker & PWA Lifecycle Review (`sw.js`, `pwaManager.ts`, `usePwaInstall.ts`, `PwaOfflineSection.tsx`)**: Scoped `public/sw.js` (`toolnest-v5`) `fetch` handling strictly to same-origin requests and Google Fonts (keeping external API/DNS calls network-only and bypassing `/sw.js` + `/precache-manifest.json`), gated `skipWaiting()` inside `install` to first-time installs so deployed updates wait cleanly for user reload confirmation, pruned stale `/assets/` chunks from Cache Storage during precache warming, unified `usePwaInstall` onto `pwaManager` (`usePwa()`), attached `beforeinstallprompt` listeners regardless of SW availability, added standalone install detection + visibility update checks, and added Settings controls for `Installed App` and waiting updates.

### Changed

- **Vite 8 Native Config, CI Mobile Chrome & Moderate-Coverage Tests**: Switched `build.rollupOptions` to `build.rolldownOptions` in `vite.config.ts`, enabled both Desktop Chromium and `Mobile Chrome` E2E execution in `.github/workflows/ci.yml`, and expanded unit/component tests for `CommandPalette`, `ThemeToggle`, `pwaManager`, `usePwaInstall`, `YamlJson`, `TimestampConverter`, `UuidGenerator`, `SubnetCalculator` (`SubnetDetailsCard`), `UserAgentParser`, and `SvgToJsx` (`166` Vitest suites, `810` tests, `71.23%` lines / `69.02%` statements V8 coverage, `72` Playwright E2E specs).
- Updated `package.json`, `vite.config.ts` precache manifest version, `.ai/SESSION_STATE.md`, and Settings version display to `2.10.2`.

## [2.10.1] - 2026-12-05

### Added

- **Expanded Interactive UI Test Coverage**: Added component interaction tests covering `QueryParamsTable` & `UrlComponentsCard` (`UrlParser.test.tsx`), `SvgControls`, `SvgPreviewStage` & `SvgBatchOptimizer` (`SvgOptimizer.test.tsx`), `PatternControls` (`SvgPatterns.test.tsx`), `VlsmPlanner` (`SubnetCalculator.test.tsx`), and `DiffToolbar` (`TextDiff.test.tsx`), lifting total suite coverage to `166` Vitest suites, `803` tests, and `70.52%` lines (`68.36%` statements).

### Changed

- **Pure CSS-First Tailwind v4 Migration & Class Sorting**: Inlined `@theme` and `@theme inline` tokens into `src/styles/globals.css`, removed `tailwind.config.js`, and enabled `prettier-plugin-tailwindcss` in `.prettierrc` with `tailwindStylesheet` pointing to `./src/styles/globals.css`.
- **CI TypeScript Check Fix**: Updated `.github/workflows/ci.yml` to run `pnpm exec tsc -b` instead of `pnpm exec tsc --noEmit` so referenced configs (`tsconfig.app.json` and `tsconfig.node.json`) are properly type-checked in the dedicated CI step.
- **Package & Tooling Updates (`pnpm audit`: 0 vulnerabilities)**: Updated `dompurify` (`3.5.1`), `lucide-react` (`1.87.0`), `prettier` (`3.10.2`), and `lint-staged` (`17.6.3`).
- Updated `package.json`, `vite.config.ts` precache manifest version, `.ai/SESSION_STATE.md`, and Settings version display to `2.10.1`.

## [2.10.0] - 2026-12-04

### Added

- **Registry, PWA, Privacy & Navigation Unit/Component Tests**: Added test suites for `src/registry/validation.ts` (`validation.test.ts`), `src/lib/pwa/usePwaInstall.ts` (`usePwaInstall.test.ts`), and `src/features/privacy-dashboard/PrivacyStorageDashboard.tsx` (`PrivacyStorageDashboard.test.tsx`), plus expanded `NavigationComponents.test.tsx` to cover `TabletFloatingNav` (`166` Vitest suites, `799` tests, `69.61%` lines / `67.46%` statements V8 coverage).

### Changed

- **Toolchain Modernization (Vite 8, Tailwind CSS v4, ESLint 10, TypeScript 6, jsdom 31, diff 9)**:
  - Upgraded runtime/tooling dependencies (`diff` `9.0.0`, `vite` `8.4.1`, `@vitejs/plugin-react` `6.3.1`, `tailwindcss` `4.3.5`, `@tailwindcss/postcss` `4.3.5`, `prettier-plugin-tailwindcss` `0.8.1`, `typescript` `6.0.3`, `eslint` `10.16.0`, `@eslint/js` `10.0.1`, `eslint-plugin-react-hooks` `7.1.1`, `eslint-plugin-react-refresh` `0.5.8`, `globals` `17.15.0`, `jsdom` `31.0.1`) and removed `autoprefixer`.
  - Migrated `postcss.config.js` and `src/styles/globals.css` to Tailwind CSS v4 (`@import 'tailwindcss'`, `@config`, and `@custom-variant dark`), updated `vite.config.ts` (`manualChunks` function for Rolldown and `import.meta.dirname`), and modernized `tsconfig.app.json` (`paths` without deprecated `baseUrl`) plus strict `Uint8Array` `BlobPart` handling across download, favicon, and PDF helpers.
  - Resolved all 38 ESLint 10 / React Hooks v7 compiler diagnostics across tool modules and layout components using derived state (`useMemo`), lazy state initializers, callback refs, and microtask-scheduled async effects.
- **Dynamic Homepage Bento Count & Segment Accessibility**: Replaced the hardcoded `"36 tools"` string in `ArchitectureBentoSection.tsx` with dynamic `ALL_TOOLS.length`, and added descriptive `aria-label` attributes to interactive `CronParser` field cards.
- Updated `package.json`, `vite.config.ts` precache manifest version, `.ai/SESSION_STATE.md`, and Settings version display to `2.10.0`.

## [2.9.3] - 2026-12-03

### Added

- **Feature & Navigation UI Tests**: Added unit/component test suites for `WorkspaceModal`, `SplitPaneContainer`, `DraggableFavoriteGrid`, `ShortcutsModal`, `CategoryQuickSheet`, and `DesktopFloatingNav`, plus expanded `SettingsPage` backup export coverage (`163` Vitest suites, `794` tests, `69.58%` lines V8 coverage).
- **Extended Standalone Tool E2E Coverage**: Added `tests/e2e/more-tools.spec.ts` covering `csv-json`, `sql-formatter`, `jwt-decoder`, `hash-generator`, `curl-converter`, and `unit-converter` (`72` passing Playwright E2E specs across Desktop Chromium and Mobile Chrome).

### Changed

- **Dynamic Category Drawer Count Fix**: Replaced the hardcoded `"Browse all 36 tools across 12 disciplines"` string in `CategoryQuickSheet.tsx` with dynamic `ALL_TOOLS.length` and `CATEGORIES.length` counts.
- **Dependency Hygiene & Safe Updates**: Removed deprecated stub type packages `@types/bcryptjs` and `@types/dompurify`, updated minor/patch packages (`dompurify` `3.5.0`, `lucide-react` `1.86.0`, `papaparse` `5.7.1`, `tailwind-merge` `3.7.3`, `@playwright/test` `1.65.2`, `prettier` `3.10.1`, `@types/react` `19.3.3`), and verified `0` known vulnerabilities in `pnpm audit`.
- Updated `package.json`, `vite.config.ts` precache manifest version, `.ai/SESSION_STATE.md`, and Settings version display to `2.9.3`.

## [2.9.2] - 2026-12-02

### Added

- **Complete UI Component Test Coverage Across All 60 Tools**: Added React component test suites (`.test.tsx`) for the remaining 25 tools (`base64`, `color-converter`, `cron-parser`, `csv-json`, `curl-converter`, `document-scanner`, `favicon-generator`, `glassmorphism-generator`, `hash-generator`, `html-css-beautifier`, `http-status-lookup`, `image-compressor`, `json-to-typescript`, `jwt-decoder`, `lorem-generator`, `markdown-previewer`, `markdown-table`, `mock-data-generator`, `password-generator`, `pdf-merger-splitter`, `qr-generator`, `regex-tester`, `rest-api-client`, `sql-formatter`, `unit-converter`).
- **App Entry, Router, Page, Layout, Hook & Utility Tests**: Added unit/component suites for `App`, `ToolRouteWrapper`, all 7 route pages (`HomePage`, `AllToolsPage`, `CategoryPage`, `FavoritesPage`, `RecentPage`, `SettingsPage`, `NotFoundPage`), `PortalShell`, `StandaloneToolLayout`, `useRecentTools`, and `src/lib/` helpers (`clipboard`, `downloads`, `storage`), bringing the suite to `158` test files (`787` tests, `68.82%` lines / `66.72%` statements AST-based V8 coverage on Vitest 5).
- **Expanded Core Tool E2E Workflows**: Added Playwright E2E coverage in `tests/e2e/tools-workflows.spec.ts` for `Base64Tool`, `RegexTesterTool`, `ColorConverterTool`, and `PasswordGeneratorTool` (`60` passing E2E specs across Desktop Chromium and Mobile Chrome).

### Changed

- **Security & Tooling Upgrades (`pnpm audit`: 0 vulnerabilities)**: Upgraded `diff` (`8.0.4`, removing deprecated `@types/diff`), `react-router-dom` (`7.18.7`), `vitest` & `@vitest/coverage-v8` (`5.1.2`), `@testing-library/jest-dom` (`8.0.0`, switching `tests/setup.ts` to `@testing-library/jest-dom/vitest`), and `typescript-eslint` (`8.74.0`), plus `cross-spawn` & `ws` overrides in `pnpm-workspace.yaml`.
- **3-30-300 Modularity Refactor**: Trimmed all source files strictly under 300 lines by extracting `chmodPresetData.ts`, `JwtSignatureVerifier.tsx`, `regexVisualizerData.ts`, and compacting `advanced-tools.ts`.
- Updated `vite.config.ts` (`precache-manifest.json` version `2.9.2`, Vitest 5 top-level `execArgv`), `.ai/SESSION_STATE.md`, and Settings version display to `2.9.2`.

## [2.9.1] - 2026-11-29

### Added

- **Production PWA Offline E2E Spec (`pwa-offline.spec.ts`)**: Automated browser verification serving the production `dist/` bundle to verify service worker registration, `/precache-manifest.json` chunk warming, offline status banner, and offline route navigation (`setOffline(true)`).
- **Expanded Component Test Coverage (14 New Tool UI Suites)**: Added `.test.tsx` component tests across Batch 3 studio tools (`css-animation-builder`, `json-yaml-diff`, `meta-tag-preview`, `webhook-tester`) and core utilities (`svg-optimizer`, `subnet-calculator`, `url-parser`, `base64-image`, `yaml-json`, `svg-to-jsx`, `json-formatter`, `uuid-generator`, `timestamp-converter`, `url-encoder`).
- **CI Workflow E2E & Coverage**: Updated `.github/workflows/ci.yml` to run `pnpm test:coverage` in `validate` and execute the Chromium Playwright E2E suite (including production build for PWA offline tests) in a dedicated `e2e` job, alongside `.prettierignore`.

### Fixed

- Silenced Node >= 25 `--localstorage-file` experimental worker warnings cleanly via conditional `execArgv` in `vite.config.ts` and cleaned up React `act(...)` warnings in component tests.

## [2.9.0] - 2026-11-26

### Added

- **60 Tools Milestone (Batch 3 Studio Tools)**:
  - **CSS Keyframes & Animation Builder (`css-animation-builder`)**: Visual keyframe timeline, easing controls, live preview stage, and pure CSS / Tailwind export.
  - **JSON / YAML Structural Diff & Patch (`json-yaml-diff`)**: Semantic structural comparison across JSON and YAML with RFC 6902 JSON Patch export.
  - **Open Graph & SEO Meta Tag Studio (`meta-tag-preview`)**: Complete HTML meta tag generation with Google SERP, Twitter/X, LinkedIn, and Discord live card previews.
  - **Webhook Payload Generator & Signer (`webhook-tester`)**: Simulated webhook templates (GitHub, Stripe, Shopify, Slack) with Web Crypto HMAC-SHA256 signing and cURL generator.
- **Multi-Tool Workspaces & Interactive Split Resizing**:
  - Curated dual-pane workspace presets, custom saved session persistence (`localStorage`), and `?split=` URL loading.
  - Draggable and keyboard-accessible split-pane separator (`25%`–`75%`) with quick `30/70`, `50/50`, and `70/30` presets and ratio persistence.
- **Drag-to-Reorder Favorites & Home Dashboard Pinned Bar**:
  - Drag-and-drop and arrow-button reordering for pinned favorite utilities on both the Home dashboard and `/favorites` with real-time same-tab state synchronization.
- **Local Privacy & Storage Inspector**:
  - Live Settings dashboard auditing `localStorage` key byte sizes, IndexedDB record counts (Document Scanner and REST API Client), Cache Storage buckets, and one-click granular or full purge controls.
- **Full-Offline PWA Pre-caching & Command Palette Quick Actions**:
  - Build-generated `precache-manifest.json` warmed by `sw.js` plus an on-demand **"Cache All 60 Tools Offline"** control in Settings.
  - Direct Command Palette quick actions (`Copy New UUIDv4`, theme toggling, workspace preset launches, and history clearing).
  - Multi-file batch drag-and-drop & `.zip` archive download in SVG Optimizer and batch image encoding in Base64 Image Studio.
- **Expanded E2E Coverage**: Added `advanced-workflows.spec.ts` covering split resizing, favorites reordering, Privacy Inspector purging, cross-tool handoffs, multi-file SVG batching, Command Palette actions, and Batch 3 tools.

## [2.8.0] - 2026-11-10

### Added

- **56 Tools Milestone**: Toolnest now includes 56 privacy-preserving, client-side tools across 12 canonical categories.
- **Data Pivot & Chart Visualizer (`data-chart`)**:
  - In-browser CSV and JSON tabular explorer with interactive data table, sorting, column filtering, search, and pagination.
  - Pure SVG client-side chart generator supporting Bar (column), Line, Area, and Donut (pie) charts with zero external chart library dependencies.
  - Real-time column metrics and summary statistics: Count, Sum, Mean (Average), Median, Min, Max, and Standard Deviation (σ).
  - Flexible aggregation groupings (Sum, Average, Count, Min, Max) by any categorical dimension.
  - Multi-palette themes (Indigo, Emerald, Amber, Sunset, Cyber) and SVG / PNG (2x retina) download actions.
  - 17 unit and component tests passing.
- **Crontab Timeline & Execution Visualizer (`cron-timeline`)**:
  - Interactive multi-cron schedule manager with individual enable/disable toggles, custom color coding, and humanized POSIX explanations.
  - 24-hour and 7-day Gantt execution timeline with interactive run nodes, exact timestamps, and relative countdown tags.
  - 24-hour load heatmap displaying hourly execution density and peak windows.
  - Automated collision and concurrency detection alerting when multiple jobs fire at the exact same minute.
  - Multi-timezone support (Local, UTC, EST/EDT, PST/PDT, GMT/BST, CET, JST, IST, AEST).
  - Production presets (E-commerce Backend Ops, Data Warehouse ETL, DevOps System Maintenance).
  - Bidirectional crontab format import (`crontab -l`) and export with one-click clipboard copy.
  - 18 unit and component tests passing.
- **Code Screenshot & Card Studio (`code-to-image`)**:
  - Presentation-ready code snippet card studio (similar to Carbon/Ray.so) running 100% client-side.
  - Multi-theme syntax highlighting: Dracula, One Dark, Nord, Monokai, GitHub Dark, and GitHub Light.
  - Window frame options: macOS traffic lights, Windows controls, Minimal bar, or None with custom editable title.
  - Curated gradient backgrounds (Sunset, Neon, Ocean, Aurora, Midnight, Peach, Transparent) plus customizable padding, card border radius, font size, and line numbers toggle.
  - 1-click curated style presets (Social Card, Terminal Classic, Clean Minimalist, Cyber Glow, Warm Sunset).
  - High-resolution SVG generation, offscreen canvas PNG rendering (2x retina scale), and instant clipboard copying (`Copy PNG`, `Copy SVG`).
  - 15 unit and component tests passing.
- **SVG Pattern & Background Generator (`svg-patterns`)**:
  - Repeatable SVG pattern designer supporting Polka Dots, Grid, Isometric 3D, Chevron / Herringbone, Diagonals, Hexagons, and Circuit PCB.
  - Granular pattern controls for scale, stroke width, opacity, foreground color, and background color with transparency toggle.
  - Interactive live repeating canvas with UI mockup overlay card toggle.
  - Export to CSS `background-image`, pure SVG code, SVG Data URIs, and Tailwind CSS arbitrary classes.
  - 13 unit and component tests passing.
- **JWT Studio & Signature Debugger (`jwt-studio`)**:
  - Interactive JSON Web Token studio for creating, signing, and debugging JWTs.
  - Algorithms supported: `HS256`, `HS384`, `HS512`, and `none` using Web Crypto Subtle API.
  - Header and Payload JSON editors with quick expiry helpers (+15m, +1h, +24h, +7d).
  - 3-part color-coded token breakdown (Header in red, Payload in purple, Signature in cyan) with copy buttons.
  - Real-time cryptographic signature verification and expiration status detection.
  - 12 unit and component tests passing.
- **Security Headers & CSP Builder (`security-headers`)**:
  - Interactive configuration studio for modern HTTP security headers: Content-Security-Policy (CSP), Strict-Transport-Security (HSTS), X-Frame-Options, and X-Content-Type-Options.
  - Automated security audit scoring (A+, A, B, C, F) with warnings for insecure directives (such as `'unsafe-inline'` and `'unsafe-eval'`).
  - One-click configuration export for Nginx, Apache `.htaccess`, Netlify `_headers`, Cloudflare Workers, and raw HTTP response headers.
  - 11 unit and component tests passing.
- **UI & Discoverability Enhancements**:
  - Quick Feature Filter Pills on `AllToolsPage` allowing one-click filtering by "All Tools (53)", "⚡ Offline Ready", and "✨ New in v2.8".
  - Dynamic `New` badge on tool cards highlighting newly published tools in the directory.
- **Documentation & E2E Testing Suite**:
  - Updated comprehensive `README.md` showcasing the complete 53-tool suite grouped across 12 canonical categories with badge counts, modern feature matrix, and deployment guide.
  - Expanded Playwright E2E browser tests: added `tools-workflows.spec.ts` (SVG Patterns, JWT Studio, Security Headers, Docker Compose) and `directory-filtering.spec.ts` (count badges, feature pills, search query filters).
  - All 28 Playwright E2E tests passing across desktop and mobile viewports.

## [2.7.0] - 2026-11-09

### Added

- **CSS Gradient & Mesh Studio (`gradient-generator`)**:
  - Interactive multi-stop linear, radial, and conic gradient designer.
  - Multi-stop color controls with hex input, position sliders, dynamic add/remove up to 8 stops.
  - Angle controls with quick +45° nudges for linear/conic, and radial geometry options (circle, ellipse).
  - Multi-aspect live canvas (Card, Banner, Square) and randomizer generator.
  - Export to standard CSS, Tailwind CSS arbitrary classes, and CSS custom property blocks.
  - 15 unit and component tests passing.
- **SQL DDL to TypeScript / Zod / Prisma Converter (`sql-to-schema`)**:
  - Pure client-side SQL `CREATE TABLE` DDL parser handling identifiers, primary keys, nullability flags, and data types across Postgres, MySQL, and SQLite.
  - Code generators for strongly-typed TypeScript interfaces, Zod validation schemas (`z.object`), and Prisma models (`model`).
  - Preloaded schema templates (Users & Authentication, E-commerce Products & Orders).
  - 14 unit and component tests passing.
- **DNS over HTTPS (DoH) Inspector (`dns-lookup`)**:
  - Query live DNS records directly from browser memory via standard public DoH endpoints (Cloudflare and Google).
  - Record type filters for `A`, `AAAA`, `CNAME`, `MX`, `TXT`, `NS`, `SOA`, and `CAA`.
  - Human-friendly TTL formatting, formatted answers table, and raw JSON response inspector.
  - 13 unit and component tests passing.
- **Markdown to PDF & Printable HTML Exporter (`markdown-exporter`)**:
  - Client-side Markdown publishing studio with themes (Modern Sans, Academic Serif, Minimal Clean, Compact Mono).
  - Print stylesheet engine with `@page` sizing (A4, Letter), orientation (portrait, landscape), and optional cover page generation.
  - One-click browser print / PDF export, standalone offline HTML file download, and full HTML copying.
  - 13 unit and component tests passing.

## [2.6.0] - 2026-11-08

### Added

- **Meta Tags & Open Graph (OG) Previewer (`open-graph-preview`)**:
  - Live, real-time social card preview tabs for Google SERP, Twitter / X (Summary Large Image & Summary), Facebook feed, LinkedIn feed, Discord rich embed, and Slack message attachment.
  - Form controls with real-time SEO character length health meters for Page Title (30-60 chars) and Description (50-160 chars).
  - Local image file upload previewing graphics via client-side FileReader Data URIs.
  - Complete HTML `<head>` snippet generator including standard meta, canonical, Open Graph (`og:`), Twitter (`twitter:`), and JSON-LD Schema.org structured data.
  - 12 unit and component tests passing.
- **CSS Flexbox & Grid Playground (`css-layout-builder`)**:
  - Interactive multi-mode visual canvas for modern CSS Flexbox and CSS Grid layout design.
  - Flexbox mode with controls for flex-direction, justify-content, align-items, flex-wrap, and gap.
  - Grid mode with controls for columns, gap, justify-items, and align-items.
  - Interactive canvas item manager with dynamic item insertion, removal, and sizing.
  - Instant code generator exporting pure CSS and Tailwind utility classes.
  - 9 unit and component tests passing.
- **Bcrypt & Password Hash Studio (`bcrypt-generator`)**:
  - Pure client-side salted bcrypt password hashing and verification powered by `bcryptjs`.
  - Configurable cost factor / rounds (4 to 12) with security level indicators.
  - Candidate credential verifier testing plain text passwords against existing `$2a$` and `$2b$` hashes with instant match/mismatch status and algorithm/salt inspector.
  - Work factor CPU benchmark comparing computation duration and iterations ($2^N$).
  - 9 unit and component tests passing.
- **OpenAPI / Swagger Spec Inspector (`openapi-inspector`)**:
  - 100% offline OpenAPI 3.0 & Swagger 2.0 parser supporting both YAML and JSON syntax via `js-yaml`.
  - Filterable endpoints browser by path, tag, and HTTP method badges (GET, POST, PUT, DELETE, PATCH).
  - Interactive parameter schema inspector (query, path, header, required).
  - Realistic mock JSON response generator synthesizing dummy payloads based on schema types and formats (email, uuid, date-time, uri, arrays, objects).
  - Ready-to-use cURL command generator with copy button.
  - 7 unit and component tests passing.

## [2.5.0] - 2026-11-07

### Added

- **Docker Run to Compose Converter (`docker-compose-converter`)**:
  - Transform complex CLI `docker run` commands into clean, formatted `docker-compose.yml` configurations.
  - Automatically parses ports (`-p`, `--publish`), volumes & binds (`-v`, `--volume`), environment variables (`-e`, `--env`, `--env-file`), container names (`--name`), network modes (`--network`), restart policies (`--restart`), working directories (`-w`), user context (`-u`), privileged flags (`--privileged`), and entrypoint arguments.
  - Interactive presets for Nginx Web Server, PostgreSQL DB, Redis Cache, and Node.js Microservice.
  - One-click copy, download as `.yml`, and parsed metadata attribute chips.
- **Keycode & Keyboard Event Inspector (`keycode-inspector`)**:
  - Full-screen interactive keyboard diagnostic stage capturing physical key events in real-time.
  - Large hero display of JavaScript `event.keyCode` / `event.which`, `event.key`, `event.code`, location descriptions (Standard, Left, Right, Numpad), and active modifier flags (Ctrl, Alt, Shift, Meta, Repeat).
  - Virtual interactive keypad enabling mobile/touch users to simulate keypress events without a physical keyboard.
  - Event listener code generator for React (TypeScript), Vanilla JS, and keyboard shortcut conditional guards.
  - Interactive history drawer with recent keystrokes, event timestamps, and re-inspection.
- **User-Agent & Client Hints Parser (`user-agent-parser`)**:
  - 100% client-side deterministic User-Agent and Client Hints analyzer.
  - Deconstructs browser (Chrome, Safari, Firefox, Edge, Samsung Internet, Opera), major and minor version numbers, rendering engine (Blink, WebKit, Gecko), operating system (Windows 11/10, macOS, iOS, Android, Linux), device form factor (Desktop, Mobile, Tablet, Bot), and CPU architecture (x86_64, arm64, arm).
  - Search engine bot & crawler detection with dedicated advisory banners (Googlebot, Bingbot, DuckDuckBot, Baiduspider, YandexBot, Twitterbot).
  - One-click "Detect My Browser" button, device presets, and JSON export.
- **CSS Box Shadow & Glow Generator (`box-shadow-generator`)**:
  - Interactive multi-layer box shadow and neon glow studio.
  - Individual layer controls for X offset, Y offset, blur radius, spread, hex color, opacity percentage, inset toggle, and layer visibility.
  - Multi-backdrop interactive preview stage (Light, Slate, Dark Obsidian, Gradient) with customizable preview card radius and surface color.
  - Curated presets: Soft Elevation, Floating 3D, Neon Cyberpunk, Sharp Retro, and Inner Inset.
  - Instant code generator exporting to standard CSS (`box-shadow:`), Tailwind CSS arbitrary classes (`shadow-[...]`), and CSS custom variables (`--custom-box-shadow`).
- **Tool Registry Expansion**:
  - Created modular `src/registry/studio-tools.ts` adhering strictly to the 3-30-300 lines limit rule.

## [2.4.0] - 2026-11-06

### Added

- **Color Palette & Contrast Studio (`color-palette`)**:
  - 100% client-side HTML5 Canvas pixel quantization and color extraction from uploaded images (`.png`, `.jpg`, `.webp`, `.svg`).
  - Configurable palette sizing (4, 6, 8, 10 colors) with percentage usage calculation and color distance deduplication.
  - Interactive harmonic palette generator: Complementary (180°), Analogous (±30°), Triadic (120°), Tetradic (90°), Split-Complementary, and Monochromatic shades/tints.
  - WCAG 2.1 contrast ratio calculations with real-time AA / AAA compliance rating against light and dark backgrounds.
  - Export modal supporting CSS custom properties (`:root`), Tailwind CSS theme config, JSON, and SVG swatch download.
  - 16 dedicated unit and component tests.
- **RegEx Visualizer & Syntax Explainer (`regex-tester`)**:
  - Interactive Syntax Visualizer tab rendering an end-to-end token flow rail for regular expressions.
  - Grammatical token decomposition: Anchors (`^`, `$`, `\b`), Character Sets (`[...]`, `[^...]`), Escaped classes (`\d`, `\w`, `\s`), Quantifiers (`+`, `*`, `?`, `{n,m}`), Groups (capturing, non-capturing, lookaheads), and Alternations (`|`).
  - Interactive Token Breakdown table and selected token inspector card with plain-English descriptions.
  - Regex Quick Reference & Cheat Sheet drawer with one-click token insertion and clipboard copy.
- **Diff Checker Enhancements (`text-diff`)**:
  - Word-level intra-line diff highlighting for modified rows in side-by-side view.
  - One-click "Swap Texts" button to invert original and modified inputs.
  - Direct file upload support for both original and modified panes.
  - Downloadable git-compatible `.patch` / `.diff` unified export file.
  - Collapse unchanged lines toggle to fold long identical code blocks into expandable markers.
  - Extracted modular `DiffToolbar` and added dedicated component tests.

## [2.3.0] - 2026-11-05

### Added

- **Chmod / Linux Permissions Calculator (`chmod-calculator`)**:
  - Full-screen standalone tool for calculating octal permissions, symbolic flags (`rwxrwxrwx`), and generating POSIX terminal commands.
  - Interactive 3-role permission matrix: Owner (`u`), Group (`g`), and Others (`o`) with individual Read (`4`), Write (`2`), and Execute (`1`) toggles and live role octals.
  - Special Linux permissions support: Setuid (`4000`), Setgid (`2000`), and Sticky Bit (`1000`) with POSIX symbolic notation rendering (`s`, `S`, `t`, `T`).
  - File vs Directory mode toggle (`-` vs `d`).
  - Direct 2-way synchronized interactive input fields for typing octal numbers (e.g. `755`, `1777`) or symbolic strings (e.g. `-rwxr-xr-x`, `drwxrwxrwt`).
  - Linux permission presets: Standard File (`644`), Standard Executable/Directory (`755`), SSH Key / Private File (`600`), Private Folder (`700`), Read-Only Sensitive File (`400`), Group Shared File (`664`), Group Shared Dir (`775`), Sticky Temp Dir (`1777`), and Public Access (`777`).
  - Terminal Command Generator with modifiers: Recursive (`-R`), Verbose (`-v`), Changes only (`-c`), Silent (`-f`), `sudo` prefix, and bulk tree `find` commands.
  - Real-time Permission Explanation and Security Advisory audit: automated detection of world-writable hazards, dangerous 777 exposure, and setuid privilege escalation warnings.
  - 100% offline client-side calculation with zero network dependencies.
  - Added 23 unit and component tests (18 in `chmodLogic.test.ts`, 5 in `ChmodCalculator.test.tsx`). Total test suite expanded to 348 tests across 50 test files.

## [2.2.0] - 2026-11-04

### Changed

- **Mobile Bottom Navigation Overhaul**:
  - Replaced the direct Favorites tab in `MobileFloatingNav` with a `More` (three-dot) menu icon opening a floating popover menu with direct links to both Favorites and Recent Tools, including real-time item count badges.
  - Elevated the center Search button (`-mt-5 -translate-y-1`) with a floating button appearance, primary gradient, and tactile glow ring.
  - Added click-outside and Escape key dismissal for full accessibility across mobile viewports.
- **Standalone Tool Header Mobile Responsiveness**:
  - Optimized `StandaloneToolHeader` layout for mobile screens:
    - Added a compact mobile search icon button, keeping the Command Palette accessible without cluttering the screen width.
    - Streamlined mobile header controls by keeping essential actions (Hub, Tool Identity, Search, Favorites, and Theme Toggle) and hiding desktop-specific controls (Split View, Fullscreen, Shortcuts) on narrow screens.
    - Applied responsive max-width truncation to tool titles, preventing line-wrapping and header overflow on 360px+ devices.
- **Command Palette Theme Synchronization**:
  - Fixed root cause of Command Palette appearing dark in Light Theme: corrected `--color-primary-container` in `:root` from dark indigo (`#635bff`) to soft indigo tint (`#eeedfe`) with deep indigo text (`#261c8a`), conforming to Material Design 3 and Stitch token specifications.
  - Adapted backdrop from static `bg-black/65` to responsive `bg-black/35 dark:bg-black/75 backdrop-blur-xs dark:backdrop-blur-md`.
  - Replaced invalid Tailwind opacity classes with dynamic theme colors across header, tabs, empty state, and footer for immediate theme reaction without reload.
- **Homepage Headline and Subtitle Overlapping Fix**:
  - Eliminated text clipping and visual collisions between the headline and subtitle in `HeroSection.tsx`.
  - Increased line height (`leading-tight sm:leading-[1.18] lg:leading-[1.15]`), added gradient descender padding (`pb-1 sm:pb-2`), and expanded vertical spacing (`space-y-4 sm:space-y-5`, `pt-1`) for clean responsiveness across mobile, tablet, and desktop.
- **Standardized Brand Icon (`BrandLogo`)**:
  - Created standardized `BrandLogo` component reproducing the exact 4-quadrant rounded geometry and colors from `public/favicon.svg`.
  - Replaced mismatched generic sparkle icons in `DesktopFloatingNav`, `TabletFloatingNav`, `StandaloneToolHeader`, and `HomeFooter` with `BrandLogo` for 100% brand consistency throughout the application.
- **Homepage Top Spacing on Mobile**:
  - Resolved excessive empty top spacing on mobile screens where bottom navigation is used instead of a top header.
  - Reduced mobile top padding in `PortalShell.tsx` from `pt-20` to `pt-4 sm:pt-6 md:pt-20 lg:pt-24` and in `HeroSection.tsx` from `pt-8` to `pt-2 sm:pt-8 md:pt-12 lg:pt-14`.
  - Mobile layout now starts immediately with balanced vertical rhythm while desktop and tablet retain required clearance for top floating navigation headers.
- **Explore Page Search Experience**:
  - Unified search on the Explore page by utilizing the global header search bar (`DesktopFloatingNav` & `TabletFloatingNav`), eliminating the separate in-page search input to prevent duplicate search interfaces.
  - Added responsive active search query pill indicators (`Query: "..." [X]`) when navigating with query parameters.
- **Home Page Search Results Stacking & Layout Fix**:
  - Resolved root cause of search results dropdown being partially obscured behind sections below the search bar:
    - Structured strict multi-tier stacking contexts (`HeroSection` at `z-30`, subsequent sections at `z-10`, and `HeroSearchBar` dropdown at `z-50`).
    - Eliminated invalid Tailwind color opacity classes (`/98`, `/95`) that left dropdowns semi-transparent, replacing them with solid, crisp backgrounds (`bg-surface dark:bg-surface-container-lowest`) with `backdrop-blur-2xl` and elevation shadow.
    - Set explicit internal stacking contexts between the search bar (`z-30`/`z-50`), Quick Launch chips (`z-10`), and the Trust & Performance Metrics Strip (`z-0`).
    - Fixed container clipping and isolated ambient background glow containers with dedicated overflow bounds so the main section never clips dropdown elements.
    - Added responsive height constraints (`max-h-[360px] sm:max-h-[420px] overflow-y-auto overscroll-contain`) ensuring full visibility and smooth scrolling across mobile, tablet, and desktop viewports.
  - Eliminated duplicate native browser cross (`X`) button in WebKit/Blink by disabling native search cancel pseudo-elements and utilizing a single React clear button.
- **Original Branding Enforcement**:
  - Removed all third-party brand and product references (e.g., Raycast) across the application UI, Bento grid, documentation, and design assets in full alignment with Toolnest's original identity.
- **Version Bump**:
  - Updated application version to 2.2.0 across `package.json`, `SettingsPage.tsx`, and documentation.

## [2.1.0] - 2026-11-04

### Added

- **Interactive Home Page Search Experience (`HeroSearchBar`)**:
  - Purpose-built focal search container with tactile glowing border, ambient focus ring, and clear button (`X`).
  - Real-time dropdown search suggestions: typing directly previews top matching tools with categories, descriptions, and quick-launch arrows.
  - Full keyboard navigation (`ArrowDown`, `ArrowUp`, `Enter`, `Escape`) for instant tool execution.
  - Direct integration with Command Palette (`⌘K`) shortcut badge.
- **Complete Command Palette UI/UX Overhaul**:
  - Restructured architecture into modular subcomponents: `CommandPaletteHeader`, `CommandPaletteTabs`, `CommandPaletteItem`, `CommandPaletteEmpty`, and `CommandPaletteFooter`.
  - Unified search input header with responsive ESC badge and clear action.
  - Rich result item presentation with icon containers, matched subtitles, category badges, and launch action indicators.
  - Helpful illustrated empty state with keyword guidance and quick catalog discovery.
  - Tactile status footer with keyboard navigation pill badges and air-gapped privacy indicator.

### Changed

- **Eliminated Competing Search Bars**:
  - Removed duplicate search triggers from the global floating navigation header (`DesktopFloatingNav` and `TabletFloatingNav`) on the Home Page and on screens with their own primary search bar.
  - Established a strict single-primary-search paradigm across all screens in the portal.

## [2.0.0] - 2026-11-04

### Added

- **Responsive Floating Navigation Architecture**:
  - Desktop floating top-center pill dock with glassmorphism backdrop blur.
  - Tablet floating island bar with quick category popover sheet and live badges.
  - Mobile bottom floating navigation dock with elevated quick search trigger.
  - Category drawer sheet for rapid access to all 12 discipline matrices.
- **Full-Screen Standalone Tool Experience**:
  - Independent desktop-grade application view for all 36 tools (`h-screen overflow-hidden`).
  - Total isolation from global portal chrome (sidebar, global navigation, and header automatically hidden).
  - Dedicated `StandaloneToolHeader` featuring Back-to-Hub navigator, quick tool switcher (`⌘K`), split-view toggle (`Alt+S`), favorite bookmarking, and fullscreen toggle.
  - Dual Split-View workspace canvas supporting side-by-side secondary utilities without leaving the active tool.
- **Stunning Landing Page Revamp**:
  - Ambient hero glow with dynamic color mesh and live local-engine privacy status badge.
  - Command launchpad with instant `⌘K` palette integration and quick suggestion pills.
  - Interactive featured tools showcase with category filtering tabs.
  - Visual 12-category matrix grid with real-time tool counts.
  - Modern architecture Bento grid highlighting air-gapped privacy, dual split-view, hotkeys, and PWA capabilities.
  - Clean open-source footer with quick shortcuts, GitHub link, and MIT license badge.
- **Modern Glassmorphism Design Tokens**:
  - Added `.glass-dock`, `.glass-card`, `.ambient-hero-mesh`, and `.ambient-dot-grid` utility tokens in Tailwind/CSS.

### Removed

- Removed legacy fixed sidebar, legacy top header, legacy bottom nav, and legacy embedded tool layout wrappers (`AppShell`, `Header`, `Sidebar`, `BottomNav`, `ToolLayout`) to eliminate redundant duplicate search bars and navigation chrome.

### Changed

- Refactored `HomePage` into modular, single-responsibility components compliant with the strict 3-30-300 architectural standard.
- Upgraded `ToolCard` design with subtle hover lift micro-interactions and launch indicators.
- Normalized outer container padding across Hub pages (`AllToolsPage`, `CategoryPage`, `FavoritesPage`, `RecentPage`, `SettingsPage`).

## [1.0.0] - 2026-10-25

### Added

- Initial release of Toolnest developer workbench.
- 12 core client-side tools:
  - JSON Formatter & Validator
  - Base64 Encoder/Decoder
  - URL Encoder/Decoder
  - UUID Generator (v4, batching, cryptographically secure)
  - SHA-256 Hash Generator (Web Crypto API)
  - Regex Tester with flags & match details
  - Text Diff Checker (side-by-side & unified)
  - Unix Timestamp Converter (seconds/ms, UTC/Local)
  - Color Converter (HEX, RGB, HSL with contrast check)
  - QR Code Generator (SVG & PNG client-side download)
  - Unit Converter (Length, Mass, Temperature, Data Storage)
  - CSV to JSON Converter with quote & line break support
- Global Universal Command Palette (`Ctrl+K` / `⌘K`).
- Triple responsive shells (Mobile bottom nav, Tablet icon rail, Desktop persistent sidebar).
- System, Light, and Dark mode theme engine with flash prevention.
- Safe local persistence for Favorites and Recent Tools.
- Automated 3-30-300 architectural linting.
- Static Netlify deployment configuration with client-side routing.
