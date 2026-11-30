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
