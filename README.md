# Iskolai informatikai hibajegykezelő

**IKT projektmunka II. · 13.C**

**Csapatnév:** Szép burgonya  
**Csapattagok:** Bencze Márk Szabolcs, Radnai József, Kiss Dávid  
**Git-tár:** <https://github.com/bencemrk/Iskolai-informatikai-hibajegykezel->

## Projekt leírása

Egy iskolai informatikai hibabejelentő rendszer. A felhasználók böngészőből hibajegyet vehetnek fel (hely, kategória, leírás), a jegyek listázhatók, az állapotuk pedig lépésenként továbbvihető (`UJ` $\rightarrow$ `FOLYAMATBAN` $\rightarrow$ `MEGOLDVA`). Az alkalmazás REST API-t biztosít, és Spring Boot + MySQL alapokon fut.

## Technológiák

* **Java 25**
* **Spring Boot 4.1.1** (Web, Data JPA, Validation)
* **MySQL**
* **Maven / Maven Wrapper**
* **JUnit 5 + Mockito** (egységtesztek)
* **springdoc-openapi** (Swagger UI)
* **Frontend:** HTML, CSS, JavaScript (`fetch()` API)

## Állapotok

Egy hibajegy három állapotot járhat be, ebben a sorrendben:

```text
UJ  →  FOLYAMATBAN  →  MEGOLDVA
```

Új jegy mindig `UJ` állapottal jön létre. Állapotot átugrani vagy visszalépni nem lehet.

## Felépítés és csomagszerkezet

### Csomagok (`src/main/java/io/bootify/my_app/`)

```text
src/
├── main/java/io/bootify/my_app/
    ├── Controller/
    ├── DTO/
    ├── Model/
    ├── Repository/
    └── Service/
```

### Rétegek és osztályok

A rétegek hívási iránya: **Controller $\rightarrow$ Service $\rightarrow$ Repository**.

| Réteg / Csomag | Osztály vagy interfész | Feladata | Melyik részt hívja? |
| :--- | :--- | :--- | :--- |
| **Model** | `Hiba` | Egy jegy adatai: azonosító, hely, kategória, leírás, állapot. | Semmit (adatmodell). |
| **Model** | `Allapot` (enum) | A három állapot (`UJ`, `FOLYAMATBAN`, `MEGOLDVA`) és a következő szabályos állapot meghatározása (`kovetkezo()`). | Semmit. |
| **DTO** | `CreateHiba`, `PatchHiba` | A bejövő kérések adatai. | Semmit. |
| **Controller** | `HibaController` | A végpontokat szolgálja ki, visszaadja a státuszkódokat (`200`, `201`, `400`, `404`, `409`) és a JSON választ. | `HibaService` |
| **Service** | `HibaService` | Az üzleti logika: létrehozás, validáció, állapotváltás ellenőrzése, törlés. Hiba esetén nem módosít adatot. | `HibaRepository`, `Allapot` |
| **Repository** | `HibaRepository` | Adatbázis-műveletek (Spring Data JPA). | Adatbázis (MySQL) |

## Telepítés, csomagolás és indítás

### Előfeltételek

* **JDK 25**
* **MySQL**, egy `hibakezelo` nevű adatbázissal
* **Maven** (vagy a mellékelt `mvnw` / `mvnw.cmd`)

### Adatbázis beállítása és újraindítási viselkedés

Az `src/main/resources/application.properties` fájlban:

```properties
spring.datasource.url=jdbc:mysql://localhost:3306/hibakezelo?useSSL=false
spring.datasource.username=hibakezelo
spring.datasource.password=user
```

* A táblákat a Hibernate automatikusan létrehozza (`ddl-auto=update`).
* **Újraindításkor:** Mivel az alkalmazás MySQL adatbázist használ, a rögzített és módosított hibajegyek **nem vesznek el** újraindításkor, hanem megmaradnak az adatbázisban.
* **Induló minták:** Friss adatbázisállapotban az alábbi 3 minta hibajegy érhető el:
  1. `Gépterem, 12-es gép` | `HARDVER` | *A monitor bekapcsol, de nem ad képet.* | `UJ`
  2. `Könyvtár` | `HARDVER` | *A nyomtató mindig ugyanott akad el.* | `FOLYAMATBAN`
  3. `204-es terem` | `HALOZAT` | *A Wi-Fi kapcsolata többször megszakadt.* | `MEGOLDVA`

### Tesztek futtatása és futtatható JAR készítése

Egységtesztek futtatása:

```bash
mvn test
```

Futtatható JAR csomag elkészítése (tesztekkel együtt):

```bash
# Windows PowerShell (Maven Wrapper):
.\mvnw.cmd clean package

# Telepített Maven esetén:
mvn clean package
```

### Az alkalmazás indítása

**Futtatható JAR indítása (IDE-n kívülről):**

```bash
java -jar "target/hibajegykezelo.jar"
```
*(Megjegyzés: a `target/` mappában létrejött `.jar` fájl pontos nevét használjátok!)*

**Indítás Mavenből fejlesztés közben:**

```bash
mvn spring-boot:run
```

### Elérés böngészőből

* **Webes felület:** `http://localhost:8080`
* **Swagger UI (API dokumentáció):** `http://localhost:8080/swagger-ui.html`

## API-végpontok

| Metódus | Végpont | Leírás |
| :--- | :--- | :--- |
| `GET` | `/allHiba` *(vagy `/api/hibajegyek`)* | Az összes hibajegy listázása (`200 OK`). |
| `POST` | `/postHiba` *(vagy `/api/hibajegyek`)* | Új hibajegy felvétele `UJ` állapottal (`201 Created`). |
| `PATCH` | `/patchHiba?id=1&allapot=FOLYAMATBAN` | Egy jegy állapotának módosítása (`200 OK`). |
| `DELETE` | `/deleteHiba?id=1` | Egy jegy törlése. |

Példa új hibajegy felvételére (`POST` JSON törzs):

```json
{
  "location": "Terem 12",
  "category": "Projektor",
  "description": "A projektor nem kapcsol be"
}
```

### Hibakezelés

| Eset | Státuszkód | Példa |
| :--- | :--- | :--- |
| Sikeres lekérdezés | `200` | Hibajegyek JSON listája |
| Sikeres létrehozás | `201` | Létrehozott hibajegy `UJ` állapottal |
| Érvénytelen adat | `400` | Üres helyszín vagy a leírás 10 karakternél rövidebb |
| Nem létező azonosító | `404` | Ismeretlen `id` módosításakor |
| Tiltott állapotváltás | `409` | Állapot átugrása (pl. `UJ` $\rightarrow$ `MEGOLDVA`) |

Hiba esetén a válasz JSON-ban tartalmazza a hibaüzenetet (`message`), és a tárolt adat nem változik.

## Csapattagok és hozzájárulások

| Csapattag | Szerep | Feladatok és hozzájárulás |
| :--- | :--- | :--- |
| **Bencze Márk Szabolcs** | BackEnd | A Spring Boot backend megvalósítása (modell, DTO, controller, service, repository, validáció, JUnit tesztek). |
| **Radnai József** | FrontEnd | Az űrlap keretének és a felhasználói felületnek a megtervezése és elkészítése. |
| **Kiss Dávid** | Koordinátor | Tervezés támogatása, a backend és a frontend összekapcsolása, koordináció és a GitHub verziókezelés felügyelete. |

### A felület vázlata

```text
+-------------------------------------------------------------------+
| Iskolai hibajegykezelő                                            |
+-------------------------------------------------------------------+
| [Új hibajegy űrlap]                                               |
|  Helyszín: [_______________]  Kategória: [HARDVER v]              |
|  Leírás:   [_______________________________]  [Mentés]            |
+-------------------------------------------------------------------+
| [Hibaüzenet helye – piros sáv a lista fölött]                     |
+-------------------------------------------------------------------+
| ID | Helyszín        | Kategória | Állapot     | Gomb             |
| 1  | Gépterem, 12-es | HARDVER   | UJ          | [Folyamatban]    |
| 2  | Könyvtár        | HARDVER   | FOLYAMATBAN | [Megoldva]       |
| 3  | 204-es terem    | HALOZAT   | MEGOLDVA    | [letiltva]       |
+-------------------------------------------------------------------+
```

## Tesztelés és hibakeresési napló

### Egységtesztek

A `HibaService` osztályra négy független JUnit-teszt készült:

1. Sikeres létrehozás `UJ` állapottal,
2. Hibás adat (a tárolt adat változatlan marad),
3. Szabályos állapotváltás,
4. Tiltott állapotváltás (a tárolt adat változatlan marad).

### Kézi tesztek (Böngésző & Postman)

<img width="548" height="607" alt="Tesztelési jegyzőkönyv képernyőkép" src="https://github.com/user-attachments/assets/9f7ecd76-49c3-4534-9a52-3381bf3f2d99" />

| ID | Próba | Elvárt eredmény | Tényleges eredmény |
| :--- | :--- | :--- | :--- |
| **T1** | Induló alkalmazásnál a weboldal megnyitása. | `GET 200`. Három minta látható valódi API-adatból. | `GET 200 OK`. A weboldal betöltött, és mind a 3 minta hibajegy megjelent a listában. |
| **T2** | Érvényes hiba beküldése az űrlapon. | `POST 201`. Egy új `UJ` hibajegy jelenik meg oldalfrissítés nélkül. | `POST 201 Created`. Az új hibajegy `UJ` státusszal azonnal megjelent a felületen frissítés nélkül. |
| **T3** | Postmanben 9 karakteres leírás beküldése. | `POST 400` és hibaüzenet JSON-ban. A lista változatlan. | `POST 400 Bad Request`, a válasz JSON-formátumú validációs hibaüzenetet adott. A lista nem változott. |
| **T4** | A T2 során létrehozott jegy kétszeri léptetése az oldalon. | Két `PATCH 200`. A lista előbb `FOLYAMATBAN`, majd `MEGOLDVA` állapotot mutat. | Első kattintásra `PATCH 200` (`FOLYAMATBAN`), második kattintásra `PATCH 200` (`MEGOLDVA`). |
| **T5** | Postmanben egy `UJ` jegyhez `MEGOLDVA` állapot küldése. | `PATCH 409` és hibaüzenet JSON-ban. A jegy `UJ` marad. | `PATCH 409 Conflict` JSON hibaüzenettel (tiltott állapotátmenet). A jegy állapota `UJ` maradt. |
| **T6** | Érvényes állapottal módosítás kérése nem létező azonosítóra. | `PATCH 404` és hibaüzenet JSON-ban. A lista változatlan. | `PATCH 404 Not Found` JSON hibaüzenettel. A lista nem módosult. |
| **T7** | Érvényes űrlap kitöltése, szerver leállítása, majd mentés. | A felület jelzi, hogy a szerver nem érhető el. A beírt adatok megmaradnak. | A felület hibaüzenetben jelezte, hogy a szerver nem érhető el, a mezőkbe írt adatok nem törlődtek. |
| **T8** | Egy `UJ` jegy megnyitása két lapon; léptetés az elsőn, majd frissítés nélkül a másodikon. | A második `PATCH 409`. A felületen megjelenik a szerver üzenete. | Az első lapon `PATCH 200`, a másodikon `PATCH 409 Conflict` válasz érkezett, és a szerver hibaüzenete megjelent a felületen. |

### Megtalált hiba és javítás

* **Hiba:** A T3 teszt először `201`-et adott `400` helyett, mert a 9 karakteres leírást is elfogadta a szerver. A validáció `< 9` feltételt használt `< 10` helyett (eggyel elcsúszott a határérték).
* **Javítás:** A feltételt a `HibaService`-ben `leiras.length() < 10`-re javítottuk, és a minimális hosszt konstansba tettük.
* **Újrapróba:** Postmanben ugyanazzal a 9 karakteres kéréssel már `POST 400` válasz érkezett JSON hibaüzenettel, és a lista nem változott.

### Kód olvashatóbbá tétele (Refaktorálás)

* Az állapotváltás ellenőrzését a hosszú `if`-lánc helyett az `Allapot` enumba tettük (`kovetkezo()` metódus), és a `HibaService`-ben külön metódus (`ellenorizAllapotvaltas`) hívja.
* A működést a **tiltott állapotváltás** JUnit-teszt igazolja: `UJ` jegyre `MEGOLDVA` állapotot kérve kivételt vár, és a tárolt állapot `UJ` marad.
