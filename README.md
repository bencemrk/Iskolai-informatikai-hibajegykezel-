# Iskolai informatikai hibajegykezelő

Egy iskolai informatikai hibabejelentő rendszer. A felhasználók hibajegyet vehetnek fel (hely, kategória, leírás), a jegyek listázhatók, az állapotuk pedig lépésenként továbbvihető. Az alkalmazás REST API-t biztosít, és Spring Boot + MySQL alapokon fut.

**Csapat:** Bencze Márk, Radnai József, Kiss Dávid
**Tantárgy:** IKT projektmunka II. · 13.C

## Technológiák

- Java 25
- Spring Boot 4.1.1 (Web, Data JPA, Validation)
- MySQL
- Maven
- JUnit 5 + Mockito (egységtesztek)
- springdoc-openapi (Swagger UI)

## Állapotok

Egy hibajegy három állapotot járhat be, ebben a sorrendben:

```
UJ  →  FOLYAMATBAN  →  MEGOLDVA
```

Új jegy mindig `UJ` állapottal jön létre. Állapotot átugrani vagy visszalépni nem lehet.

## Felépítés

| Réteg | Osztály | Feladata |
|---|---|---|
| Modell | `Hiba` | Egy jegy adatai: azonosító, hely, kategória, leírás, állapot. |
| DTO | `CreateHiba`, `PatchHiba` | A bejövő kérések adatai. |
| Controller | `HibaController` | A végpontokat szolgálja ki, a Service-t hívja. |
| Service | `HibaService` | Az üzleti logika: létrehozás, állapotváltás, törlés. |
| Repository | `HibaRepository` | Adatbázis-műveletek (Spring Data JPA). |

A rétegek hívási iránya: Controller → Service → Repository.

## Telepítés és indítás

### Előfeltételek

- JDK 25
- MySQL, egy `hibakezelo` nevű adatbázissal
- Maven (vagy a mellékelt `mvnw`)

### Adatbázis beállítása

Az `src/main/resources/application.properties` fájlban:

```properties
spring.datasource.url=jdbc:mysql://localhost:3306/hibakezelo?useSSL=false
spring.datasource.username=hibakezelo
spring.datasource.password=user
```

A táblákat a Hibernate automatikusan létrehozza (`ddl-auto=update`).

### Futtatás

```
mvn spring-boot:run
```

Az alkalmazás a `http://localhost:8080` címen érhető el.

## API-végpontok

| Metódus | Végpont | Leírás |
|---|---|---|
| GET | `/allHiba` | Az összes hibajegy listázása. |
| POST | `/postHiba` | Új hibajegy felvétele (`UJ` állapottal). |
| PATCH | `/patchHiba?id=1&allapot=FOLYAMATBAN` | Egy jegy állapotának módosítása. |
| DELETE | `/deleteHiba?id=1` | Egy jegy törlése. |

Példa új hibajegy felvételére:

```json
{
  "location": "Terem 12",
  "category": "Projektor",
  "description": "A projektor nem kapcsol be"
}
```

## Hibakezelés

A tervezett viselkedés (a tesztelési lap szerint):

| Eset | Státuszkód |
|---|---|
| Sikeres lekérdezés | 200 |
| Sikeres létrehozás | 201 |
| Érvénytelen adat (pl. a leírás 10 karakternél rövidebb) | 400 |
| Nem létező azonosító | 404 |
| Tiltott állapotváltás (pl. `UJ` → `MEGOLDVA`) | 409 |

Hiba esetén a válasz JSON-ban tartalmazza a hibaüzenetet, és a tárolt adat nem változik.

## Tesztelés

### Egységtesztek

A `HibaService` osztályra négy független JUnit-teszt készült:

1. sikeres létrehozás `UJ` állapottal,
2. hibás adat (a tárolt adat változatlan marad),
3. szabályos állapotváltás,
4. tiltott állapotváltás (a tárolt adat változatlan marad).

Futtatás:

```
mvn test
```

### Kézi tesztek

A böngészős és Postmanes próbák (T1–T8) a tesztelési lapon vannak: lista megnyitása, hibajegy felvétele, érvénytelen leírás, kétszeri állapotléptetés, tiltott váltás, nem létező azonosító, leállított szerver, egyszerre két lapon végzett módosítás.

## Kód és csomagok

```
src/
├── main/java/io/bootify/my_app/
│   ├── Controller/
│   ├── DTO/
│   ├── Model/
│   ├── Repository/
│   └── Service/
└── test/java/io/bootify/my_app/Service/
```
