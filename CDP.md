# CDP / ReMCP — 2026-11-30

## Evidence
- Chrome 158.0.8127.89. Main instance launched without remote debugging flags. Existing unrelated headless instance uses a random port and `--disable-extensions`; untouched.
- Started dedicated Chrome headless with fresh `%LOCALAPPDATA%\YouTubeReader\CDP-Test`, `--remote-debugging-address=127.0.0.1 --remote-debugging-port=9237 --headless=new --no-first-run --no-default-browser-check --mute-audio about:blank`.
- Local `/json/version`: Chrome/158.0.8127.89. ReMCP `browser_tabs(endpoint=http://127.0.0.1:9237)` returned about:blank. `browser_evaluate` returned `{url:'about:blank',result:42,ready:'complete'}`. CDP transport PASS_SCOPED.
- Chrome launcher PID changed after relaunch/de-elevation; initial stop ownership check refused. Verified actual listener PID and exact profile/port flags before stopping only the owned browser. Port 9237 released. Test profile remains on disk. No desktop focus, restart, other agent process or main profile changes.

## Next step
- Dedicated persistent profile for YouTube Reader only, with unpacked extension installed once through Chrome's normal extension UI, then reuse it headless on demand. A visible setup needs user coordination; do not activate while other agents own desktop. Alternatively Chrome for Testing supports CLI extension loading; no additional browser downloaded in this test.
- Chrome 136+ requires a non-default directory for command-line remote debugging. Chrome 137+ branded Chrome removed `--load-extension`. Do not copy a live personal profile, bypass security controls, expose the port outside loopback, or attach to another agent's browser.
- Use explicit endpoint 9237 in all ReMCP browser calls, check availability and ownership first. Do not assume port 9222 is free or alter global ReMCP configuration. Confirm the extension is present in the dedicated profile before claiming end-to-end pass.
- Test HsOKwUwL1bE and nYch_TIkq6w as described in AGENTS.md. This test did not access either video or load the extension.

References: https://developer.chrome.com/blog/remote-debugging-port ; https://developer.chrome.com/blog/extension-news-june-2025 ; https://developer.chrome.com/docs/extensions/how-to/test/end-to-end-testing
