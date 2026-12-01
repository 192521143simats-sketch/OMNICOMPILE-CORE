# Open installed native workers from network links

Windows and Android worker version 0.1.4 add `omnicompile-worker://join?url=...`.
The encoded value is only the public network invitation, never an enrollment
credential or an authorization command. Web worker enrollment is unchanged.

After choosing Windows or Android on the existing network page, the user clicks
“Become a Worker - open ... app”. Windows invokes the registered application
protocol. Android uses a package-scoped browser intent for `org.omnicompile.worker`,
with a fallback to that network's Android enrollment/download page. No timer
claims that installation is detected. Verified, authorized downloads stay visible
even if app launch is cancelled, unsupported or unavailable. After installation,
click Open again to deliver the link without copying it manually.

An existing 0.1.3 installation must be updated once: it has no handler for this
protocol. Downloading a file does not itself install or register an application.
Browsers can prompt for permission to open the app. No browser installation
inventory, local-port scanning or automatic installer execution is performed.

## Native behavior and authorization

- Windows NSIS packaging registers the scheme; the packaged app also registers
  itself at startup. Both startup arguments and second-instance events are parsed.
  The single application window is raised and the join field filled. A new link
  unchecks consent. Neither receiving a link nor focusing the window enrolls a
  device or starts a new worker. Existing identities are not overwritten.
- Android's exported, browsable MainActivity handles this host/scheme, including
  `onNewIntent` while running. It fills the network field and resets consent.
  Existing enrollments require an explicit Leave before switching networks. The
  existing Inspect network and Become a Worker consent steps remain mandatory.
- A generation-scoped inspection gate rejects a delayed response for an older
  Android link, so filling a new link cannot reuse that earlier inspection.
- Both parsers reject malformed routes, credential-bearing URLs, file/command
  schemes, extra parameters and ambiguous repeated URL fields. Native launch does
  not fetch or execute code from the supplied URI. Users inspect the HTTPS
  coordinator and authorize contribution through the existing controls.

## Verification and packages

Windows parser/settings tests and web routing/installation/link tests pass.
The actual staged Electron app passed isolated cold and running-instance prefill,
consent reset, malformed-link rejection and absence of automatic enrollment.
Its fixture used a separate empty data directory and did not register an OS-wide
handler or change the installed user's identity. The Windows x64 0.1.4 installer
is an **unsigned development build**, not a signed release.

All 43 Android unit tests and the debug APK build passed after the inspection
gate change. Twelve Windows parser/settings tests and 13 focused web tests passed,
as did web/Windows typechecks and frontend builds. An intermediate frontend build
caught a non-UTF-8 label introduced during editing; it was corrected before the
successful production build. At that checkpoint no Android device was attached. Browser click and installed
Windows OS association still required device acceptance after upgrading.
Build outputs, local test state, tokens and signing keys remain ignored by Git.

Version 0.1.4 packages were copied into the existing private download distribution.
The public `/api/distribution` metadata matched both actual package byte counts
and SHA-256 checksums. Vercel's production bundle contains both native link paths;
the local frontend image was also rebuilt. Normal startup, public login, ticket
issuance and authenticated WSS checks passed after restoring Docker's K: storage.
No database reset or worker enrollment was performed for this change.

References: [Electron protocol handling](https://www.electronjs.org/docs/latest/tutorial/launch-app-from-url-in-another-app),
[Chrome Android intents](https://developer.chrome.com/docs/android/intents).


## Physical Android acceptance: 2026-12-01

Android 0.1.5 (version code 5) uses singleTask to reuse the worker window.
On Samsung SM-M055F / Android 16, all three isolated instrumentation tests passed:
browsable OS URI cold/warm prefill, same resumed activity instance, consent reset,
invalid-link rejection without enrollment; portable computation/cancellation;
and Android Keystore roundtrip without plaintext credentials.

Initial handoff runs failed ActivityScenario cleanup. Device logs showed its
intent-matching observer ignored lifecycle transitions after the app correctly
updated its intent. The fixture restores only its own original launch intent
before destruction, retaining all content, consent and same-instance assertions.
The final run reports OK (3 tests); ignored logs are in
.runtime/android-link-device. All 43 unit tests and the APK build also passed.

The main package was absent when checked during this session. The verified
0.1.5 APK was installed; its installed bytes match the built APK exactly.
Earlier enrollment retention cannot be confirmed for this fresh installation.
Only disposable acceptance packages were removed. No live enrollment or database
reset occurred. OS intent handoff is verified; Chrome browser clicking and live
server-assisted C/Python/Java compilation were not part of this device test.
Normal application startup passed. The Android package remains a debug build;
Windows remains 0.1.4 unsigned development.
