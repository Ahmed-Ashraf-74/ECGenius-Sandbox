# ECGenius Backend

Backend application built using C#, ASP.NET Core Web API, and SQL Server.

Responsible for:
- API development
- Business logic
- Database integration
- AI service integration
- ECG reports management
## Running the API

**Requirements:** .NET 10 SDK

```
dotnet run --project backend/ECGenius.API
```

Then open `http://localhost:5255`. It redirects to Swagger UI (`/swagger`) in the Development environment.

## Swagger

- Swagger UI: `/swagger`
- OpenAPI document: `/openapi/v1.json`
- Endpoint descriptions come from XML comments (`///`) in the controllers.

## Available Endpoints

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/Health` | Returns the API status |

## Tested

- `dotnet build` succeeds with no errors or warnings.
- `GET /api/Health` returns `200` with `status: Healthy`, tested from Swagger UI.