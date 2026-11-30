# Progress

2026-11-30 — v0.1.0
- PLAN: zapisany w pierwszym commicie.
- MVP: zaimplementowano MV3, panel, ikonę, TXT/JSON, schowek, komentarze i kontrakt ReMCP.
- Testy funkcji rdzenia: 11/11 PASS (wykonane na funkcjach generujących kod repo, kontrolowane atrapy elementów, nie rzeczywisty DOM). Testy: classic/modern selector declarations; row with Polish characters; hour timestamp; malformed row rejected; empty row rejected; sorted deduplication; metadata and transcript in TXT; optional comments excluded; comment sample and status; safe filename; no fabricated transcript.
- Testy składni i powtórzenie testów Node w CI: skonfigurowane, wynik niezweryfikowany.
- Chrome + YouTube + ReMCP end-to-end: NOT_RUN. Nie potwierdzono instalacji, dostępności obu filmów, kompletności panelu, schowka ani komentarzy.
- Następny etap: runtime zgodnie z AGENTS.md; poprawki selektorów na podstawie dowodów.

## Próba runtime — 2026-11-30
- INSTALL: PASS_SCOPED — ReMCP native UI snapshot Chrome potwierdza przycisk `YouTube Reader — kopiuj i pobierz TXT`.
- ReMCP device online, CDP readiness `unavailable`, `candidate_pages: 0`.
- Native UI fallback potwierdził obecność rozszerzenia, lecz nie uruchomiono eksportu: aktywna karta należy do równoległego GP-020, nie przejmowano fokusu.
- HsOKwUwL1bE i nYch_TIkq6w: NOT_RUN (CDP unavailable), nie jest to dowód błędu ekstrakcji.
- Następny krok: autoryzowany dostęp CDP do Chrome z zainstalowanym rozszerzeniem albo uzgodniony test native UI.

## CDP pilot — 2026-11-30
- Main Chrome without remote debugging; separate temporary headless Chrome from another project untouched.
- Dedicated headless Chrome 158 with fresh profile and explicit loopback port 9237: local endpoint, ReMCP browser_tabs and browser_evaluate PASS_SCOPED.
- Test instance stopped after checking listener ownership; port released. No focus or main browser changes.
- Extension installation in dedicated profile and both YouTube E2E tests remain NOT_RUN. Next step: one-time profile setup or Chrome for Testing. See CDP.md.

## Real end-to-end — 2026-11-30 — PASS_SCOPED
- Official Chrome for Testing 158.0.8127.88 win64 installed locally in `%LOCALAPPDATA%\YouTubeReader\cft-158.0.8127.88`; archive MD5 matched GCS HTTPS metadata. Unsigned binary documented in BUGS.md. Repo clone: `%LOCALAPPDATA%\YouTubeReader\repo`. Extension loaded in isolated ReaderProfile; main browser unchanged.
- Node.js launcher `scripts/reader-browser.cjs` start/stop verified via ReMCP (port ownership + graceful Browser.close). No focus, clipboard, audio, UE, other browser or Windows policy change. Port released at end: STOPPED_OWNED, exit 0.
- Tested extension commit b554eb54d71f5b4b4b10234152cc01d2e12bf098 on Windows Chrome headless, using explicit CDP 9237. Previous core tests 11/11 PASS, final selector correction syntax PASS. Initial comments 20/50; corrected continuation and failure isolation; both final exports ready.

| Video ID | Title | Channel | Description chars | Transcript segments/native DOM | Transcript words | Time range | Comments unique/requested | JSON chars |
|---|---|---|---:|---:|---:|---|---:|---:|
| HsOKwUwL1bE | Pixel Art Animation. Reinvented - Astortion Devlog | aarthificial | 765 | 35/35 | 904 | 0:00–4:25 | 50/50 | 26632 |
| nYch_TIkq6w | Explaining my Pixel Art Animation Process | aarthificial live | 510 | 101/101 | 2211 | 0:00–13:34 | 50/50 | 31826 |

- Both full JSON strings read in 7000-character chunks through ReMCP, concatenated and parsed; video ID verified. Both descriptions from page, transcript and comments status ok. No transcript or comment content committed. 50 distinct top-level comments per film, not all comments or replies. Auto-generated versus author-provided track not verified (empty label). Manual TXT/clipboard test, 100-comment mode, unrelated videos, no-caption and SPA race cases not reverified. GitHub Actions result not checked. Agent headless E2E PASS_SCOPED; broad product validation remains open.
