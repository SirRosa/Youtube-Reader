# Progress

2026-11-30 — v0.1.0
- PLAN: zapisany w pierwszym commicie.
- MVP: zaimplementowano MV3, panel, ikonę, TXT/JSON, schowek, komentarze i kontrakt ReMCP.
- Testy funkcji rdzenia: 11/11 PASS (wykonane na funkcjach generujących kod repo, kontrolowane atrapy elementów, nie rzeczywisty DOM). Testy: classic/modern selector declarations; row with Polish characters; hour timestamp; malformed row rejected; empty row rejected; sorted deduplication; metadata and transcript in TXT; optional comments excluded; comment sample and status; safe filename; no fabricated transcript.
- Testy składni i powtórzenie testów Node w CI: skonfigurowane, wynik niezweryfikowany.
- Chrome + YouTube + ReMCP end-to-end: NOT_RUN. Nie potwierdzono instalacji, dostępności obu filmów, kompletności panelu, schowka ani komentarzy.
- Następny etap: runtime zgodnie z AGENTS.md; poprawki selektorów na podstawie dowodów.
