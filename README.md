# OMS QA Automation - Time4IT

Repozytorium stanowi rozwiązanie zadania rekrutacyjnego. Zawiera implementację frameworka testowego E2E w architekturze Page Object Model (POM) oraz odpowiedzi teoretyczne dotyczące architektury QA w systemach klasy OMS.

## 1. Podejście do QA

### Priorytetyzacja automatyzacji (Co automatyzować w pierwszej kolejności i dlaczego)
W systemach OMS kluczowy jest niezawodny obieg danych, a interfejs to często tylko narzędzie podglądu. Priorytetem jest automatyzacja warstwy API oraz webhooków. Skupiam się na krytycznych ścieżkach biznesowych, takich jak integracja ze sklepami (pobieranie zamówień) oraz komunikacja z kurierami i bramkami płatności. Zapewnia to najwyższy zwrot z inwestycji (ROI) i chroni procesy przynoszące realne zyski przed paraliżem.

### Obszary pozostawione do testów manualnych
Automatyzacja nie sprawdza się tam, gdzie koszty utrzymania przewyższają korzyści. Ręcznie weryfikuję wczesne, niestabilne integracje z niszowymi dostawcami. Oceniam również wizualne aspekty interfejsu (UX/UI) oraz skrajne i rzadko używane ścieżki awaryjne, takie jak wieloetapowe zwroty częściowe czy skomplikowane korekty na fakturach. Dodatkowo stawiam na sesje testów eksploracyjnych prowadzonych przy włączonym monitoringu.

### Strategia podziału testów (Smoke, API, Regression, E2E, Manual)
*   **Smoke:** Błyskawiczna walidacja zdrowia systemu. Sprawdzają działanie logowania i fundamentalnych endpointów. Uruchamiane po każdym deployu. W przypadku awarii wstrzymują cały pipeline.
*   **API:** Fundament architektury testowej w OMS. Są szybkie, odizolowane i niezawodne. Skupiają się na weryfikacji kontraktów, przetwarzaniu asynchronicznym i poprawnej obsłudze payloadów z systemów zewnętrznych.
*   **Regression:** Kompletny zestaw testów odpalany przed stabilnymi wdrożeniami. Zapewnia weryfikację logiki biznesowej, filtrów, uprawnień ról i operacji CRUD w całej aplikacji.
*   **E2E:** Utrzymywane w rygorystycznym minimum. Odtwarzają pełne przejścia z perspektywy klienta i operatora w oknie przeglądarki. Skupiają się na poprawności spięcia frontendu z backendem.
*   **Manual:** Aktywne poszukiwanie błędów w nowych funkcjach w ramach bieżącego sprintu. Analiza użyteczności oraz weryfikacja edge-case'ów niemożliwych do zasymulowania maszynowo.

### Plan działania na pierwsze 30 dni (Konkretne kamienie milowe)
*   **Dni 1-7:** Analiza architektury i mapowanie najsłabszych punktów systemu. Ustalenie z zespołem kluczowych przepływów biznesowych. Wybór stacku technologicznego i wdrożenie wstępnego Proof of Concept (PoC).
*   **Dni 8-14:** Postawienie solidnych fundamentów frameworka. Stworzenie pierwszych testów Smoke i zintegrowanie ich z potokiem CI/CD, aby dostarczyć zespołowi natychmiastowy feedback.
*   **Dni 15-21:** Opracowanie strategii danych testowych. Wdrożenie mocków dla zewnętrznych API kurierów i bramek płatności w celu zablokowania flakinessu testów w środowiskach izolowanych.
*   **Dni 22-30:** Zbudowanie testów dla najbardziej obciążonych integracji. Skonfigurowanie agregatora raportów oraz systemu alertów powiadamiającego o statusie wdrożeń. Ustalenie twardych reguł dla Quality Gates.

## 2. Test automatyczny (Implementacja E2E)

### Cel testu i pokrycie ścieżki
Zaimplementowany skrypt E2E weryfikuje fundament biznesowy platformy: procesowanie zamówienia. Obejmuje autoryzację, nawigację do panelu zamówień, wyszukiwanie paczki, aktualizację jej statusu logistycznego na `awaiting_shipment` oraz wygenerowanie i walidację poprawności etykiety kurierskiej. Pokrywa to tzw. "happy path" decydującą o przepustowości magazynu e-commerce.

### Architektura i odporność (Playwright)
Kod oparty jest na wzorcu Page Object Model i architekturze Dependency Injection (Fixtures). Logika nawigacji (WebActions) jest ściśle oddzielona od lokatorów. Test operuje na dynamicznie generowanym ID (`ORD-{timestamp}`), co gwarantuje pełną izolację danych i umożliwia bezpieczne, współbieżne wykonywanie w środowisku CI/CD. Zastosowano rygorystyczne asercje oparte na wyrażeniach regularnych (RegEx) weryfikujące faktyczny format numeru przewozowego, eliminując zjawisko False-Positives.

## 3. Diagnostyka problemu (Przypadek: Brak części zamówień z WooCommerce w OMS)

### Krok 1: Weryfikacja skali i analiza wzorca danych
Nie diagnozuję problemów w ciemno. W pierwszej kolejności sprawdzam, czy zagubione zamówienia posiadają wspólny mianownik. Szukam zależności takich jak waluta, specyficzna metoda płatności, nietypowe warianty produktowe lub zagraniczny adres dostawy. Weryfikuję również przedział czasowy wystąpienia błędów w celu skorelowania ich z ewentualnymi wdrożeniami lub updatami po stronie WooCommerce.

### Krok 2: Audyt punktu styku i logów sieciowych (API/Webhooki)
Sprawdzam komunikację między platformą a OMS. Przeglądam logi webhooków wychodzących z WooCommerce. Analizuję statusy HTTP na punktach wejściowych API. Kod 200 oznacza, że OMS przyjął request, ale problem leży w logice wewnętrznej. Błędy 4xx lub 5xx sugerują problem z formatem payloadu (np. niedozwolone pole) lub błędy autoryzacji w nagłówkach.

### Krok 3: Analiza warstwy asynchronicznej (Kolejki/Workers)
Systemy transakcyjne nie procesują danych synchronicznie. Jeśli API zwróciło status sukcesu, analizuję broker wiadomości (np. RabbitMQ). Szukam wyjątków związanych z martwymi literami (Dead Letter Queue). Zamówienie mogło utknąć na etapie workerów z powodu brakującego mapowania jednostek, błędu przy zapisie do bazy lub blokad transakcyjnych przy dużej współbieżności.

### Krok 4: Izolacja i reprodukcja błędu
Wyciągam z logów surowy payload problematycznego zamówienia. Importuję dane do Postmana lub skryptu i uderzam bezpośrednio w środowisko stagingowe, pomijając interfejs sklepu. Po udanej reprodukcji i wyizolowaniu dokładnej linii błędu (np. nieobsłużony null), przekazuję zgłoszenie deweloperom. Finalnym etapem jest napisanie chroniącego przed regresją testu w warstwie API.

## 4. CI/CD i raportowanie

### Harmonogram uruchamiania testów w cyklu wytwórczym
Proces oparty jest na mechanice Shift-Left. Przy każdym otwarciu i aktualizacji Pull Requesta uruchamiane są testy jednostkowe, statyczna analiza kodu i szybkie testy API. Zamknięcie większej paczki kodu uruchamia pełny pakiet testów regresyjnych na dedykowanym środowisku. Dodatkowo w nocy uruchamiany jest ciężki harmonogram Nightly, testujący pełne, wielowątkowe przebiegi długotrwałe.

### Kryteria blokowania wdrożeń (Deployment Gatekeepers)
Przy częstych deployach konieczne są twarde ograniczenia. Jakikolwiek błąd na poziomie Smoke Tests powiązany ze ścieżką przychodową całkowicie zatrzymuje proces wydania na produkcję. Błędy w regresji blokują merge PR na poziomie repozytorium kodu. Dopuszczam manualne ominięcie bramki w wyjątkowych sytuacjach (np. wgrywanie krytycznego hotfixa, podczas gdy awarii uległ mało ważny test UI).

### Strategia raportowania błędów i mechanizmy alertowania
Raportowanie opieram na nowoczesnych agregatorach, które generują interaktywne zestawienia. W przypadku awarii dołączany jest pełen kontekst, w tym logi sieciowe, zrzuty DOM (trace) i pliki wideo. Zespół inżynierski jest informowany natychmiastowo poprzez krótkie, precyzyjne alerty na komunikatorach (np. Slack), zawierające podsumowanie liczbowe i bezpośrednie linki do błędu. Rozbudowane dyskusje prowadzone są w ticketach.

### Zarządzanie stabilnością testów i eliminacja testów niestabilnych (Flaky Tests)
Niestabilne testy niszczą zaufanie do zespołu QA. Algorytmy wykrywające "migotanie" (flakiness) oznaczają wadliwe testy specjalnym tagiem kwarantanny. Test w kwarantannie nadal się wykonuje, zbierając metryki, ale traci prawo głosu przy blokowaniu deployu. Wymuszam bezstanowość testów oraz rygorystyczne generowanie unikalnych danych wejściowych, co niweluje konflikty przy zrównoleglonym odpalaniu potoków.
