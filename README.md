# YouTube Reader 0.1.0

Rozszerzenie Chrome MV3 — tytuł, kanał, URL, opis, transkrypcja z panelu YouTube i opcjonalna próbka komentarzy. Brak płatnego API, serwera i automatycznego wysyłania danych.

## Instalacja
1. Pobierz repo (Code → Download ZIP) i rozpakuj.
2. Otwórz `chrome://extensions`, włącz tryb dewelopera, wybierz „Załaduj rozpakowane” i wskaż katalog `extension`.
3. Przypnij YouTube Reader. Odśwież istniejące karty YouTube. Kliknięcie ikony kopiuje i inicjuje pobranie TXT. Panel YouTube → GPT umożliwia zaznaczenie komentarzy (20/50/100), eksport TXT/JSON i ponowne kopiowanie.

## GPT / ReMCP
Agent używa osobnej karty Chrome i jawnego przycisku „Przygotuj dla GPT / ReMCP”; bez przejmowania myszy i bez zmiany schowka. Szczegóły: [AGENTS.md](AGENTS.md). Nie jest to nowy natywny tool MCP; wymaga działającego ReMCP CDP oraz zainstalowanego rozszerzenia.

## Ograniczenia
Odczyt natywnego panelu, nie rozpoznawanie audio. YouTube wybiera domyślną ścieżkę napisów (automatyczną lub autorską); brak gwarancji typu i pełności. Komentarze to próbka głównych w aktualnym sortowaniu. Brak dostępnych napisów daje jawny status. Schowek w tle może zostać zablokowany; agent odczytuje DOM zamiast schowka. Rzeczywisty test YouTube pozostaje otwarty.

## Testy
`node --test tests/core.test.cjs`. Zobacz [PROGRESS.md](PROGRESS.md), [BUGS.md](BUGS.md) i [PLAN.md](PLAN.md).
