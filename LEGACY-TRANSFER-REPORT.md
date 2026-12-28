# Legacy CHAYTON selective education/test transfer report

- Task ID: CHAYTON-LEGACY-TRANSFER-20261228
- Source repository: https://github.com/mkaanbuhari/CHAYTON
- Source ref: main
- Source tree SHA: 5e02c83b9f7be6cc6b663daf93ff2494fca15729
- Destination repository: https://github.com/mkaanbuhari/chayton-
- Destination branch: chore/legacy-education-test-transfer
- UI V1 base preserved: feat/ui-v1-professional-workspace

## Inventory summary

The source main tree contains 116 files:
- 70 under application-archive/
- 29 under apps/
- 6 under recovery/
- 3 under raporlar/
- 8 root files/metadata

The tree includes 10 automated test files (85 original test cases). No dedicated education/training/dataset/corpus/lesson/tutorial/sample-data/test-fixtures path was found, so no legacy training curriculum or curated training dataset was available to copy.

## Selected test material

Four tests had transferable behaviours, but their imports bound them to old implementation files. Those behaviours were adapted into a standalone test contract; no old source test file or old application module was copied verbatim.

| Source path | Source SHA | Portable subject | Destination |
|---|---|---|---|
| apps/webcook/test/file-filters.test.mjs | 7223d90bfc71a8960f0401624bb415b270c9050f | File classification, case-insensitive filtering | tests/legacy-transfer/portable-quality-contracts.test.mjs |
| apps/webcook/test/templates.test.mjs | 8c4f840ee928fde2d81ddd6c4dbae63bb099980f6 | HTML escaping, text normalisation, script-deny policy | tests/legacy-transfer/portable-quality-contracts.test.mjs |
| apps/webcook/test/attachments.test.mjs | ee60a7267ccf98b5c7cad2d08dd38c4cdfa6fca4 | PDF/ZIP boundaries, traversal, duplicates, symlinks, size/ratio, UTF-8 text | tests/legacy-transfer/portable-quality-contracts.test.mjs |
| apps/webcook/test/change-proposals.test.mjs | b8bf0c94729ad3bcfaa21de8a19118298e4b38f3 | Sensitive path/secret-pattern screening only | tests/legacy-transfer/portable-quality-contracts.test.mjs |

Destination files:
- education/README.md — documents absence of a legacy training dataset and describes the learning scope.
- education/quality-lessons.md — distilled security/quality lessons; not old architecture.
- tests/legacy-transfer/README.md — run instructions and test boundary.
- tests/legacy-transfer/portable-quality-contracts.test.mjs — independent test contracts; no old modules or package dependencies imported.

## Excluded test files

| Source path | Original cases | Why not transferred |
|---|---:|---|
| apps/webcook/test/agent-orchestrator.test.mjs | 6 | Old orchestrator/registry/runtime workflow |
| apps/webcook/test/model-router.test.mjs | 6 | Old WEBCOOK model profiles/agent routing |
| apps/webcook/test/ollama-diagnostics.test.mjs | 4 | Ollama-specific diagnostics implementation |
| apps/webcook/test/ollama-runtime.test.mjs | 12 | Local Ollama runtime/request lifecycle |
| apps/webcook/test/server.test.mjs | 22 | Legacy HTTP endpoints/permissions/server behaviour |
| apps/webcook/test/workspace.test.mjs | 11 | Legacy local workspace storage and file mutation |

application-archive/webcook/test-pwa02.cjs was also excluded. Its acceptance harness requires Windows PowerShell, real Edge PWA installation, CDP and a legacy loopback server. It is not a standalone frontend fixture.

## Historical QA artefacts

The following historical reports were reviewed, not copied into the new test suite:
- raporlar/kanitlar/VERIFICATION_GAPS.md (SHA e37ca77c60c7484ac06d3ede8eae0e1d10cc16fa)
- raporlar/kanitlar/webcook-hybrid.json (SHA c29674c089783f12faabaa7a0092ba670dbd29af)
- raporlar/kanitlar/webcook-pwa-regression.json (SHA c174464d4ec35d78fcd3e329349e07a2b86386cd)

The source QA notes say the full 725-test run predates final changes; reported targeted skill totals 187 and 201 are unreconciled; Windows/macOS, live AI, live Supabase and deployment checks are not run or not verified. These historical reports must not be interpreted as current CHAYTON test results.

## Test execution

Executed in isolated Node.js environment:
- Node.js v22.23.5
- Command: `node --test tests/legacy-transfer/portable-quality-contracts.test.mjs`
- Final result: **11 passed, 0 failed, 0 skipped**
- Test-run duration: 110.247799 ms

The initial draft had two fixture escaping issues; they were corrected before final execution. The final run is the 11/11 run above.

These are portable acceptance contracts only, not integration tests of the whole React/Vite application or the UI V1. No Playwright/browser test was executed for this data transfer.

## Not run

- Six excluded legacy app/agent/Ollama/server/workspace tests: not run because their implementation modules were deliberately not carried forward.
- Legacy Windows/Edge PWA E2E: not run, old OS/runtime/service coupled.
- Full new-repository npm install/build/TypeScript/UI tests: outside this selective test transfer run.

## Source protection and UI V1 preservation

The source repository was read only. No create, update, delete, branch or ref write was sent to mkaanbuhari/CHAYTON.

The destination transfer branch was created from feat/ui-v1-professional-workspace. Existing UI V1 files remain inherited in the new branch; this transfer neither edits the UI V1 base branch nor main.

## Complete 116-file source inventory

Classification, SHA, size and disposition for every source file:

| Source path | SHA | Bytes | Classification | Decision |
|---|---|---:|---|---|
| `.gitattributes` | `2f74e1e69148943335835063e8ae64496489753d` | 82 | configuration / dependency / CI | EXCLUDE |
| `.github/workflows/webcook-recovery.yml` | `c32331eaaf9015d9d312d68f0f111fa9aebad958` | 567 | CI workflow | EXCLUDE |
| `.gitignore` | `c28832bbd1fdb39eac60b54d06d355f82140632c` | 191 | configuration | EXCLUDE |
| `CHANGELOG.md` | `e4ef4e8e11e716ab3845b6bf05f0bf3501cbd8cb` | 439 | project documentation | EXCLUDE |
| `PROJECT_STATUS.md` | `96ab8445eadf656bc773f42eaa5e5dd22929e342` | 2581 | project status document | EXCLUDE |
| `QA_STATUS.md` | `2467a7faf119b14f0bf6eaa3ed314f7121f2071b` | 2637 | QA status document | EXCLUDE |
| `README.md` | `cea2e2a7b4702e831f91279eac751806fdec9b64` | 871 | project documentation | EXCLUDE |
| `ROADMAP_STATUS.md` | `0c517546fa30b4dc9ec9f95283fef7ace85c4dd3` | 2164 | roadmap document | EXCLUDE |
| `application-archive/webcook/PWA-VERCEL.md` | `d531155a203d14ad1b31ddef15c353eae857bbfd` | 1995 | legacy deploy documentation | EXCLUDE |
| `application-archive/webcook/README.md` | `fc7cbd028bdb200a0533b35c0c9d656ac4e8dde2` | 1524 | legacy project documentation | EXCLUDE |
| `application-archive/webcook/elos-account-bundle/account.js` | `da0133c2956838e0810e512a8964a1cb8fd6357d` | 16659 | legacy app source | EXCLUDE |
| `application-archive/webcook/elos-account-bundle/build.mjs` | `9fb2e00ca99e7bbf7babfb78ffcb0230e221a56b` | 2250 | legacy build script | EXCLUDE |
| `application-archive/webcook/elos-account-bundle/index.html` | `ed0ef271357fb0060774a281c2dd094f97675f06` | 1741 | legacy app source | EXCLUDE |
| `application-archive/webcook/elos-account-bundle/preview-origin.mjs` | `1e60f320b144b7d441c40becb4fc438d2d1d5008` | 1903 | legacy server source | EXCLUDE |
| `application-archive/webcook/elos-account-bundle/style.css` | `103a94c66a8b96833a53ccce7f7d707ac4fd3b8c` | 488 | legacy app style | EXCLUDE |
| `application-archive/webcook/fixtures/app.js` | `ff31462089af26e6fa1aee67658e1d23517fbcec` | 336 | legacy demo app fixture | EXCLUDE |
| `application-archive/webcook/fixtures/index.html` | `ae697a111cb9e633a6e214228f03d072c9d8a7d9` | 458 | legacy demo UI fixture | EXCLUDE |
| `application-archive/webcook/fixtures/style.css` | `6830ca8185abbb1f41e1194e5dd229725395201c` | 463 | legacy demo style fixture | EXCLUDE |
| `application-archive/webcook/hosted/icon-192.png` | `6c96931816da401dd184bf8484082a404509cc7f` | 33129 | legacy brand asset | EXCLUDE |
| `application-archive/webcook/hosted/icon-512.png` | `c824424f1b5799ed64dd2033e7d6326ef30a3e6a` | 185981 | legacy brand asset | EXCLUDE |
| `application-archive/webcook/hosted/index.html` | `90aab5ece4d8fa8e2a806ef21d9ee939a3958e5b` | 1562 | legacy app source | EXCLUDE |
| `application-archive/webcook/hosted/manifest.webmanifest` | `661ab5fcbd2252dad7a22a42ab7afc2c8346241a` | 428 | legacy PWA config | EXCLUDE |
| `application-archive/webcook/hosted/pwa.js` | `3fedcefafbded3588ae2152d7c861e3c908c111d` | 1332 | legacy PWA source | EXCLUDE |
| `application-archive/webcook/hosted/settings.js` | `329ef989e72cde82232011641a24bb488746e024` | 117 | legacy config | EXCLUDE |
| `application-archive/webcook/hosted/style.css` | `ebf519a58c9a9bfedffac677842e77ec538b9817` | 1408 | legacy app style | EXCLUDE |
| `application-archive/webcook/hosted/sw.js` | `0ae9b0730a5da891207ee894f669d370abe14b99` | 922 | legacy service worker | EXCLUDE |
| `application-archive/webcook/lib/installed-inference.cjs` | `10e0eb1fc0c6eeb2775d01a14c0dd076942f7292` | 2567 | legacy runtime source | EXCLUDE |
| `application-archive/webcook/lib/pilot-operations.cjs` | `a9327271a398968a03e1b203f7d5ed13f3ecfd1a` | 3370 | legacy runtime source | EXCLUDE |
| `application-archive/webcook/lib/project-scope.js` | `54dc1becc78ad7491dd1217f533b759cc39b55ec` | 2520 | legacy runtime source | EXCLUDE |
| `application-archive/webcook/public/icon-192.png` | `6c96931816da401dd184bf8484082a404509cc7f` | 33129 | legacy brand asset | EXCLUDE |
| `application-archive/webcook/public/icon-512.png` | `c824424f1b5799ed64dd2033e7d6326ef30a3e6a` | 185981 | legacy brand asset | EXCLUDE |
| `application-archive/webcook/public/icon-original.png` | `2aa556e9166a0ceb018062f2f01e78248dcfa68b` | 44537 | legacy brand asset | EXCLUDE |
| `application-archive/webcook/public/index.html` | `50246c0b27776b74c76b81da357b19a236e7f689` | 11294 | legacy app source | EXCLUDE |
| `application-archive/webcook/public/manifest.webmanifest` | `4f5bcdd47a09af142811155b1ce8fa8f669ecc58` | 472 | legacy PWA config | EXCLUDE |
| `application-archive/webcook/public/media/brands/cloudflare.svg` | `567569b0095c6e15384cd2028c0c56ade7e2f851` | 830 | legacy brand asset | EXCLUDE |
| `application-archive/webcook/public/media/brands/fdf.svg` | `2ce81f33f58b62b0c47fd93bfb66073961b98f12` | 668 | legacy brand asset | EXCLUDE |
| `application-archive/webcook/public/media/brands/firebase.svg` | `8293b485c57a6ff511cf953bc711233e4ea2e4e4` | 1341 | legacy brand asset | EXCLUDE |
| `application-archive/webcook/public/media/brands/github-black.svg` | `4f46bf35718f15eed373514acb531d195f6cfe15` | 1559 | legacy brand asset | EXCLUDE |
| `application-archive/webcook/public/media/brands/github-white.svg` | `527ba11c505b1b20b1a7b0b73630b042eda16c93` | 1559 | legacy brand asset | EXCLUDE |
| `application-archive/webcook/public/media/brands/google.png` | `741997b36b339b2148b250db49a10b61424d998a` | 2392 | legacy brand asset | EXCLUDE |
| `application-archive/webcook/public/media/brands/novatar.svg` | `87cac5ca790cfad51d31feda1c0be12920f75322` | 520 | legacy brand asset | EXCLUDE |
| `application-archive/webcook/public/media/brands/openai-dark.svg` | `10cbd582a1a01bd1b111fadf9a5f45879191543d` | 2394 | legacy brand asset | EXCLUDE |
| `application-archive/webcook/public/media/brands/openai-light.svg` | `492770ff6e5011de56b1525bdb0819ca56424569` | 2394 | legacy brand asset | EXCLUDE |
| `application-archive/webcook/public/media/brands/supabase.svg` | `ad802ac16ae9ef8d08a8f7411c0dba9fa8e5` | 1107 | legacy brand asset | EXCLUDE |
| `application-archive/webcook/public/media/brands/vercel-white.svg` | `47343b30fa447df6a53a590b3767905638968dda` | 113 | legacy brand asset | EXCLUDE |
| `application-archive/webcook/public/media/brands/vercel.svg` | `8b99b011ba8276fba9b300ffc0be5da90e3ff078` | 101 | legacy brand asset | EXCLUDE |
| `application-archive/webcook/public/media/elos-logo.png` | `98b4b9759ff57d9979d2f6041a13a66b8a1c1f52` | 558888 | legacy brand asset | EXCLUDE |
| `application-archive/webcook/public/media/mascot.svg` | `75e47e5620605005388473904f82c0e4497b1ba0` | 1233 | legacy brand asset | EXCLUDE |
| `application-archive/webcook/public/media/mascots.png` | `2a354d8fac6bc5ec6c9823ddcc5377fae0720578` | 498025 | legacy brand asset | EXCLUDE |
| `application-archive/webcook/public/media/tools/SOURCES.md` | `9fb0dc743c828f1d19a4f742a9975acc2fbff94e` | 1336 | tool asset attribution note | EXCLUDE |
| `application-archive/webcook/public/media/tools/docker.png` | `9bc5eb2f9e5051601aa8628f194932c8001e26cd` | 39135 | tool icon | EXCLUDE |
| `application-archive/webcook/public/media/tools/dotnet.svg` | `d204a0904247bd811d0d2b986c786b413659c465` | 1147 | tool icon | EXCLUDE |
| `application-archive/webcook/public/media/tools/git.svg` | `b31d910b66baa4f48d60fb88ffcd463e64172e7a` | 859 | tool icon | EXCLUDE |
| `application-archive/webcook/public/media/tools/node.svg` | `6acf9227af5040e5efdb9a172c48994e17fdefb8` | 2113 | tool icon | EXCLUDE |
| `application-archive/webcook/public/media/tools/npm.svg` | `8e4aac5d2370546499b139dc33ecf9ba989587c6` | 473 | tool icon | EXCLUDE |
| `application-archive/webcook/public/media/tools/playwright.svg` | `7b3ca7d6c99bcbc5c1a00c2a17bbae1c462f2020` | 5033 | tool icon | EXCLUDE |
| `application-archive/webcook/public/media/tools/postgres.png` | `10a0945c198dd92db03cc465805c2919c1d4f8e3` | 42763 | tool icon | EXCLUDE |
| `application-archive/webcook/public/media/tools/python.svg` | `116eaac31119f87d269dabbab4aaae4f8bee92e0` | 15301 | tool icon | EXCLUDE |
| `application-archive/webcook/public/media/tools/sqlite.svg` | `9a050b593dc6333ddea9af970bd68c903f28ec0f` | 12707 | tool icon | EXCLUDE |
| `application-archive/webcook/public/media/tools/typescript.svg` | `ad2ab0e8cb34bcc9978364f45e199f68cd64597b` | 1748 | tool icon | EXCLUDE |
| `application-archive/webcook/public/media/tools/vite.svg` | `e30c20d5fdd13f6ddff1c8344b8e694b1080697d` | 10966 | tool icon | EXCLUDE |
| `application-archive/webcook/public/pair.html` | `9f1f2cb0b40e60ed6fd5d52dc6f3b2b4315e8583` | 625 | legacy PWA source | EXCLUDE |
| `application-archive/webcook/public/pair.js` | `e831fa04a8dda115880d05856e3dc33d56fd3f8f` | 1084 | legacy PWA source | EXCLUDE |
| `application-archive/webcook/public/pwa-bridge.js` | `ed80c08412d9359633e5fd3356325d7f5d263777` | 3058 | legacy PWA source | EXCLUDE |
| `application-archive/webcook/public/pwa.js` | `13587d6ebaa196322226c476ab6d14940bbad3d8` | 205 | legacy PWA source | EXCLUDE |
| `application-archive/webcook/public/studio-chat.css` | `fea11a1338d11e7601ff6d09c7516dbb09cb64fb` | 1767 | legacy PWA UI source | EXCLUDE |
| `application-archive/webcook/public/studio-chat.js` | `46191aa93e6ec22716b3215914e82f2dac8c8244` | 11928 | legacy PWA UI source | EXCLUDE |
| `application-archive/webcook/public/studio-mascot.css` | `8be8b1ca944ac784d0ee991fe5af87060cb88182` | 9178 | legacy PWA UI source | EXCLUDE |
| `application-archive/webcook/public/studio-mascot.js` | `2fc9cc6d4695fc62a867d13cb38cb30f656aab7e` | 2123 | legacy PWA UI source | EXCLUDE |
| `application-archive/webcook/public/studio.css` | `c33f39c60e1c006eed18f1176b67a2517d3184ce` | 31380 | legacy PWA UI source | EXCLUDE |
| `application-archive/webcook/public/studio.js` | `489542449df1f055a611757dbe61d9ba0670f9c9` | 34672 | legacy PWA UI source | EXCLUDE |
| `application-archive/webcook/public/sw.js` | `85ed8a28556eb7b9a9eddfbcbc6110a4b47f1c8f` | 4496 | legacy PWA source | EXCLUDE |
| `application-archive/webcook/public/template-panel.js` | `b8e102c1bb85cbb99a20280d825974ec8ffe5992` | 4470 | legacy PWA UI source | EXCLUDE |
| `application-archive/webcook/public/we-templates.js` | `9c65efbe391e3663a1dacf0ac96adb25b81a552b` | 20719 | legacy app content/code | EXCLUDE |
| `application-archive/webcook/release.cjs` | `6030108ce0ee766c6bc0ce623f58576f5e69c778` | 2122 | legacy release script | EXCLUDE |
| `application-archive/webcook/server.cjs` | `0b87969aaca7de0dcfaac238f77ac2891d6881e6` | 9053 | legacy server source | EXCLUDE |
| `application-archive/webcook/test-pwa02.cjs` | `7939f360850cd802aba9d4c2ab91f8dbd3e7dba0` | 12401 | legacy E2E harness | EXCLUDE |
| `application-archive/webcook/vercel.json` | `198a9f5f3663ce2a87830dabc7ebfc9fe5c7ee5a` | 2152 | deployment config | EXCLUDE |
| `apps/webcook/.gitignore` | `7452e3d10c35f589203ab494f272139ac8f3a657` | 66 | legacy config | EXCLUDE |
| `apps/webcook/README.md` | `823cff0942c46b7c4b341fe5c7e84d49fd8d0c0e` | 7851 | legacy architecture/product doc | EXCLUDE |
| `apps/webcook/package.json` | `4c2a68c0da3c8f2f8237cc9b8564e92afa8d2835` | 1360 | dependency manifest | EXCLUDE |
| `apps/webcook/public/app.css` | `dabc0087f5c3d00f74d7ee713dfadf1e87e7040a` | 30313 | legacy app style | EXCLUDE |
| `apps/webcook/public/app.js` | `8e08f56e6e2630545d4b7cf735db2a09a4e1d5de` | 52968 | legacy app source | EXCLUDE |
| `apps/webcook/public/file-filters.mjs` | `03bb1394afdd91778cfa298b512adfc99dbc5e5d` | 1697 | legacy app source | EXCLUDE |
| `apps/webcook/public/index.html` | `dc84228ae93ef8f88b87c8a713daef47335a2586` | 21557 | legacy app source | EXCLUDE |
| `apps/webcook/scripts/diagnose-ollama.mjs` | `555ea0a66c569ed4ba3173e915c26000b51b2935` | 2470 | legacy runtime helper | EXCLUDE |
| `apps/webcook/src/ai/agent-orchestrator.mjs` | `66ab5936359d92fdbe8ead9d62236cf982488bfe` | 15283 | legacy agent backend | EXCLUDE |
| `apps/webcook/src/ai/agent-registry.mjs` | `d7e884ac503c6f52c0158cc9227aacf357bb010a` | 3090 | legacy agent backend | EXCLUDE |
| `apps/webcook/src/ai/change-proposals.mjs` | `812f438fe4ac7991473da54d12bd159c29b3cf8f3` | 6256 | legacy runtime/service code | EXCLUDE |
| `apps/webcook/src/ai/local-policy.mjs` | `0c97e6d2d4d75d646e697bab1318fd9ec050e449` | 512 | legacy model policy code | EXCLUDE |
| `apps/webcook/src/ai/model-router.mjs` | `1f1f862e9d41e85950f09d5190ef7eb2bc33b404` | 2895 | legacy model routing code | EXCLUDE |
| `apps/webcook/src/ai/ollama-diagnostics.mjs` | `0cc5cba52dde75b8f2c67f626cf79f1465ef36a1` | 3543 | legacy Ollama service code | EXCLUDE |
| `apps/webcook/src/ai/ollama-runtime.mjs` | `c07d0e4edf3109a328eabb0085da4dc456e63200` | 7732 | legacy Ollama service code | EXCLUDE |
| `apps/webcook/src/attachments.mjs` | `57eac277ba7e825e1cb2f772bd7a0c2e27ff2eac` | 9765 | legacy service code | EXCLUDE |
| `apps/webcook/src/server.mjs` | `f6f63df2f95b30b96f0d623244534c4826167abc` | 28842 | legacy server code | EXCLUDE |
| `apps/webcook/src/templates/catalog.mjs` | `0b05b23a8564416838cffce1c29757fcd096ff96` | 16610 | legacy service/template implementation | EXCLUDE |
| `apps/webcook/src/workspace.mjs` | `46d814e3235d24a934b765cd1cb3a3a821a93814` | 23838 | legacy workspace service | EXCLUDE |
| `apps/webcook/test/agent-orchestrator.test.mjs` | `cefe7b2a63af63425268dba2a19e327d46d6eade` | 6359 | automated tests | EXCLUDE |
| `apps/webcook/test/attachments.test.mjs` | `ee60a7267ccf98b5c7cad2d08dd38c4cdfa6fca4` | 5576 | automated tests (archive validation) | ADAPT |
| `apps/webcook/test/change-proposals.test.mjs` | `b8bf0c94729ad3bcfaa21de8a19118298e4b38f3` | 6124 | automated tests (sensitive paths and secrets) | ADAPT |
| `apps/webcook/test/file-filters.test.mjs` | `7223d90bfc71a8960f0401624bb415b270c9050f` | 1822 | automated tests (file classification) | ADAPT |
| `apps/webcook/test/model-router.test.mjs` | `c3381cc2176dd1d29d0840769d7baf9e45c17eeb` | 3091 | automated tests | EXCLUDE |
| `apps/webcook/test/ollama-diagnostics.test.mjs` | `f64b80fedb22b0f037aa338e0683778f063dda12` | 3451 | automated tests | EXCLUDE |
| `apps/webcook/test/ollama-runtime.test.mjs` | `4686b9842c24caf4e6116c6029958b84c1508696` | 8653 | automated tests | EXCLUDE |
| `apps/webcook/test/server.test.mjs` | `a3555090ecd12c454312b30988c05564ce2d1aed` | 36637 | automated tests | EXCLUDE |
| `apps/webcook/test/templates.test.mjs` | `8c4f840ee928fde2d81ddd6c4dbae63bb099980f6` | 2016 | automated tests (markup output and safety) | ADAPT |
| `apps/webcook/test/workspace.test.mjs` | `5863c4122e3bb76153e584f93ac249f95b10d50c` | 6852 | automated tests | EXCLUDE |
| `raporlar/kanitlar/VERIFICATION_GAPS.md` | `e37ca77c60c7484ac06d3ede8eae0e1d10cc16fa` | 2563 | historical QA gap evidence | REFERENCE ONLY |
| `raporlar/kanitlar/webcook-hybrid.json` | `c29674c089783f12faabaa7a0092ba670dbd29af` | 842 | historical test report | REFERENCE ONLY |
| `raporlar/kanitlar/webcook-pwa-regression.json` | `c174464d4ec35d78fcd3e329349e07a2b86386cd` | 1134 | historical test report | REFERENCE ONLY |
| `recovery/COMMIT-MAP.txt` | `dd1d769ca9406ddedff1460ccf79dbc2fa679f77` | 13833 | legacy architecture/recovery document | EXCLUDE |
| `recovery/WEBCOOK-COMPLETION-ROADMAP.md` | `be1d7266be139f1b125fccde3dba5278f015426d` | 10400 | legacy roadmap | EXCLUDE |
| `recovery/WEBCOOK-RECOVERY-PLAN.md` | `fdca062042b3601d28f3a24df9ad2cd8fd210843` | 15994 | legacy recovery plan | EXCLUDE |
| `recovery/WEBCOOK-SECURITY-GATE.md` | `2d283ed00760ce846dfba478bb132a263c8ad75c` | 39753 | legacy security architecture doc | EXCLUDE |
| `recovery/WEBCOOK-SOURCE-INVENTORY.md` | `e2248b79102873f269fa1d65443d355cad155acb` | 6839 | legacy source inventory | EXCLUDE |
| `recovery/WEBCOOK-WEBSITE-UX-QUALITY-STANDARD.md` | `f5c5cdd8948135cd226a4c8570f6e7b62d0aca59` | 16706 | legacy architecture/UX standard document | EXCLUDE |

## Final disposition

Only education notes and portable test contracts were added under education/ and tests/. No old application code, architecture document, config, dependency manifest, deployment file, CI workflow, integration or unrelated asset was transferred.
