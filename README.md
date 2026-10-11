## Instrukcja uruchomienia lokalnego

Aby uruchomić projekt lokalnie na swoim komputerze, wykonaj poniższe kroki:

### 1. Wymagania wstępne
Upewnij się, że masz zainstalowane:
* Node.js (wersja 20.19 lub nowsza z linii 20, albo 22.12 lub nowsza)
* Java JDK 21
* Docker & Docker Desktop

### 2. Klonowanie repozytorium
```bash
git clone https://github.com/OskarJachowicz/rent-cloud.git
cd rent-cloud
```

### 3. Baza danych (Docker)

Uruchom aplikację Docker Desktop, a następnie w głównym folderze projektu wykonaj:

```bash
docker compose up -d
```

Baza PostgreSQL będzie dostępna tylko lokalnie na porcie **5432**. Dla lokalnego uruchomienia Compose używa domyślnie bazy `bnabd_db`, użytkownika `postgres` i hasła `postgres`; pgAdmin jest dostępny pod `http://localhost:5050` (`admin@example.com` / `admin`). Możesz nadpisać te wartości w pliku `.env`.

Skrypty `init-db/` są uruchamiane tylko przy pierwszym tworzeniu wolumenu PostgreSQL. Zmiany tych plików nie modyfikują automatycznie istniejącej bazy.

## 4. Uruchomienie Backendu (Spring Boot)

Backend wymaga zmiennej `JWT_SECRET_KEY` zawierającej klucz Base64 o długości co najmniej 32 bajtów. W PowerShell ustaw lokalny klucz i uruchom aplikację w tym samym terminalu:

```powershell
$env:JWT_SECRET_KEY = [Convert]::ToBase64String([Security.Cryptography.RandomNumberGenerator]::GetBytes(32))
Set-Location backend
& ".\mvnw.cmd" spring-boot:run
```

To generuje nowy klucz przy każdym uruchomieniu; po restarcie backendu poprzednie tokeny przestaną być ważne. Do stałego lokalnego klucza użyj konfiguracji środowiska w IntelliJ. Nie zapisuj sekretu w repozytorium ani nie używaj przykładowego klucza w środowisku produkcyjnym.

Backend zostanie uruchomiony na porcie **8080**:

```text
http://localhost:8080
```

## 5. Uruchomienie Frontendu (React)

Otwórz nowy terminal, przejdź do folderu frontendowego i uruchom serwer deweloperski:

```bash
cd frontend
npm ci
npm run dev
```

Aplikacja kliencka będzie dostępna na porcie **5173**:

```text
http://localhost:5173
```
