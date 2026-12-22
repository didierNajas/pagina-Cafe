# Coffee Store Backend

Reusable specialty-coffee e-commerce REST API built with Java 17, Spring Boot, Spring Data JPA, and PostgreSQL.

## Architecture

The backend separates HTTP controllers, services, repositories, DTOs, security, and persistence models. It currently exposes APIs for authentication, products, categories, users, orders, and payments.

The Java package root and Maven coordinates are `com.najas.coffee` and `com.najas.coffee:coffee-store-backend`.

## PostgreSQL and environment

PostgreSQL is the supported database. The application expects a JDBC URL and credentials from the environment; the local database name is `coffee_store_db`.

Copy `.env.example` to `.env` as a reference, then set the variables in the process environment before running Java. Spring Boot does not load `.env` files automatically.

Required:

- `DATABASE_URL` — PostgreSQL JDBC URL, for example `jdbc:postgresql://localhost:5432/coffee_store_db`.
- `DATABASE_USERNAME` and `DATABASE_PASSWORD` — database credentials.
- `JWT_SECRET` — unique random signing secret; do not use a committed or shared value.
- `PAYMENT_SUCCESS_URL`, `PAYMENT_PENDING_URL`, and `PAYMENT_FAILURE_URL` — Mercado Pago return URLs.

Optional:

- `JWT_EXPIRATION_MS` — JWT lifetime in milliseconds.
- `CORS_ALLOWED_ORIGINS` — comma-separated list of allowed frontend origins.
- `MERCADOPAGO_ACCESS_TOKEN` — payment provider credential.

Never commit `.env` or production credentials. Credentials that were previously stored in the repository should be rotated.

For a fresh local database, create `coffee_store_db`, then run `..\coffee-store-frontend\data-base\schema.sql` followed by `..\coffee-store-frontend\data-base\seed.sql` from the backend directory. The current model is documented in `..\coffee-store-frontend\data-base\coffee-store-schema.svg`. For an existing database, run `..\coffee-store-frontend\data-base\migrate_order_items.sql` once before starting the updated backend; it renames the old order table and columns without discarding rows.

## Run locally

Use JDK 17 and the Maven wrapper:

```powershell
.\mvnw.cmd clean package -DskipTests
.\mvnw.cmd spring-boot:run
```

Set the required environment variables before either command. The source `.env.example` is documentation only and is not loaded by Spring automatically.

## Frontend

From the repository root, start the Express frontend with:

```powershell
cd .\coffee-store-frontend
npm start
```

The backend project is in `coffee-store-backend/`; run the Maven commands above from that directory.

## Docker

Build the image from this directory:

```powershell
docker build -t coffee-store-backend .
```

The container runs the API on port 8080 and connects to an external PostgreSQL service. Pass `DATABASE_URL`, `DATABASE_USERNAME`, `DATABASE_PASSWORD`, and `JWT_SECRET` securely at runtime; do not bake credentials into the image.

## API reference

The OpenAPI UI is available at `/swagger-ui/index.html` when the service is running.
