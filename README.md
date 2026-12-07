# Apokryfy Septuaginty

Otwarte, darmowe wydania studyjne niekanonicznych ksiąg greckiej Biblii (**Septuaginty / LXX**) w języku polskim — w formie czytelnej strony internetowej, plików PDF do druku oraz źródeł LaTeX (`.tex`).

Projekt gromadzi pisma międzytestamentalne nieobecne w kanonie Biblii katolickiej (m.in. 3. i 4. Księgę Machabejską, Psalmy Salomona, Modlitwę Manassesa oraz Psalm 151).

- **Repozytorium:** https://github.com/Hostek/apokryfy-septuaginty
- **Stan ksiąg:**
  - `Trzecia Księga Machabejska` — **v1.0** (dostępna online i w LaTeX)
  - `Czwarta Księga Machabejska` — **v1.0** (dostępna online i w LaTeX)
  - `Psalmy Salomona` — *w planach*
  - `Modlitwa Manassesa i Psalm 151` — *w planach*

---

## Metodologia i zastrzeżenie naukowe

Przekłady powstają bezpośrednio na podstawie greckiego tekstu krytycznego Septuaginty (edycja A. Rahlfsa) przy wsparciu modeli językowych AI oraz ręcznej redakcji.

Mają one charakter **pomocniczy, roboczy i lekturowy**. Do cytowań naukowych i pogłębionych studiów biblijnych zalecamy sięgnięcie po drukowane polskie przekłady akademickie:
- ks. Remigiusz Popowski, *Septuaginta, czyli Biblia Starego Testamentu wraz z księgami deuterokanonicznymi i apokryfami* (Vocatio),
- prof. Michał Wojciechowski, *Apokryfy z Biblii greckiej* (Vocatio).

Z perspektywy Kościoła katolickiego publikowane tu księgi należą do **apokryfów Starego Testamentu** (nie są księgami kanonicznymi ani natchnionymi).

---

## Architektura: `.tex` jako jedno źródło prawdy

Jedynym źródłem treści dla każdej księgi jest plik LaTeX w katalogu `content/tex/` (np. `content/tex/3-machabejska.tex`) oparty na wspólnym szablonie `content/tex/apokryf.sty`.

Na podstawie tego samego pliku `.tex`:
1. **Strona WWW (Next.js 16)** parsuje wstęp, rozdziały, akapity, numery wersetów, wstawki greckie oraz przypisy za pomocą parsera w `src/lib/tex-parser.ts`.
2. **Wydanie PDF** kompilowane jest lokalnie za pomocą `XeLaTeX` i umieszczane w `public/downloads/`.

---

## Uruchomienie lokalne

### Strona WWW (Next.js)

Wymagany Node.js 20+:

```bash
npm install
npm run dev
```

Aplikacja uruchomi się pod adresem `http://localhost:3000`.

Przed wypchnięciem zmian warto uruchomić:

```bash
npm run lint && npm run build
```

### Kompilacja PDF (XeLaTeX)

Wymagana dystrybucja TeX (np. TeX Live lub MiKTeX) z silnikiem **XeLaTeX** oraz czcionkami `TeX Gyre Pagella` i `CMU Serif`:

```bash
cd content/tex
xelatex 3-machabejska.tex
xelatex 3-machabejska.tex
```

Gotowy plik należy zapisać jako `public/downloads/3-machabejska-v1.0.pdf`.

---

## Struktura katalogów

```text
content/tex/            # Źródła ksiąg (.tex) i wspólny styl (apokryf.sty)
public/downloads/       # Skompilowane wydania PDF
src/
  app/                  # Podstrony Next.js App Router, OG images, sitemap, robots
  assets/fonts/         # Fonty TTF używane do generowania kart OpenGraph
  components/           # Komponenty czytnika, nawigacji i motywu (Papier/Noc/System)
  lib/                  # Parser .tex, katalog ksiąg, preferencje czytnika
```

---

## Jak pomóc?

Szczegółowe wskazówki znajdziesz w pliku [CONTRIBUTING.md](CONTRIBUTING.md). Każdą literówkę, zgrzyt stylistyczny czy uwagę filologiczną dotyczącą greckiego oryginału można zgłosić przez zakładkę **Issues** na GitHubie.

---

## Licencja

- **Kod aplikacji** (`src/`): licencja [MIT](LICENSE).
- **Teksty przekładów, wstępy i pliki `.tex`** (`content/` oraz PDF): udostępniane na licencji **CC BY 4.0** (swobodne kopiowanie, druk i rozpowszechnianie z podaniem źródła projektu).
