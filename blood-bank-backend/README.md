# Blood Bank Backend

A beginner-friendly Spring Boot REST API with two modules:

1. Donor management
2. Blood stock management

The backend uses Java, Spring Web, Spring Data JPA, Hibernate, and PostgreSQL. Donor and stock endpoints accept and return JSON. Blood groups use values such as `A_POSITIVE` in the API and are stored as `A+` in PostgreSQL.

## Project structure

```text
src/main/java/com/blood/
├── BloodApplication.java
├── controller/
│   ├── BloodController.java
│   └── DonorController.java
├── dto/
│   └── StockUpdateRequest.java
├── entity/
│   ├── BloodGroup.java
│   ├── BloodGroupConverter.java
│   ├── BloodStock.java
│   └── Donor.java
├── exception/
│   └── ResourceNotFoundException.java
├── repository/
│   ├── BloodRepository.java
│   └── DonorRepository.java
└── service/
    ├── BloodService.java
    └── DonorService.java
```

An entity describes a database table. A repository provides database operations. A service contains application logic, and a controller exposes that logic through HTTP endpoints. Spring Boot connects these layers using dependency injection.

`StockUpdateRequest` represents the JSON body used to update stock. `BloodGroup` and its converter preserve the database representation (`A+`, `O-`, etc.) while the API uses clear names (`A_POSITIVE`, `O_NEGATIVE`).

## PostgreSQL setup

Install **PostgreSQL Server**. pgAdmin is a tool for managing the server; installing pgAdmin alone does not install PostgreSQL Server.

In pgAdmin, connect to your local PostgreSQL server. Open the Query Tool while connected to the default `postgres` database, then create the application database if it does not already exist:

```sql
CREATE DATABASE blood_bank;
```

The default connection is `localhost:5432/blood_bank`. Hibernate creates or updates the entity tables when the application starts; it does not create the database itself.

The application defaults to the local `postgres` account for beginner setup. Configure its password through an environment variable rather than saving it in source files. For a shared or deployed environment, use a dedicated PostgreSQL role with access to `blood_bank`.

The previous MySQL database is not changed or copied. Hibernate does not migrate data from MySQL to PostgreSQL, and it does not drop old tables.

### Run from PowerShell

Open PowerShell in the `blood-bank-backend` directory. Set the PostgreSQL account credentials, then start the backend:

```powershell
$env:DATABASE_URL = "jdbc:postgresql://localhost:5432/blood_bank"
$env:DATABASE_USERNAME = "postgres"
$env:DATABASE_PASSWORD = "your-postgres-password"
mvn spring-boot:run
```

If the PostgreSQL account has no password, leave `DATABASE_PASSWORD` unset. The application starts on `http://localhost:8080`.

## CRUD API

Blood groups accepted by the API are `A_POSITIVE`, `A_NEGATIVE`, `B_POSITIVE`, `B_NEGATIVE`, `AB_POSITIVE`, `AB_NEGATIVE`, `O_POSITIVE`, and `O_NEGATIVE`.

| Method | URL | Purpose |
|---|---|---|
| GET | `/api/donors` | List donors |
| GET | `/api/donors?bloodGroup=O_POSITIVE` | Filter donors by blood group |
| GET | `/api/donors/{id}` | Find one donor |
| POST | `/api/donors` | Create a donor |
| PUT | `/api/donors/{id}` | Update a donor |
| DELETE | `/api/donors/{id}` | Delete a donor |
| GET | `/api/blood-stock` | List stock entries |
| GET | `/api/blood-stock/{bloodGroup}` | Find stock for a blood group |
| POST | `/api/blood-stock` | Create a stock entry |
| PUT | `/api/blood-stock/{bloodGroup}` | Set available units |
| DELETE | `/api/blood-stock/{bloodGroup}` | Delete a stock entry |

### Postman examples

Create a donor with `POST http://localhost:8080/api/donors`:

```json
{
  "name": "Asha Patil",
  "age": 28,
  "gender": "Female",
  "bloodGroup": "A_POSITIVE",
  "phone": "9876543210",
  "address": "Pune"
}
```

Create a stock entry with `POST http://localhost:8080/api/blood-stock`:

```json
{
  "bloodGroup": "A_POSITIVE",
  "unitsAvailable": 10
}
```

Update the stock count with `PUT http://localhost:8080/api/blood-stock/A_POSITIVE`:

```json
{
  "unitsAvailable": 12
}
```

For donor updates, use the same donor JSON with `PUT /api/donors/{id}`. Delete endpoints return `204 No Content`. Requests for missing donors or stock return `404 Not Found`; invalid request fields return `400 Bad Request`.

## Common connection errors

- **Unknown database `blood_bank`:** create the database in PostgreSQL using the SQL above.
- **Password authentication failed:** check the PostgreSQL username and password in the environment variables.
- **Connection refused:** start the PostgreSQL Server service and confirm it is listening on port `5432`.
- **Port 8080 already in use:** set `PORT` to another available port before starting.

Run the backend tests with:

```powershell
mvn test
```

This backend no longer provides login, blood-request, or donation endpoints. The existing React app still contains screens that depend on some of those endpoints; it was not changed as part of this backend-only update.
