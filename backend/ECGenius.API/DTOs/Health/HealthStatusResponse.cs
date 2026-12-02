namespace ECGenius.API.DTOs.Health;

public sealed record HealthStatusResponse(string Status, string Service, DateTime TimestampUtc);
