# Field guide verification

**12 December 2026 · M5 · All times UTC**
[Open the guide](../Field-Guide.html) · [See the live connections illustrated](../Field-Guide.html#bridge) · [Read the agent reference](TOUCHPOINTS.md) · [Installation evidence](PROOF.md)

**Local result.** The field guide and the `const` launcher are installed in this checkout. The Mac answers through one local Rex socket. The guide itself runs offline. The user chose to keep the guide’s Rivet work unit and its managed Hive Rex session open. This is a retained work record, with no release claim.

## What a person can do

1. Open [the session example](../Field-Guide.html#session). Start and end by saying what you need. There is no required command or special wording.
2. On [the connection diagram](../Field-Guide.html#bridge), select **Read work**, **Check Rex** or **Open a view**. The diagram changes locally. **Read** and **Trace the source** both go to section 7 of the agent reference.
3. Use [the technical appendix](../Field-Guide.html#route) for a specific host or role. The twelve routes are illustrations. They cannot issue a command, start a job or connect to a server.

A conversation flowing automatically into another harness has not been proven. The guide labels examples and proposals accordingly. A clear handoff still requires the actual work identity, the agreed scope, the last result and the next owner.

## Records and ownership

| Item | Evidence |
| --- | --- |
| Operator’s active session | Codex in Ghostty on M5, as identified by the operator. No pane identity was inferred from inherited variables. |
| Responsibility | Operator → Codex on M5 → independent test author `/root/studio_checks`. The author owned the scoped test edits. Codex implemented and verified the result. |
| Guide | `default / constellation-guide / lvdvch2u67lrp68e3b26emnrbqcl00`. At 20:22, `WorkUnit.GetView` returned DONE no, LANDED N/A and LIVE N/A. Health showed no failed reason or attention flag. No jobs pending. |
| Operator decision | At 20:19 the operator chose to leave the guide’s unit and session open. Release and the post-release check are deferred. The unit remains unreleased. Its verification and rename rows were left open when the operator requested the hold. The local [checklist](plans/constellation-guide.md) records the later work. |
| Earlier installation | `default / constellation-s0-studio / hssx3xom9r03bwv66k8nr6eudrcl00`. The earlier M5 and Hive observations agreed. Fresh M5 reads at 20:12 returned DONE yes, LANDED N/A and LIVE N/A. See [its original proof](PROOF.md). |
| Scope | Local private commits only. No remote publication, shared policy change, server upgrade, restart, credential change or new background automation. No new agent startup hook or automatic handoff. |

## What passed

| Area | Evidence |
| --- | --- |
| Shorthand | `const` and `constl` were free in the M5 shell checks. `~/.local/bin/const` now points to `bin/const`. `~/.local/bin/cstl` still uses its original link, through `bin/cstl` to that same executable. No aliases or shell profile edits. |
| Upgrade | Preflight found one empty path and five owned links. Installation added only `~/.local/bin/const`. Each of the five existing link targets and inode numbers stayed the same. A repeat added nothing. The final installer check reported six owned links. Foreign entries and removal were exercised in isolated homes only. |
| Resume | A clean zsh, Bash without startup files and the compatibility command each returned the exact installation occurrence above. The saved pointer’s SHA-256 was identical before and after. No bookmark write. |
| Rex on M5 | The socket owned by M5 server PID 94628 matched the original local host identity. At 20:17, `const oracle rex` reached that socket even with an inherited target set to a nonexistent path. One response, API 24. The version read observed app build 2338 and server `0.1.0-preview.25`. The public feed was disabled for this version check. |
| Failure handling | With local fake executables, the original code issued two lookups. The targeted checks failed before the fix. Afterward status, standalone release and aggregate release each made exactly one explicit local socket call. Invalid, missing and unavailable responses stayed unknown. No second target was tried. |
| Browser | Headless Chrome opened a local file with network disabled. Keyboard navigation reached the session example, agent reference, bridge and main chapters. Desktop and phone checks passed. Manual inspection covered 55 layout and selection states, including the three connection choices and all 12 route values. No observed footer overlap at 1920 × 1080. |
| Guide content | 15 walkthrough pages plus the technical appendix. All seven embedded reference digests matched. All 82 distinct local file targets existed and the in-page destinations resolved. Primary files include [start and end](SESSION.md), [tool inventory](TOOL-INVENTORY.md), [agent reference](TOUCHPOINTS.md), [user guide](../README.md), [architecture](ORIGIN.md), [adoption](ADOPTION.md) and [installation proof](PROOF.md). |
| Search recovery | The [inventory](TOOL-INVENTORY.md) distinguishes original sources, surviving commands, verified guide text and callable operations. The local Big File MCP implementation answered all seven operations against a synthetic 30,000-line file. A selected method returned only three lines. No old service was registered. |
| Map | `Constellation.html` was rebuilt at 20:17 with the updated launcher and M5-only Rex guidance. The map retained the first installation’s separate DONE yes, LANDED N/A, LIVE N/A record. |

**Checks were scoped to the changes.** Ten installer cases, eleven selected CLI and map cases during the rename, nine M5 routing and offline release cases, four follow-up checks on the final linked skill and map, and one final offline field-guide case passed. The groups overlap. They are separate from the 45 cases in the original Studio installation. Changed TypeScript and affected tests passed scoped strict typechecking and formatting. The first guide draft failed to navigate because the script joined two JavaScript expressions. A statement boundary fixed it. Subsequent offline browser runs passed.

## Which systems were contacted

**Before the M5-only clarification.** The M5 work reader used the existing SSH forward to the Rivet engine. The guide unit registered a session with Hive Rex. Four bounded native Rex launches each used an explicit session and a new unfocused window to run a read-only command, wait, capture its own output and close. Follow-up session inspections found each listed window and block absent. No keystrokes or pasted commands went into an existing pane. At 20:12 a two-server status check returned six M5 and eight Hive sessions, including the guide. Those counts cannot establish current ownership.

**After the clarification.** Studio changed to the explicit Mac socket. The operator’s decision left the managed guide resources intact. No follow-up request was made to VPS Rex. The current Rivet record was checked through its own reader. Local [Rivet source](../../../rivet-node/src/work.ts) and the [Made Well build log](../../../handoffs/madewell-rivet-build/LOG.md) support the explanation of prior use. No claim is made about current Made Well activity or other VPS sessions.

### Intentionally retained

These are the IDs recorded by Rivet. They identify a single managed session, its overview and the two managed blocks. They are **not** cleanup receipts. Do not release this unit or remove these resources without a later instruction.

| Resource | Registered ID |
| --- | --- |
| Guide session | `session:01a26bb9-2288-7254-86c6-2931bc099a83` |
| Overview window | `window:01a26bb9-228b-75ee-8720-d674eaaf09df` |
| Watcher | `block:01a26bb9-2288-742a-9759-f89cb8b86fe8` |
| Recorder | `block:01a26bb9-2365-7072-bd67-e3c84503e42e` |

### Removed during the earlier inspection

| Read | Window confirmed absent | Block confirmed absent |
| --- | --- | --- |
| 1 | `window:01a26bb9-e4a0-7ef6-b20c-1c4ab08389b9` | `block:01a26bb9-e49c-725a-a9ee-efe6e9c7176e` |
| 2 | `window:01a26bba-4727-7956-8bb0-7d55655aefff` | `block:01a26bba-4721-7041-82c0-3667f34a6004` |
| 3 | `window:01a26bbd-c65a-7d00-8877-0ad928fb0c7d` | `block:01a26bbd-c657-7c9e-baef-328e15c3817c` |
| 4 | `window:01a26bbd-ff61-7522-9129-1bf5434a42bf` | `block:01a26bbd-ff5d-7092-8595-483557f6cf6a` |

### Local cleanup

At 20:22 the explicit M5 socket reported six sessions, matching the initial M5 count. No M5 Rex session, window or block was created for the guide. The initial number alone is insufficient evidence. The Mac’s live session list contained no guide session. The implementation uses native read calls and a private browser, with no relay process.

At 20:23 a fresh process and filesystem check found **0 of 208 recorded process IDs live** and **0 of 91 recorded temporary paths present**. The temporary root contained no `cstl-*` or `cstl home-*` residue. All 51 inspection images and all three local preview files were gone. The Big File client and Bun server had exited and the fixture was absent. The first failed browser trace retained only its root PID. The later successful browser runs also recorded their child process IDs. Scope is the recorded resources, never every process on the host.

<details>
<summary>Process IDs and temporary directories</summary>

Temporary root on this machine was `/private/var/folders/fc/v5cb_rpj1vdg60sx65sdrrjr0000gn/T`. Browser runs used isolated profiles. The final row is the Big File client and server. The map rows also include the process used to generate the isolated map.

| Run | Directory under the temporary root | Recorded process IDs |
| --- | --- | --- |
| 1 | `cstl-chrome-vOoNwD` | 54217, 54252, 54253, 54251, 54244, 54245, 54246 |
| 2 | `cstl-chrome-GUj0Kz` | 60571, 60580, 60581, 60579, 60575, 60576, 60577 |
| 3 | `cstl-chrome-t0J5AJ` | 60816, 60825, 60826, 60824, 60820, 60821, 60822 |
| 4 | `cstl-chrome-WqfGQW` | 60945, 60954, 60955, 60953, 60949, 60950, 60951 |
| 5 | `cstl-chrome-tLsUGl` | 60985, 61000, 61001, 60999, 60990, 60992, 60993 |
| 6 | `cstl-chrome-vUsRyH` | 61030, 61039, 61040, 61038, 61034, 61035, 61036 |
| 7 | `cstl-chrome-BG5tXI` | 61702, 61711, 61712, 61710, 61706, 61707, 61708 |
| 8 | `cstl-chrome-XTEMI0` | 63214, 63225, 63226, 63224, 63220, 63221, 63222 |
| 9 | `cstl-chrome-em81LW` | 63663, 63672, 63673, 63671, 63667, 63668, 63669 |
| 10 | `cstl-chrome-dgwoWj` | 63832, 63841, 63842, 63840, 63836, 63837, 63838 |
| 11 | `cstl-chrome-DQzawi` | 70281, 70290, 70291, 70289, 70285, 70286, 70287 |
| 12 | `cstl-chrome-YByOqs` | 79830, 79839, 79840, 79838, 79834, 79835, 79836 |
| 13 | `cstl-chrome-sygVXg` | 80059, 80072, 80073, 80070, 80065, 80066, 80067 |
| 14 | `cstl-chrome-9jaNpM` | 80474, 80490, 80491, 80489, 80485, 80486, 80487 |
| 15 | `cstl-chrome-adKpQr` | 61226, 61243, 61244, 61242, 61232, 61233, 61234 |
| 16 | `cstl-chrome-TtfoN9` | 61672, 61683, 61684, 61682, 61678, 61679, 61680 |
| 17 | `cstl-chrome-pjEFnP` | 63816, 63825, 63826, 63824, 63820, 63821, 63822 |
| 18 | `cstl-chrome-Er41vF` | 70114, 70126, 70127, 70125, 70120, 70122, 70123 |
| 19 | `cstl-chrome-02lH1y` | 80019, 80030, 80031, 80029, 80025, 80026, 80027 |
| 20 | `cstl-chrome-Cp1MBT` | 80501, 80510, 80511, 80509, 80505, 80506, 80507 |
| 21 | `cstl-chrome-gs4SrM` | 63297, 63306, 63307, 63305, 63301, 63302, 63303 |
| 22 | `cstl-chrome-2ghA8E` | 63605, 63615, 63616, 63614, 63610, 63611, 63612 |
| 23 | `cstl-chrome-Z7llEb` | 80639, 80650, 80651, 80649, 80643, 80645, 80647 |
| 24 | `cstl-guide-YkVcLo` | 60341 |
| 25 | `cstl-guide-6R6N1q` | 60716, 60726, 60727, 60725, 60721, 60722, 60723 |
| 26 | `cstl-guide-zFBYWA` | 70258, 70274, 70275, 70273, 70264, 70265, 70266 |
| 27 | `cstl-guide-55AJhZ` | 79781, 79793, 79794, 79791, 79787, 79788, 79789 |
| 28 | `cstl-guide-oRPIH8` | 80666, 80675, 80676, 80674, 80670, 80671, 80672 |
| 29 | `cstl-map-SEcuzN` | 74130, 74146, 74147, 74145, 74139, 74140, 74142, 74126 |
| 30 | `cstl-map-iBBOyc` | 81078, 81091, 81092, 81090, 81086, 81087, 81088, 81073 |
| 31 | `cstl-bigfile-bUW6c5` | 65645, 65649 |

Additional paths checked include `cstl-bigfile-bUW6c5/Example.ts`, `cstl-probe-9M7tgY`, `cstl-releases-T2AR67`, the checkout’s `bin/.cstl-link`, `.atelier/previews/1.html` through `3.html` and the two empty preview directories.

</details>

<details>
<summary>Inspection image names under the same temporary root</summary>

```text
cstl-view-e93ac87a-1627-4e61-8464-9882a5c47eef.png
cstl-view-8665e323-23a8-4057-aa45-54e104fada7a.png
cstl-view-02737d30-d23e-4251-b7e5-30c8517d1ab2.png
cstl-view-7276f4a2-2279-4a9e-acd3-8d01954c2029.png
cstl-view-6499671a-1f2a-4ab5-b997-3e4e76ccbfca.png
cstl-view-b07b02eb-e063-46fd-a082-7892a8025049.png
cstl-view-ab3afdbe-2db8-478e-ab3a-53c6d0e085ff.png
cstl-view-d24a5460-e73a-4643-92ee-c2ea53630df1.png
cstl-view-40489093-57f0-4433-98c6-af83a98ecd7d.png
cstl-view-64479792-41aa-4267-9f9f-0c5829aaa3c2.png
cstl-view-be518aca-e95a-40e9-8e55-ee7d972cdebe.png
cstl-view-e3869298-94ce-4122-beca-a9b58cc543fe.png
cstl-view-d3977daa-b21e-4587-9111-248e66685465.png
cstl-view-a69bde29-fe8f-42f5-8e66-e4c9bc10dcaf.png
cstl-view-dd9cf0c7-0859-4adf-870f-81c209c419c2.png
cstl-view-878ec0c7-9460-48bb-9aee-f153869dbea9.png
cstl-view-581d5e95-b89b-4dcc-9659-958f8e03714d.png
cstl-view-5df2d2b9-db08-4fa5-b659-f6eb6cd0afe9.png
cstl-view-a7d46f83-d018-4d15-9284-f321f1f5eb55.png
cstl-view-34952a3e-0632-4333-9224-9e9f8593eade.png
cstl-view-b12d06be-53eb-4cc4-a7b1-a177ff01a823.png
cstl-view-1e9d271d-32dd-4d20-b14e-ba80c2e3c9ed.png
cstl-view-caf0b08d-a4b0-4d7e-9743-d8e775db7504.png
cstl-view-11957d5c-2870-48fe-8556-d21d717dc8b0.png
cstl-view-a84d0970-2fd6-419b-84ce-daff29caf89a.png
cstl-view-313436b4-5e10-4229-baf5-a31aa095a751.png
cstl-view-cdf4c530-fffc-42d6-ac11-340afe4c4dc6.png
cstl-view-8a022f1b-600d-4f65-b2ce-d92d4f60f3dd.png
cstl-view-d3ed8af5-ff3a-49b5-a4f6-9fc1097d33b7.png
cstl-view-e9599dd7-0c15-48c9-9b8e-78bdd2fba90b.png
cstl-view-ee47aaa0-fda5-48fb-999e-03651310d35f.png
cstl-view-0730e9e2-adc7-41fd-a362-de64769b681c.png
cstl-view-d237212f-240a-4f8f-a907-9d0dd77e6a51.png
cstl-view-a45c0805-00b0-4b6f-9bce-de8edcc1f463.png
cstl-view-52b33e33-ba24-4e57-b7ac-95fd4f99bdf3.png
cstl-view-de873ef2-bcde-4c6e-bf86-d600b7e16e15.png
cstl-view-32bdd216-0291-4801-86c9-d7d748b7ed3c.png
cstl-view-8074aefa-7f75-4d90-bfea-b876f53f6c89.png
cstl-view-30a43d0a-f163-4aa4-82cf-4eff83824b68.png
cstl-view-c3e44a9f-0d5f-474e-990c-9830de17651c.png
cstl-view-6bb02d26-1101-4729-bb82-2c31457c70b7.png
cstl-view-405ef767-4827-4a65-b51f-fc38cedc3bd2.png
cstl-view-5b889616-7402-44e8-b07e-87b2e05e7e97.png
cstl-view-f30d2b15-545a-42a5-803b-3f2e0415958c.png
cstl-view-e82e0b1c-1902-493f-a82a-ea3202be0093.png
cstl-view-6951d78c-a1ae-4793-9133-0fbdea9755fc.png
cstl-view-bad7aa30-5605-48f0-ba04-37da42d754a0.png
cstl-view-a48d49ec-12d4-4284-9789-87895ff576f0.png
cstl-view-aa3fe320-3cb5-4aa2-a289-7fa514a4baec.png
cstl-view-8fe5c8cc-ed4e-450c-b726-076b668dc82f.png
cstl-view-f15816e9-90aa-4503-9849-39ee572b5e44.png
```

</details>

## Revisions

| Local commit | Result |
| --- | --- |
| `d7bc094`, `999f1ca`, `a1e8564` | Initial scope, independent guide check and host runbook |
| `6b050ec`, `7675ca7`, `bb7291b`, `966da7e` | Recovery request, session checks, inventory and one conversation pattern |
| `7b108be` | Offline presentation |
| `51b53c8`, `1131dcc`, `76c7bde` | Local shorthand plan, independent checks and implementation |
| `be14a38`, `a713792`, `4b89500` | M5 scope, isolated routing checks and local socket selection |
| `b580f20` | Illustrated communication paths and operator-directed retention |

`Field-Guide.html` SHA-256 `54823b072d0a5f10b9119bb9607e531cdf57647871ce87fdd94ca53bd5ec5330`.
Private generated `Constellation.html` SHA-256 `108ec82306b133467c2cc2f3a396e5db41ef289a1e0f4b9f4ed4ddf23ccb0a23`.
