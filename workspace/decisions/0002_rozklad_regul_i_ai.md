# 0002 — Rozkład odpowiedzialności: reguły na serwerze, AI w przeglądarce

- **ID:** 0002
- **Status:** Zaakceptowany  <!-- Proponowany | Zaakceptowany | Odrzucony | Wycofany | Zastąpiony przez XXXX -->
- **Data:** 2026-05-30
- **Powiązane:** REQ-009, REQ-010, REQ-011, REQ-013, REQ-014, NFR-001, NFR-002, task 000001, ADR 0001

## Kontekst
Przy przeglądzie specyfikacji użytkownik rozstrzygnął dwie powiązane kwestie:
- **silnik reguł** ma być **autorytatywny po stronie serwera**;
- **AI** ma być liczona **w przeglądarce (Web Worker)**.

AI przeszukuje drzewo gry, więc musi lokalnie (w kliencie) generować legalne ruchy
i stosować je w wariantach — czyli potrzebuje logiki reguł także po stronie klienta.
Jednocześnie reguły mają pozostać autorytatywne na serwerze. Trzeba więc ustalić,
gdzie żyje kod reguł, by nie zduplikować ani nie rozjechać logiki (NFR‑002).

## Rozważane opcje
1. **Współdzielony `core` (TS) używany na serwerze i w kliencie; serwer autorytatywny.**
   - **Zalety:** jedna implementacja reguł (brak rozjazdu); serwer waliduje/stosuje
     ruchy autorytatywnie; klient używa `core` do podpowiedzi legalnych ruchów (UI) i
     do AI w Web Workerze; spójne z ADR 0001 (full‑stack TS).
   - **Wady:** ten sam kod uruchamiany w dwóch środowiskach (Node + przeglądarka) —
     `core` musi być wolny od zależności platformowych.
2. **Reguły tylko na serwerze; klient odpytuje API także w pętli AI.**
   - **Zalety:** jedno miejsce wykonania reguł.
   - **Wady:** AI robiłaby setki/tysiące zapytań HTTP na ruch → niewykonalne wydajnościowo;
     sprzeczne z „AI w Web Workerze”.
3. **Dwie osobne implementacje reguł (serwer i klient).**
   - **Zalety:** brak wymogu izolacji platformowej.
   - **Wady:** **duplikacja i ryzyko rozjazdu** reguł (łamie NFR‑002); większy koszt utrzymania.

## Decyzja
Wybieramy **Opcję 1**. Moduł **`core` (TypeScript, bez zależności platformowych)** jest
**współdzielony**:
- **Serwer (`server`)** jest **autorytatywny**: `POST /api/legal-moves`, `POST /api/apply-move`
  wykonują się na `core` i są źródłem prawdy o stanie po ruchu (REQ‑009/010/011).
- **Klient (`web`)** używa `core` do (a) natychmiastowych podpowiedzi legalnych ruchów
  w UI oraz (b) **AI w Web Workerze** (REQ‑014, §5.3). Ruch wybrany przez AI lub gracza
  jest zatwierdzany autorytatywnie przez `POST /api/apply-move`.

## Konsekwencje
- **Pozytywne:** jedna implementacja reguł (NFR‑002); responsywne UI i nieblokująca AI
  (NFR‑001); serwer pozostaje autorytatywny; gotowość pod ewentualny tryb online.
- **Negatywne / koszty:** `core` musi być **izomorficzny** (działać w Node i w przeglądarce)
  — zakaz zależności od API platformowych w `core`; build `core` do formatu używalnego
  przez Web Worker (bundling przez Vite).
- **Wpływ na środowisko:** brak — decyzja czysto projektowa (rozkład reguł/AI), nie zmienia obrazu.
- **Wpływ na specyfikację/architekturę:** odzwierciedlone w `01_specification.md` §5.2/§5.3
  oraz `02_architecture.md` §3/§4 (core współdzielony, AI w workerze).
