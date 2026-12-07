# Jak współtworzyć projekt?

Każda pomoc jest mile widziana — zarówno od osób znających grekę lub teologię, jak i od programistów czy czytelników wyłapujących zwykłe literówki.

---

## 1. Zgłaszanie błędów w tłumaczeniu (bez znajomości kodu)

Jeśli zauważysz literówkę, nienaturalne polskie zdanie albo rozbieżność względem greckiego tekstu Rahlfsa:

1. Wejdź w zakładkę **Issues** w repozytorium:  
   `https://github.com/Hostek/apokryfy-septuaginty/issues`
2. Utwórz nowe zgłoszenie, podając:
   - **Księgę i miejsce** (np. `3 Machabejska 2,31` lub `Wstęp, sekcja 3`),
   - **Obecny tekst**,
   - **Proponowaną poprawkę** i krótkie uzasadnienie (np. greckie słowo/konstrukcję).

---

## 2. Edycja plików `.tex` (Pull Request)

Ponieważ pliki `.tex` są wspólnym źródłem dla PDF-a i strony internetowej, trzymaj się prostych konwencji rozpoznawanych przez `src/lib/tex-parser.ts`:

- **Rozdziały:** `\rozdzial{1}`
- **Wersety:** `\w{1}` bezpośrednio przed treścią wersetu (bez spacji po `}`)
- **Przypisy:** `\footnote{Treść przypisu...}`
- **Wstawki greckie:** `\textgreek{τέμενος}` (w grece politonicznej)
- **Wyróżnienia:** `\emph{...}` (kursywa) i `\textbf{...}` (pogrubienie)
- **Twarde spacje:** `~` przy krótkich spójnikach i skrótach (np. `3~Mch`, `w.~10`, `V~w.`)
- **Sekcje wstępu:** `\section*{Wstęp}` oraz `\subsection*{1. Tytuł sekcji}`

Nowe księgi powinny korzystać ze wspólnego stylu `\usepackage{apokryf}` (bez kopiowania preambuły).

### Weryfikacja zmian przed wysłaniem PR

1. Sprawdź, czy plik kompiluje się bez błędów w XeLaTeX:
   ```bash
   cd content/tex
   xelatex nazwa-ksiegi.tex
   ```
2. Sprawdź, czy strona WWW poprawnie parsuje treść i przechodzi testy buildu:
   ```bash
   npm run lint
   npm run build
   ```

---

## 3. Wersjonowanie tekstów

- **`v0.x`** — wczesny szkic roboczy
- **`v1.0`** — pełny tekst księgi wraz ze wstępem i przypisami
- **`v1.1+`** — rewizje po weryfikacji werset po wersecie z greką Rahlfsa oraz poprawki stylistyczne
