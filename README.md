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
docker-compose up -d
```

Baza danych PostgreSQL będzie dostępna na porcie **5432**.

## 4. Uruchomienie Backendu (Spring Boot)

1. Otwórz główny folder projektu w środowisku IntelliJ IDEA.
2. Poczekaj na zaimportowanie zależności Maven (plik `pom.xml` w folderze `backend`).
3. Uruchom aplikację za pomocą klasy głównej `BackendApplication.java`.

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
