# Smart City App

**Find places. Learn Java.**

You remember part of an attraction’s name, but you still need to find it and get back to it later. Smart City App puts places in a searchable directory. It’s an open-source Java terminal app that shows how a menu choice turns into a database query and, in a signed-in session, a recently viewed list.

[![Java 21](https://img.shields.io/badge/Java-21-172c83)](https://adoptium.net/temurin/releases/?version=21)
[![MySQL 8.4](https://img.shields.io/badge/MySQL-8.4-172c83)](https://dev.mysql.com/doc/refman/8.4/en/)
[![Java CI](https://github.com/Rajath2005/SmartCityApp/actions/workflows/ci.yaml/badge.svg?branch=main)](https://github.com/Rajath2005/SmartCityApp/actions/workflows/ci.yaml)
[![MIT license](https://img.shields.io/badge/License-MIT-172c83)](LICENSE)
[![Architecture diagram](https://gitdiagram.com/diagram-badge.svg)](https://gitdiagram.com/rajath2005/smartcityapp?utm_source=readme&utm_medium=badge)

[Watch the 22-second terminal demo](https://frontend-redesign-preview--smartcity-opensource.netlify.app/#terminal-film) · [Run it locally](#getting-started) · [Explore the architecture](#architecture) · [Find a first issue](#contribute)

[![Smart City App starting in a Java terminal and showing its main menu](web/public/media/terminal-brag.webp)](https://frontend-redesign-preview--smartcity-opensource.netlify.app/#terminal-film)

The film shows a real run against MySQL 8.4. The [contributor portal preview](https://frontend-redesign-preview--smartcity-opensource.netlify.app/) includes the film, English captions, a transcript, and a browser walkthrough with sample data.

## What you can do

| Who | What the app does |
| --- | --- |
| Visitor | See city statistics from the main menu, including attraction totals and a category breakdown. |
| Signed-in user | Browse attractions, search by name, category, or location, open a place by ID, and revisit places opened in the current session. |
| Administrator | Add, edit, or remove places in the directory. |

## Getting started

### Run the city guide with Docker

Install Docker with Compose, then run:

```shell
git clone https://github.com/Rajath2005/SmartCityApp.git
cd SmartCityApp
docker compose run --build --rm app
```

Compose builds the Java app and starts MySQL with a persistent local volume. A fresh database is seeded with four attractions and one sample administrator.

**Try a search in the terminal**

1. Choose **0 · View City Stats** to see the seed data, then press Enter to return.
2. Choose **1 · Register** to create a local practice account, then **2 · Login**. Press Enter to continue past Place of the Day.
3. In the user menu, choose **3 · Search places → 3 · Search by name**.
4. Enter `mUs`. The app finds **City Museum**, place ID **3**, in **Old Town**.
5. Choose **4 · Back** to return to the user menu. Choose **4 · View place details** and enter `3` to add the museum to your recent history.

### Build and test with Java 21

Install JDK 21 and Maven 3.9. From the repository root, check that `mvn -version` reports Java 21 and run:

```shell
mvn clean verify
```

The build runs the Java unit tests without a database and produces `target/app.jar`.

To run the JAR, start MySQL and load the starter schema from the repository root:

```shell
mysql -u root -p -e "source db/schema.sql"
```

The app reads the following environment variables. Set them to match your local server.

| Variable | Default |
| --- | --- |
| `DB_HOST` | `localhost` |
| `DB_PORT` | `3306` |
| `DB_NAME` | `smart_city_guide` |
| `DB_USER` | `root` |
| `DB_PASSWORD` | Empty |

Set your local database password before running the JAR.

**Bash**

```bash
read -rs -p 'Local MySQL password: ' DB_PASSWORD
echo
export DB_PASSWORD
java -jar target/app.jar
```

**PowerShell**

```powershell
$env:DB_PASSWORD = [System.Net.NetworkCredential]::new('', (Read-Host 'Local MySQL password' -AsSecureString)).Password
java -jar target/app.jar
```

The [starter schema](db/schema.sql) preserves existing records on repeat runs. For a larger practice directory, load [the optional 50 places](populate_dummy_data.sql) with `mysql -u root -p -e "source populate_dummy_data.sql"`. If an older database lacks the users table’s email column, apply the [email migration](migrations/V2__add_email_column.sql) before loading the schema.

## Architecture

[![Architecture diagram of rajath2005/smartcityapp](https://gitdiagram.com/rajath2005/smartcityapp/diagram.png)](https://gitdiagram.com/rajath2005/smartcityapp?utm_source=readme&utm_medium=picture)

### What runs where

The Java CLI and the contributor portal are separate entry points. The CLI uses JDBC to query MySQL and keeps recent place IDs in memory. The React portal fetches public repository data from GitHub and uses sample records for its walkthrough.

```mermaid
flowchart LR
    subgraph App["City guide"]
        Terminal["Terminal user"] --> CLI["SmartCityApp.java"]
        CLI --> Conn["DBConnection.java / JDBC"]
        Conn --> DB[("MySQL<br/>users and places")]
        CLI --> Recent["RecentlyViewedManager.java<br/>up to 10 place IDs in memory"]
    end

    subgraph Web["Contributor portal"]
        Browser["Web browser"] --> Portal["React / Vite"]
        Portal --> GitHub["GitHub REST API<br/>repository stats, issues, contributors"]
    end
```

### Full architecture diagram

[![Detailed Smart City App architecture showing the Java CLI, MySQL, SMTP, and React contributor portal](Assets/smartcityapp-architecture.png)](Assets/smartcityapp-architecture.png)

### From a search to a recent place

Searching and opening details are separate actions. The name search returns matching places. Opening a place by ID records it in the current session’s history after a successful lookup.

```mermaid
sequenceDiagram
    actor User as Signed-in user
    participant CLI as Java CLI
    participant SQL as MySQL via JDBC
    participant Recent as Recent history

    User->>CLI: Search by name with mUs
    CLI->>SQL: Find names containing mUs, ignoring case
    SQL-->>CLI: City Museum, place ID 3
    CLI-->>User: Show matching places
    User->>CLI: Open place details for ID 3
    CLI->>SQL: Find the place with ID 3
    SQL-->>CLI: Return the City Museum record
    CLI-->>User: Show City Museum details
    CLI->>Recent: Record 3 at the front of the deque
```

Reopening a place moves its ID to the front without duplicating it. The deque holds up to ten IDs and clears on logout.

| If you want to inspect… | Start here |
| --- | --- |
| Menus, search, and place details | [`SmartCityApp.java`](src/com/smartcity/main/SmartCityApp.java) |
| Database connection and configuration | [`DBConnection.java`](src/com/smartcity/db/DBConnection.java) |
| Tables and sample places | [`db/schema.sql`](db/schema.sql) |
| The recent-history deque | [`RecentlyViewedManager.java`](src/com/smartcity/structures/RecentlyViewedManager.java) |
| The React portal | [`web/src/App.jsx`](web/src/App.jsx) |

## First Java exercise

1. In the user menu, choose **4 · View place details** three times and open IDs **1**, **3**, then **1**. Choose **5 · View recently viewed places**. Central Park should appear first, followed by City Museum, once each.
2. Read `viewPlace` in [`RecentlyViewedManager.java`](src/com/smartcity/structures/RecentlyViewedManager.java) and find `testDuplicates` in [its tests](tests/com/smartcity/structures/RecentlyViewedManagerTest.java). Run them with `mvn "-Dtest=RecentlyViewedManagerTest" test`.
3. On your own branch, add a test that records IDs 1 and 3, calls a new `forget(1)` method, and expects `getRecent()` to return `List.of(3)`. Implement the method and rerun the focused test, then run `mvn clean verify`. Pay attention to the difference between removing an integer by position and removing it by value.

## Contributor website

To run the React portal locally from the repository root:

```shell
cd web
npm ci
npm run dev
```

Open the URL printed by Vite. Run `npm run build` in `web/` to produce `web/dist/`. The [Netlify configuration](netlify.toml) uses the same build command.

## Contribute

1. Read the [contribution guide](CONTRIBUTING.md) and [code of conduct](CODE_OF_CONDUCT.md).
2. Pick an unassigned [good first issue](https://github.com/Rajath2005/SmartCityApp/issues?q=is%3Aissue+is%3Aopen+no%3Aassignee+label%3A%22good%20first%20issue%22). Comment `/assign` or `/take` to request assignment.
3. Open a pull request that links the issue, explains the change, and lists the checks you ran.

For more exercises, start with the [DSA Master Guide](DSA_MASTER_GUIDE.md) or browse the [data structures roadmap](DATA_STRUCTURES.md).

## Troubleshooting

- **Maven reports an unsupported target release.** Confirm that `mvn -version` uses JDK 21.
- **The CLI cannot connect to MySQL.** Check that the server is running, the database schema was loaded, and the host, port, and credentials match your MySQL client.

## License and credits

Project code is licensed under the [MIT License](LICENSE). The terminal film uses an excerpt of *Happy Beats / Business Moves Vol. 11* by [Sascha Ende](https://ende.app/en), with a fade, under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/).
