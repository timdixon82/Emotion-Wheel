# Optional Google Drive connection — development

Status: local development on `codex/google-drive-sharing`. Do not merge, tag,
push a release, or change Pages deployment until local testing is complete and
Tim authorises release. Google Drive remains optional; the local app and file
backups must keep working without a Google account or Google scripts.

Test Google project: **Emotion Wheel Test**, `emotion-wheel-510615`, project number `391356585675`.
Drive and Picker APIs have been enabled. OAuth branding is created with
`[owner account, redacted]` for support and developer contact. Tim approved Google's
User Data Policy; the OAuth configuration is created in External / Testing mode,
with `[owner account, redacted]` and `[second test account, redacted]` added as test users. The approved Web client
authorises `http://localhost:8765` and the approved private Tailscale HTTPS origin described below. The approved Picker key
is created with website restrictions `http://localhost:8765/*` and
`https://docs.google.com/*`, and API restrictions for Drive and Picker only.
The consent configuration declares `drive.file`, `openid` and `userinfo.email`. Drive access remains per-file; the basic identity scopes display the verified connected email.

The browser credentials are configured in ignored
`assets/google-drive-config.local.json`; no OAuth client secret is stored. Local
configuration checks passed and the real Google sign-in library loaded. Tim
selected `[owner account, redacted]` and completed Google's prompt; the app received the
Drive connection and enabled its controls. The owner upload/download round-trip
passed with one synthetic Happy record. The second account opened and refreshed
the shared backup, and a revocation test blocked further reading. The in-app browser did not expose Google's
account popup to automation, so Tim completed account selection directly.

The local preview now has explicit connection, saving and shared-preview controls.
The transport now supports protected current-file updates, two-way sync, dated backups with comments, backup restore and read-only shared datasets. Development credentials belong in ignored
`assets/google-drive-config.local.json`, with `clientId`, `apiKey`, `appId` and
`origins` (including `http://localhost:8765`). The committed configuration now contains the production public client ID and restricted browser key. Only localhost checks for the ignored development file. Google sign-in is prepared when a Google data page is opened; connection and authorisation still require an explicit Connect action.

## Google setup

### Private phone preview

Use Tailscale Serve to test this branch on a phone without deploying to Pages.
The Mac must remain awake and the phone must be connected to the same tailnet.
The preview server serves only the app, assets and documentation; repository
metadata, directory listings and the ignored local credential file are blocked.

```sh
python3 scripts/preview-server.py
/Applications/Tailscale.app/Contents/MacOS/Tailscale serve --bg http://127.0.0.1:8787
```

Preview address: `https://tims-macbook-pro.cod-hammerhead.ts.net/`.
This is a new browser origin: localhost records and settings do not appear
automatically. Use synthetic records or explicitly open the existing test Drive
file. Keep the production site and real data separate during testing.

Google configuration for this address requires approval and then saving the
exact HTTPS origin in the existing test OAuth client, and its `/*` referrer in
the restricted Picker key. Retain localhost and `https://docs.google.com/*`.
After those changes are saved, restart the server with:

```sh
python3 scripts/preview-server.py --google-origin https://tims-macbook-pro.cod-hammerhead.ts.net
```

This serves the browser credentials through the normal public configuration
endpoint only for the preview process; it does not change the committed blank
production configuration or expose an OAuth client secret. Tim approved the
Google changes on 5 October 2026; both were saved and the HTTPS configuration
endpoint was verified with the preview origin present. Phone sign-in remains
to be checked after Google's configuration propagation.

To stop access, stop the Python preview process and disable this proxy:

```sh
/Applications/Tailscale.app/Contents/MacOS/Tailscale serve --https=443 off
```

Use a dedicated Google Cloud project owned by Tim. Begin in Testing with only
named test accounts. Do not enable billing or publish the OAuth app for this
local test.

1. Create the project at https://console.cloud.google.com/projectcreate.
2. Enable Google Drive API and Google Picker API in APIs & Services → Library.
3. Configure Google Auth Platform branding with Emotion Wheel, a support email
   and developer contact email. Use External audience so personal Google
   accounts can participate; remain in Testing and add owner and recipient test
   accounts.
4. Request `openid email https://www.googleapis.com/auth/drive.file`. The identity scopes display the connected account; the Drive scope permits
   access to app-created or explicitly selected files. It is write-capable;
   Google's Viewer permission on a shared file separately prevents a recipient
   from writing to that file. Do not request access to all Drive files.
5. Create a Web application OAuth client. For local testing register
   `http://localhost:8765` as an authorised JavaScript origin. Keep the client ID
   and project number (Picker app ID); do not put a client secret in the app.
6. Create a browser API key for Picker, restricted to Drive and Picker APIs and
   the required website referrers. Google's current Picker guidance requires
   both the local app origin and `https://docs.google.com/*` because Picker uses
   a Google-hosted iframe. Use a separate development key/client if a production
   configuration already exists.
7. Verify owner write access and a different account's Viewer access locally.
   Possessing a file ID does not authorise the app. The recipient may need to
   choose the shared file in Picker once.

Credentials to configure: OAuth client ID, project number and restricted browser
API key. Keep access tokens in memory, never in local storage, URLs, analytics,
logs, or backups. Sign-in passwords and verification codes stay in Google.

Google pages:

- [Drive and Picker browser setup](https://developers.google.com/workspace/drive/picker/guides/web-picker-sample)
- [Per-file access](https://developers.google.com/workspace/drive/api/guides/api-specific-auth)
- [Browser authorisation and token expiry](https://developers.google.com/identity/oauth2/web/guides/use-token-model)
- [File sharing](https://developers.google.com/workspace/drive/api/guides/manage-sharing)

## Implementation sequence

1. Add an isolated Drive adapter and local tests for denied/expired access,
   malformed files and preservation of complete JSON snapshots.
2. Load Google Identity Services and Picker only after an explicit Connect or
   Open shared data action. Add accessible Maintenance controls, account/file
   selection, save status and disconnect. Retain all existing offline features.
3. Reuse backup generation and validation. Use an ordinary Drive JSON file,
   rather than the unshareable hidden `appDataFolder`. Separate received shared
   records from the personal log; fetching shared data must not change personal
   records, capture settings or rating scale.
4. Create app links containing a file ID in a fragment, never an access token.
   First version: explicit saving and read-only shared preview with Refresh.
   Owners review and confirm named recipients’ Viewer access in the app, with notification off by default.
5. Add automatic saving only after validating concurrency protection against
   real Drive responses. Preserve recoverable snapshots, mark pending changes,
   handle failed/ambiguous uploads, and prevent silent overwrites. Multi-device
   reconciliation needs a common baseline and deletion tracking as well as
   record IDs and modification dates; importing backups alone is not sync.
6. Update the privacy notice for optional uploads to Google, authorised-reader
   downloads and local copies. Disconnect retains local data and does not delete
   Drive files. Revoking Drive access cannot recall copies already downloaded.

## Local verification and release gates

Run the baseline with `node tests/context-analysis.cjs` and the Drive adapter
checks with `node tests/google-drive.cjs`. Run `node tests/google-drive-ui.cjs` for
optional connection, shared preview isolation, explicit saving and cancelled
sign-in checks. Serve the repository on the registered origin using
`python3 -m http.server 8765 --bind 127.0.0.1`, then open
`http://localhost:8765`. Local browser storage is separate from the live site's
storage; use synthetic records for testing.

Before release verify:

- No Google requests or sign-in requirement during normal local-only use.
- Explicit connect, declined consent, token expiry, reconnect, wrong account and
  disconnect with local data retained.
- Full JSON preservation of notes, fields, tags, settings, IDs and rating scale.
- Private shared-file access for a named Viewer, rejected uninvited account,
  revoked access, and shared preview isolation from personal records.
- Missing/deleted/oversized/malformed/newer-schema files; cancelled imports.
- Offline recording and pending saves; failed uploads; interrupted page loads.
- Before automatic sync: concurrent edits, record deletion, settings and scale
  conflicts, stale tab writes and safe recovery from each failure.
- HTML validation, existing regression checks, keyboard use, narrow viewport,
  screen-reader announcements, and Tim's iOS VoiceOver confirmation.

The local adapter tests alone do not establish that OAuth, Picker, or real Drive
permissions work. Owner OAuth and Picker have now passed a real round-trip;
recipient Viewer reads and revocation have also been tested separately. Keep the live
release unchanged throughout.

## Local test results — 4 October 2026

The initial three Node suites above, JavaScript syntax checks, HTML validation for
`index.html` and `pages/privacy.html`, and `git diff --check` passed.

At `http://localhost:8765`, a synthetic Happy entry with a note was recorded,
retained after reload, found through log search, and counted correctly in charts.
Connecting without credentials reported that Google Drive is not configured,
kept upload/open/disconnect controls disabled, loaded no Google scripts, and
preserved the synthetic local entry. No browser errors were observed; GoatCounter
reported that localhost pageviews were not counted. A chart instruction that
incorrectly fixed the full bucket level at 10 was changed to refer to the highest
level of the configured scale.

The local browser is available for manual testing. Real owner Google sign-in,
upload, Picker selection, download and refresh passed. Cross-account Viewer
reading, refresh and revocation also passed. At that initial test stage, saving created a new backup. The later sync, current-file, restore and backup-table work is described below; those initial checks do not establish coverage of the latest features.

Tim approved uploading only the single synthetic Happy record and test settings.
One `Emotion Wheel backup.json` was created privately in the owner account.
The JSON read back from Drive matched the local backup's version, schema, scale,
settings, tags and entries exactly, including the note, ID and timestamps.
Opening it in the app showed a separate read-only preview. Refresh succeeded;
closing the preview left the original local log at exactly one entry.

The real download initially failed because the adapter rejected redirects.
Google's [download example](https://developers.google.com/workspace/drive/api/guides/manage-downloads)
follows them. Only the media GET now follows redirects; metadata and uploads
still reject them, and cookies are omitted on every request. The
[Fetch standard](https://fetch.spec.whatwg.org/#http-redirect-fetch) removes the
Authorization header on a cross-origin redirect. Regression checks cover this
distinction and passed after the fix.

The synthetic file was then shared with `[second test account, redacted]` as Viewer with
Notify people unchecked. Drive confirmed access updated, the recipient's Viewer
role and Restricted general access. After recipient sign-in, opening the link
correctly requested per-file selection in Picker. Picker listed the shared
synthetic file, but selecting it twice initially produced `Failed to fetch`.
Network failures now identify
whether checking access, downloading or saving failed, without including raw
credential-bearing error details. After reload and another recipient sign-in,
the link opened successfully without another Picker selection, and Refresh
succeeded. The original cause of the earlier fetch failure was not established.

Removing the recipient's Viewer grant made Refresh fail while checking access
and cleared the shared preview. A direct Drive visit explicitly signed in as
`[second test account, redacted]` showed `Access denied` / `You need access`, independently
confirming permission removal. Disconnecting retained exactly the one original
synthetic local record. The app's denied refresh surfaced a network error rather
than the tailored 403/404 message; do not claim that error classification is
verified for every real denial response.

Viewer access was restored for the controlled recipient after this test, with
email notification disabled and general access still Restricted, so Tim can
continue manual trials. A third, never-invited account and iOS VoiceOver still
need manual verification before release.

Additional preparation: regression checks now cover Picker selection, cancellation,
duplicate callbacks, wrong-file selection from a sharing link, denied refresh,
account changes during streamed responses, and disconnect during downloads.
Picker explicitly uses the app origin, failed refreshes discard the shared
preview, and Google initialisation failures release controls for retry. A linked
file access failure explains how an authorised recipient can select the file in
Picker to grant per-file app access. Both Drive suites are included in CI, using
Node 22 for this dependency-free app.

A browser-downloaded synthetic JSON backup was inspected successfully: schema,
scale, note, ID and timestamps were retained. Loading a shared fragment opened
Maintenance, removed the fragment from the address bar, loaded no Google scripts
and preserved the synthetic local log. Keyboard activation of Connect worked.
The native file chooser could not be controlled by the in-app browser automation,
so browser-level backup restoration remains a manual check; automated merge and
restore lifecycle coverage passes. Local checks run under Node 26.8.2; the new
CI steps have not run on GitHub because the branch remains local.

## Manual trial once Google credentials are configured

Use synthetic data throughout. Localhost data is separate from the live app.

1. Record an emotion with a note. Reload; check Logs and Charts. Save a JSON
   backup, then Load and merge that same backup; there should still be one copy
   of the entry.
2. Connect Google Drive, choose the owner test account, and authorise the
   per-file scope. Confirm that connecting alone creates no Drive file.
3. Choose Save a copy. Open the resulting Drive file and check that its sharing
   is restricted. Grant the recipient test account Viewer access through Drive.
4. Copy the Emotion Wheel sharing link. In a separate browser profile signed
   into the recipient account, open it, connect, and select the same shared file
   in Picker if requested. The recipient's personal log must stay separate.
5. Check the shared log and counts. Close and disconnect; personal records must
   remain. Test a cancelled sign-in and a cancelled Picker selection.
6. Test an uninvited account, then revoke the recipient's Drive access and refresh.
   Access must fail without changing personal data. Previously downloaded copies
   cannot be recalled.

Local sharing links use `http://localhost:8765/` and are for testing in another
profile on the same computer. Cross-device testing needs a reachable test origin
and corresponding OAuth/key restrictions before release. Each save creates a new
snapshot and sharing link; the current preview does not update an earlier copy.

## Multiple datasets and guided sharing

The dataset selector now uses the existing Logs and Charts for shared backups.
It displays share owner, file name and short ID, with editable local labels.
Shared Entry and log actions are disabled; Maintenance continues to manage local data.
Only file IDs and labels persist; shared records, tokens and connected email stay
in memory. Selecting or refreshing a shared file rechecks Drive access. Removing
a dataset removes its bookmark without changing Drive.

Guided sharing reviews the complete snapshot and recipient before confirming
Viewer access. Email notifications are unchecked by default. Saving still creates
an explicit snapshot; automatic sync and protected updates are not implemented.

Run `node tests/review-datasets.cjs` alongside the other three suites. Regression
coverage includes all chart families, scales, filtering, local exports, 20 shared
files, aliases, cancellation races, owner/account labels, and confirmed Viewer
permission requests. The live browser also verified Google email identity for both controlled accounts,
shared Logs and Charts, and switching back to the unchanged local log. In-app
sharing confirmed the existing synthetic file’s Viewer access for
`[second test account, redacted]`, with notification off. The recipient then loaded that same
file: connected account `[second test account, redacted]`, share owner `[owner account, redacted]`,
Entry disabled, and the owner-only sharing control disabled. No additional
Drive file was uploaded. Twenty-file switching and cross-scale charts were
verified with synthetic regression fixtures, rather than twenty real Drive files.
All four Node suites, JavaScript syntax, HTML validation and diff checks passed.
Device VoiceOver and narrow-screen manual checks remain release gates.

Google identity reference: https://developers.google.com/identity/openid-connect/reference

## Two-way sync development

Two-way reconciliation now compares the last successful common baseline with
local and Drive copies. IDs distinguish entries; deletions are represented by
tombstones in `driveSync.deletedIds`, and propagate after a common baseline is
established. A deletion versus a concurrent edit pauses sync. Tombstones are
not automatically pruned: an older device must not reintroduce removed records.
Settings, schema and rating-scale conflicts pause rather than silently convert.

Explicit confirmation enables one owned editable file. Sync polls every 15
seconds while connected, pauses on failure, and requires confirmation after
reload or reconnection. A recovery snapshot precedes applying remote data.
The baseline is stored locally, with full own records, unlike shared bookmarks.
Drive updates use the v2 JSON ETag and an exact If-Match header, create a new
revision without pinning it (Drive allows only 200 kept-forever revisions per
file, and pinning every sync hit that limit with HTTP 400), and pause when Google rejects a stale update or cannot supply
a baseline. Revision limits must pause safely; there is no automatic revision
deletion. An ambiguous upload is not automatically retried.

Shared datasets are fetched afresh on link opening, selection and Refresh, with
`cache:no-store`; they are not automatically polled while viewed. Ordinary reload
selects local data, retains shared bookmarks, and requires reconnection/selection.
The shared status now includes its latest successful download time.

`node tests/google-drive-sync.cjs` covers reconciliation. The UI suite additionally
covers confirmed merge, local/remote additions, deletion propagation, persistent
baselines, conflicts and disconnect. Live ETag validation remains in progress:
two initial sync attempts failed during the baseline request, before upload.
Do not release until real stale-ETag rejection, owner updates, second-device
pulls/deletions and interrupted-write recovery have all been demonstrated.

References:
- https://developers.google.com/workspace/drive/api/reference/rest/v2/files
- https://developers.google.com/workspace/drive/api/reference/rest/v2/files/update

The developer-only stale-update probe is limited to the approved synthetic file
on localhost. Starting sync was held disabled until that probe returned Google’s 412
conflict response; that live check has now passed. It currently encountered intermittent read failures and a
generic update error; expanded HTTP status reporting and a format-preserving
stale ETag test are ready for the next signed-in check. No successful live sync
is claimed. All five Node suites and HTML/JavaScript checks pass.

The live safety probe subsequently passed: Google returned the stale-update
conflict, and the UI reported that the synthetic backup was not overwritten.
The same signed-in session is now testing normal conditional updates. Intermittent
metadata network failures remain a separate reliability concern.

Read-only network failures now retry at most three attempts with short delays.
Writes are attempted once and pause on ambiguous failures. Regression coverage
verifies this distinction.

Normal conditional sync then succeeded on the same file with one synthetic
record. The common baseline was established and no extra Drive file was created.
A temporary edit-and-restore test of the synthetic note is in progress.

The live temporary note edit reached the existing Drive file and was verified
by refreshing its read-only dataset. The original synthetic note was then restored
locally, synced successfully, and verified by another Drive-backed refresh.
The single original entry ID and original record timestamp were retained; editing
advanced its modification timestamp as intended. Sync was paused after testing.
No additional file was created. Real second-device/offline/conflict-resolution
trials remain release gates; fixtures do not substitute for those trials.

The local-apply regression also exercises the production function directly:
active edits and stale local data reject application; quota failure rolls back
the writes and retains the full recovery snapshot.

## Simplified file management

Logs and Charts now show one labelled data selector. File actions, owner details,
renaming and the management selector are in Maintenance. Both selectors stay in
step; choosing or refreshing a file in Maintenance keeps that screen open.
The connected account remains a small header label when signed in.
Maintenance separates local backups, Google connection, your Drive backup/sync,
and files you can view. Duplicate file-opening and preview controls are removed
from the visible interface, and inactive management actions stay hidden. The
synthetic protection probe appears only with `?drive-debug=1`.

Browser checks confirmed the single review selector, hidden management actions
on review screens, the Maintenance selector staying on that page, and both
selectors returning to local data. Existing controller and review regressions
and HTML validation pass.

## Current-file and simplified controls (local branch)

Maintenance prepares Google Identity Services; Connect opens account selection in one click. Ordinary app opening without a shared link makes no Google request. Picker loads only when choosing a file. Tokens remain in memory.

Current data uses Emotion Wheel/Emotion Wheel current.json. Saving updates the same file, preserving its ID and Viewer permissions. Separate named, dated backups use Emotion Wheel/Backups. Folder/file app markers distinguish managed files; ambiguous duplicate folders or current files stop saving. The default limit is five backups. The oldest excess copies are shown for explicit Trash confirmation; current and unmanaged files are excluded.

Start Sync uses the current file and becomes Sync Now plus Pause Sync. Shared files are listed in Maintenance with View data, Edit name, Refresh and Remove; no link copying or sharing controls are offered there. View data opens Logs, with Entry and log editing disabled. Logs and Charts keep only the dataset dropdown.

These changes supersede the earlier snapshot-only and two-click connection notes. Live owner testing saved the existing synthetic file as current while preserving its ID, created six dated backups, prompted for only the oldest, and moved that one to Trash after explicit approval. Sync completed with the simplified controls and was paused afterwards. Alternate owned-file sharing and denied ownership are covered by mocked checks. Real second-device/offline testing remains a release gate. Nothing has been released.

Sharing now starts with one Share my data button. It defaults to the managed current file; Choose another file I own within the sharing form uses Picker and verifies ownership and sharing capability before enabling recipient confirmation. The selected filename is shown before granting access. After confirmation, a visible URL and Share link button use the browser share sheet where available, with a copy fallback.

Saving and automatic sync now share one section. Backup name, retention limit and folder details are inside collapsed Backup settings. Cleanup confirmation stays outside that disclosure so it is visible when needed.

The final sharing flow removes separate Review/Confirm screens: Share my data, enter a Google email, Give access and get link, then Share link or Copy link. The access button is the explicit Viewer grant. File choice and optional notifications are in collapsed Share options. The current filename and read-only scope are shown before that action. Existing current files reopen for sharing without a preliminary sync/upload. Done closes the result.

## Sync feedback and record conflict review

Save to Drive manually checks and merges both copies. When automatic sync has a target, the same button reads Sync Now and Start Sync reads Pause Sync. Status and last successful sync date sit directly beneath those controls. The connected-account button aligns with navigation, includes the last sync time, flags failures, and opens My Data at the relevant error when clicked. Last success/failure metadata is stored with the owned sync baseline; reconnect displays it only for its matching verified owner.

Record conflicts now show readable values from this device and Drive, with a choice for every conflict. Unrelated additions and edits are merged. Deletion/edit choices preserve tombstones when choosing deletion and restore the selected record when choosing to retain it. Settings and tag conflicts have separate choices. Incompatible rating-scale edits require choosing a complete dataset explicitly. Both originals are stored locally and uploaded as dated recovery backups before conditional update and local apply. A changed ETag, a changed local snapshot, an unfinished edit, or a failed backup stops resolution. Tests cover stale review, partial backup failure, unrelated additions, deletion choices, error navigation and successful recovery. No production release.

File-name editors now have larger full-width inputs, separate Save/Cancel, Enter/Escape support, and retain drafts through background UI updates. Backup filename, recipient email and sharing URL fields use the same larger height and width.

Data Shared with Me has its own navigation page for received-file bookmarks, naming, refresh and removal. My Data manages the user's own backups, sync and sharing. Incoming `#drive=` links open a separate inline page with Connect Google and Use my own data, keeping settings out of the recipient flow. Sign-in errors and access denials stay on this page, with account switching, explicit Picker authorisation and a Drive request-access link. The fragment stays until successful loading or cancellation so reload does not silently lose the requested file. Opening a hash link within the existing app follows the same flow.

The mobile menu contains the dataset selector and connected-account/sync summary. A compact read-only badge opens that selector for a viewed shared dataset. Desktop navigation uses a compact row. A persistent sync issue banner appears on all app pages, including after reload when the stored baseline contains an unresolved failure. My Data precedes Data Shared with Me in the menu. Help is a standalone accessible page with topic navigation and plain-language coverage of local storage, backups, Google, sync, sharing, revocation, ratings and updates.

Original-data backups for rating changes and schema updates can be saved directly to Drive, with connection offered when needed. These immutable backups never merge or overwrite the current file. The schema-update path reads and validates the latest owned current file and preserves both originals before local upgrade confirmation; it rechecks the Drive ETag before applying the local upgrade. Afterwards Save to Drive reconciles the latest copies. Sync normalises supported schema versions in memory, matches legacy records to existing IDs (or derives stable IDs), preserves ratings and unknown fields, saves both originals before rewriting an older Drive schema, and rejects future versions or ambiguous identities. Google's token flow still uses Google's account-selection window; the app's recipient prompt is inline.

Header status controls are now two small buttons: Google Connected/Disconnected opens account details in My Data, and Sync On/Off opens sync controls. The email and last successful date remain in My Data; screen-reader names also include the relevant details. The global issue banner carries failures, avoiding long status text in the header. Public help and unavailable-file messages use My Data and Data Shared with Me; historical development notes retain their earlier screen names.

When the connected device needs a local data upgrade, connecting checks the existing owned current Drive file read-only before upgrade decisions. Discovery never creates folders or files. The update banner explains conflicting or unsupported copies. Original-backup uploads remain a separate explicit action, with both local and remote originals protected before confirmation. Local file backups also retain the original schema while editing is locked.

## Production setup progress — 5 October 2026

Tim reports the phone/computer testing is complete. The separate **Emotion Wheel Production** project was created with Google-assigned ID `poetic-diorama-510718-i4`. The original project was renamed **Emotion Wheel Test**; its ID and credentials are unchanged.

Production OAuth app registration exists as Emotion Wheel with `[owner account, redacted]` as support/developer contact and External audience initially in Testing. Tim approved its Google API Services User Data Policy. Branding links were saved for `https://emotionwheel.timdixon.net/` and `https://emotionwheel.timdixon.net/pages/privacy.html`, with authorised domain `timdixon.net`. The privacy link must also be changed to this new path in the Google Cloud console. Production APIs and restricted credentials have since been configured, as recorded below. Domain/branding verification and public audience setup remain to be checked.

Production Drive and Picker APIs are enabled. A production web client and browser key were created after Tim’s approval. The web client allows only `https://emotionwheel.timdixon.net`; the key is restricted to Drive/Picker and the public site plus `https://docs.google.com/*`. Restricted public browser configuration is now in `assets/google-drive-config.json`; no client secret was retained. The declared scopes are `drive.file`, `openid` and `userinfo.email`, all listed by Google as non-sensitive. On 5 October 2026 the audience was moved to In production. Google verified and published the branding; the Verification Center confirmed no data-access verification is required for the configured non-sensitive scopes. Production sign-in was verified as [owner account, redacted], without uploading records. Files authorised to the test project may need to be selected again for the production app.
