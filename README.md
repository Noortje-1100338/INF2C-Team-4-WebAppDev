# Hollowmere

Hollowmere is een full-stack webapplicatie voor het beheren van een avonturiersgilde. De applicatie bevat onder andere een wapenkamer, questboard, trainingsplaats, archief, rapporten en ledenaccounts.

## Technologie

- **Frontend:** React 19, TypeScript en Vite
- **Backend:** ASP.NET Core 10 Web API
- **Database:** SQLite met Entity Framework Core
- **Authenticatie:** JWT-cookie-authenticatie
- **Styling:** CSS

## Vereisten

Installeer eerst de volgende programma's:

- [.NET 10 SDK](https://dotnet.microsoft.com/download/dotnet/10.0)
- [Node.js](https://nodejs.org/) (met npm)
- [Entity Framework Core CLI](https://learn.microsoft.com/ef/core/cli/dotnet) voor database-migraties

Installeer de EF CLI indien nodig:

```bash
dotnet tool install --global dotnet-ef
```

## Snel starten

Open twee terminals vanuit de hoofdmap van de repository.

### 1. Start de API

```bash
cd React/Hollowmere.Api
dotnet restore
dotnet run
```

De API gebruikt standaard HTTPS op `https://localhost:7238` en HTTP op `http://localhost:5043`. In Development-modus is Swagger beschikbaar via `/swagger`.

De SQLite-database wordt automatisch aangemaakt wanneer de API start. EF Core-migraties worden toegepast en seedgegevens worden geladen via `DbSeeder`.

### 2. Start de frontend

```bash
cd React/ClientApp
npm install
npm run dev
```

Open daarna `http://localhost:5173`.

De frontend maakt via de repositories in `React/ClientApp/src/services` verbinding met de API.

## Beschikbare frontend-opdrachten

Voer deze opdrachten uit vanuit `React/ClientApp`:

| Opdracht | Beschrijving |
| --- | --- |
| `npm run dev` | Start de Vite-developmentserver |
| `npm run build` | Voert TypeScript typechecking uit en bouwt de frontend |
| `npm run lint` | Voert Oxlint uit |
| `npm run preview` | Toont lokaal de productie-build |

## Databasemigraties

Voer de volgende opdrachten uit vanuit `React/Hollowmere.Api`:

```bash
dotnet ef migrations add NaamVanMigratie
dotnet ef database update
```

De standaard verbindingsreeks gebruikt `hollowmere.db` in `React/Hollowmere.Api`.

## Projectstructuur

```text
React/
  ClientApp/
    src/
      components/    Herbruikbare UI en pagina-componenten
      context/       Status voor authenticatie en meldingen
      hooks/         Herbruikbare React-hooks
      pages/         Pagina's voor de routes
      services/      API- en repository-aanroepen
  Hollowmere.Api/
    Controllers/     API-endpoints
    DTOs/            Request- en response-modellen
    Models/          Domein-entiteiten
    Repositories/    Implementaties voor datatoegang
    Services/        Businesslogica
    Data/            DbContext en database-seeding
    Migrations/      EF Core-migraties
```

## Gildefuncties

- Registratie en login van leden
- Voorraadbeheer en uitlenen van uitrusting
- Aanmaken, aanvragen en bevestigen van quests
- Overdragen van het questleiderschap
- Training en aanwezigheid bij oefensessies
- Gilderapporten en ontmoetingen met wezens
- Opzoeken van regio's en wezens
- Archiefgegevens en sluitingen van de oefentuin

## Databasemodel

```mermaid
erDiagram
    Member {
        int id PK
        string name
        boolean trained
        boolean quartermaster
    }
    Region {
        int id PK
        string name
    }
    Creature {
        int id PK
        int regionId FK
        string name
        string description
        string imageUrl
        boolean dangerous
    }
    GearItem {
        int id PK
        string name
        string kind
        string condition
        string description
        boolean dangerous
        boolean retired
        string imageUrl
    }
    Loan {
        int id PK
        int gearId FK
        int memberId FK
        date startDate
        date returnDate
        string conditionNote
    }
    Quest {
        int id PK
        int leaderId FK
        int creatureId FK
        string village
        string areaDescription
        date departureDate
        int durationDays
        int partySize
        boolean cancelled
    }
    QuestRequest {
        int id PK
        int questId FK
        int memberId FK
        boolean confirmed
    }
    Subject {
        int id PK
        string name
    }
    Drill {
        int id PK
        int subjectId FK
        int instructorId FK
        date date
        boolean cancelled
    }
    DrillAttendance {
        int id PK
        int drillId FK
        int memberId FK
        boolean confirmed
    }
    YardClosure {
        int id PK
        date date
    }
    Report {
        int id PK
        int writerId FK
        int regionId FK
        date departureDate
        string text
        string status
    }
    Encounter {
        int id PK
        int reportId FK
        int creatureId FK
        string outcome
    }

    Member ||--o{ Loan : leent
    GearItem ||--o{ Loan : wordt_geleend
    Member ||--o{ Quest : leidt
    Creature |o--o{ Quest : wordt_bestrreden
    Quest ||--o{ QuestRequest : ontvangt
    Member ||--o{ QuestRequest : dient_in
    Region ||--o{ Creature : bevat
    Region ||--o{ Report : hoort_bij
    Subject ||--o{ Drill : wordt_gedoceerd
    Member ||--o{ Drill : geeft
    Drill ||--o{ DrillAttendance : registreert
    Member ||--o{ DrillAttendance : woont_bij
    Member ||--o{ Report : schrijft
    Report ||--o{ Encounter : bevat
    Creature ||--o{ Encounter : komt_voor
```

## Problemen oplossen

### Poort is al in gebruik

Stop het proces dat poort `5173`, `5043` of `7238` gebruikt, of wijzig de betreffende poort in `package.json`, `launchSettings.json` of de Vite-configuratie.

### Frontend kan de API niet bereiken

Controleer of de API draait en of CORS `http://localhost:5173` toestaat. De CORS-configuratie staat in `React/Hollowmere.Api/Program.cs`.

### Databasewijzigingen ontbreken

Voer `dotnet ef database update` uit vanuit `React/Hollowmere.Api`. Zijn de migraties niet actueel, voeg dan eerst een nieuwe migratie toe en pas die toe.
