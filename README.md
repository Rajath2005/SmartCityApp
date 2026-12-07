# Smart City Guide

Finding an attraction is harder when you remember only part of its name. Smart City Guide keeps places in a searchable directory you can use from a Java terminal. Visitors can see city statistics. Registered users can search by name, category, or location and revisit places they have opened. Administrators maintain the directory. The [contributor website](https://smartcity-opensource.netlify.app/) tracks the open-source project.

## Getting started

From PowerShell, macOS, or Linux, clone the project and enter its root directory.

```shell
git clone https://github.com/Rajath2005/SmartCityApp.git
cd SmartCityApp
```

### Run the city guide with Docker

With Docker and Compose installed, run the following from the project root. Compose builds the Java app and starts MySQL with a persistent local volume.

```shell
docker compose run --build --rm app
```

Choose **0 · View City Stats**. A fresh database shows **4 attractions** and **1 registered user** (the sample administrator). Press Enter to return. Choose **1 · Register**, create a local practice account, then use **2 · Login**. In the user menu choose **3 · Search places → 3 · Search by name**. Enter `mUs` to find **City Museum**, place ID **3**. Use **4 · Back** to return to the user menu.

### Build and test with Java 21

Install JDK 21 and Maven 3.9. Check the Java version printed by `mvn -version`. Maven downloads the JDBC driver and other dependencies. The unit tests run without a database.

```shell
mvn clean verify
```

The build prints `BUILD SUCCESS` and produces `target/app.jar`. To run it against local MySQL, start the MySQL server and load the schema from the project root. This command works in PowerShell and Bash.

```shell
mysql -u root -p -e "source db/schema.sql"
```

The application reads `DB_HOST`, `DB_PORT`, `DB_NAME`, `DB_USER`, and `DB_PASSWORD` from its environment. The defaults are `localhost`, `3306`, `smart_city_guide`, `root`, and an empty password. To use a password for your local MySQL account, enter it in the shell before launching the app.

**PowerShell**

```powershell
$env:DB_PASSWORD = [System.Net.NetworkCredential]::new('', (Read-Host 'Local MySQL password' -AsSecureString)).Password
java -jar target/app.jar
```

**Bash**

```bash
read -rs -p 'Local MySQL password: ' DB_PASSWORD
echo
export DB_PASSWORD
java -jar target/app.jar
```

The starter schema seeds four places once and preserves existing records on repeat runs. For a larger practice directory, load the optional 50 places with `mysql -u root -p -e "source populate_dummy_data.sql"`. Older databases that lack the users table's email column need [the email migration](migrations/V2__add_email_column.sql) before loading the schema.

## First Java exercise

1. In the user menu choose **4 · View place details** three times, opening IDs **1**, **3**, then **1**. Choose **5 · View recently viewed places**. You should see Central Park followed by City Museum, with one entry for each.
2. Open [RecentlyViewedManager.java](src/com/smartcity/structures/RecentlyViewedManager.java). Follow what `viewPlace` does when it encounters ID 1 again. Then find `testDuplicates` in [RecentlyViewedManagerTest.java](tests/com/smartcity/structures/RecentlyViewedManagerTest.java). Run just this class with `mvn "-Dtest=RecentlyViewedManagerTest" test`.
3. Try a small change on your own branch. Add a test that records IDs 1 and 3, calls `forget(1)`, and expects `getRecent()` to return `List.of(3)`. Implement `forget(int placeId)` in the manager. Think about the difference between removing an integer by position and removing it by value. Run the focused test again, then `mvn clean verify`.

## Architecture

The CLI reads menu choices in `SmartCityApp.java` and uses JDBC to query MySQL. The Recently Viewed history lives in memory and clears on logout.

```mermaid
flowchart LR
    User["Terminal user"] --> CLI["Java menu and search"]
    CLI --> JDBC["JDBC connection"]
    JDBC --> DB["MySQL: users and places"]
    CLI --> History["Recent place IDs in memory"]
```

```text
SmartCityGuide/
├── Assets/                 # Diagrams and static assets
├── src/com/smartcity/      # Core Java Application
│   ├── main/               # Controllers and CLI UI logic
│   ├── model/              # Data models (POJOs)
│   └── db/                 # JDBC Connection Managers
├── web/                    # Frontend contributor portal
├── db/schema.sql           # Database schema and sample data
└── docker-compose.yml      # Container orchestration
```

## Contributor website

The React portal explains the Java project and pulls repository activity from GitHub. Its interactive terminal walkthrough uses the starter database records. The 22-second Brag film uses excerpts from a real Java session against MySQL 8.4, with English captions and a transcript.

To run the portal from the repository root:

```shell
cd web
npm ci
npm run dev
```

Open the local URL printed by Vite. Run `npm run build` in `web/` to produce the static site in `web/dist/`. Netlify uses the repository’s [build configuration](netlify.toml).

The film’s soundtrack is *Happy Beats / Business Moves Vol. 11* by [Sascha Ende](https://ende.app/en), excerpted and faded under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/).

## DSA Learning Program

SmartCityApp is uniquely designed to bridge the gap between algorithmic theory and practical application. We connect standard coding problems (e.g., from LeetCode or HackerRank) directly to feature implementations in the app.

> [!TIP]
> **Ready to level up your Java skills?**
> Start with the [DSA Master Guide](DSA_MASTER_GUIDE.md) to join the program. You will learn to implement custom comparators, command patterns, LRU caches, and complex graph routing.

## Troubleshooting

- If Maven reports an unsupported target release, check that `mvn -version` uses JDK 21.
- If the app reports a database connection error, check the server, port, account, and schema. You can test the same credentials with the MySQL client.
- To contribute, start with the [contributor guide](CONTRIBUTING.md).
