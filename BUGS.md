# Błędy, ryzyka i rozwiązania

| ID | Problem | Rozwiązanie / status |
|---|---|---|
| B-001 | Dwa warianty panelu transkrypcji | Obsługa starych i nowych selektorów; runtime OPEN. |
| B-002 | Brak napisów lub zmiana DOM | Jawny status unavailable; bez wymyślania treści. |
| B-003 | SPA może pozostawić stary film w DOM | Weryfikacja video-id, URL i generacji nawigacji; test runtime OPEN. |
| B-004 | Schowek niedostępny w tle | ClipboardWrite, fallback copy, niezależny od schowka tryb agentowy; runtime OPEN. |
| B-005 | Wirtualizacja/późne ładowanie segmentów | Ograniczone przewijanie, deduplikacja, stabilizacja i status partial; pełność nadal niegwarantowana. |
| B-006 | Komentarze ładowane leniwie | Limit 20/50/100, ograniczone przewijanie, status partial/unavailable, bez odpowiedzi. |
| B-007 | Brak pewności typu ścieżki | Domyślna ścieżka YouTube, etykieta jeśli dostępna; bez wymuszania ASR. |
| B-008 | Treści mogą zawierać prompt injection | Dane jako niezaufane źródło; brak wykonywania instrukcji, brak automatycznego przekazywania danych. |
| B-009 | Testy rzeczywiste niepotwierdzone | Testy rdzenia wykonane; wymagany Chrome/ReMCP E2E. |

Referencje: https://developer.chrome.com/docs/extensions/reference/manifest/content-scripts ; https://developer.mozilla.org/en-US/docs/Mozilla/Add-ons/WebExtensions/Interact_with_the_clipboard ; https://github.com/obsidianmd/obsidian-clipper/issues/946 (zmiany DOM i problemy timedtext). Nie używamy wewnętrznego API YouTube.

## Runtime findings — 2026-11-30
- B-010: Default Chrome has no CDP listener. Resolved via isolated Chrome for Testing, loopback 9237; no changes to main Chrome.
- B-011: CfT Windows binary is unsigned (known distribution property). Verified archive MD5 against official GCS HTTPS metadata; recorded SHA-256 FDA73CA9FFC7F02C5C85165CB472152540A76A7CECD8EC11314EA781E4454109. No Windows policy changes.
- B-012: PowerShell file execution blocked by existing policy. Do not bypass; use normal Node.js launcher `scripts/reader-browser.cjs`, which uses read-only native listener inspection and CDP Browser.close. Start/stop verified.
- B-013: Native comment pagination stalled at 20/50; scrolling visible top-level continuation triggered additional page (20 -> 40 on nYch_TIkq6w). Initial patch accidentally generated single-element selector due to JS replacement-string dollar escaping. Corrected to explicit Array.from(document.querySelectorAll(...)) in b554eb54; verified committed postimage. Optional comment exceptions no longer invalidate transcript. Retest pending.
- B-014: Native track label empty for both films. Transcript matched native panel count; cannot claim ASR provenance. No invented captions.

- B-013 RETEST PASS_SCOPED: both target videos returned 50 distinct comments, 60 native threads loaded, ready state; whole JSON read and parsed. Larger limits and other videos not verified.
