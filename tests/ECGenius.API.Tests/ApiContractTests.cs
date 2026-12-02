using System.Collections.Concurrent;
using System.Net;
using System.Net.Http.Json;
using System.Text.Json;
using ECGenius.API.Controllers;
using ECGenius.API.Data;
using ECGenius.API.Data.Queries;
using ECGenius.API.DTOs.Health;
using ECGenius.API.Interfaces;
using ECGenius.API.Services;
using Microsoft.AspNetCore.Hosting;
using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.Mvc.Filters;
using Microsoft.AspNetCore.Mvc.Testing;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.DependencyInjection;
using Microsoft.Extensions.Logging;
using Xunit;

namespace ECGenius.API.Tests;

public sealed class ApiContractTests(ApiTestHost host) : IClassFixture<ApiTestHost>, IDisposable
{
    private readonly HttpClient client = host.CreateClient(new WebApplicationFactoryClientOptions
    {
        BaseAddress = new Uri("https://localhost"),
        AllowAutoRedirect = false
    });

    [Fact]
    public async Task HealthReturnsTheTypedContractWithUtcTimestamp()
    {
        var before = DateTime.UtcNow;
        using var response = await client.GetAsync("/api/Health");
        var after = DateTime.UtcNow;

        Assert.Equal(HttpStatusCode.OK, response.StatusCode);
        Assert.Equal("application/json", response.Content.Headers.ContentType?.MediaType);
        var health = Assert.IsType<HealthStatusResponse>(await response.Content.ReadFromJsonAsync<HealthStatusResponse>());
        Assert.Equal("Healthy", health.Status);
        Assert.Equal("ECGenius API", health.Service);
        Assert.Equal(DateTimeKind.Utc, health.TimestampUtc.Kind);
        Assert.InRange(health.TimestampUtc, before, after);

        using var body = JsonDocument.Parse(await response.Content.ReadAsStringAsync());
        Assert.Equal(new[] { "service", "status", "timestampUtc" }, PropertyNames(body.RootElement));
    }

    [Fact]
    public async Task DevelopmentOpenApiListsHealthAndSwaggerUiResponds()
    {
        using var response = await client.GetAsync("/openapi/v1.json");
        Assert.Equal(HttpStatusCode.OK, response.StatusCode);
        using var document = JsonDocument.Parse(await response.Content.ReadAsStringAsync());
        var route = Assert.Single(document.RootElement.GetProperty("paths").EnumerateObject());
        Assert.Equal("/api/Health", route.Name, ignoreCase: true);
        Assert.True(route.Value.GetProperty("get").GetProperty("responses").TryGetProperty("200", out _));

        using var swagger = await client.GetAsync("/swagger/index.html");
        Assert.Equal(HttpStatusCode.OK, swagger.StatusCode);
        Assert.Equal("text/html", swagger.Content.Headers.ContentType?.MediaType);
        Assert.Contains("Swagger UI", await swagger.Content.ReadAsStringAsync());
    }

    [Fact]
    public async Task UnknownApiRouteReturnsProblemDetails()
    {
        using var response = await client.GetAsync("/api/unmapped-test-route");
        using var body = await ReadProblemAsync(response, HttpStatusCode.NotFound);
        Assert.False(body.RootElement.TryGetProperty("instance", out _));
    }

    [Fact]
    public async Task InvalidModelStateReturnsValidationProblemDetails()
    {
        using var request = new HttpRequestMessage(HttpMethod.Get, "/api/Health");
        request.Headers.Add(ApiTestHost.ScenarioHeader, "invalid-model-state");
        using var response = await client.SendAsync(request);
        using var body = await ReadProblemAsync(response, HttpStatusCode.BadRequest);

        var error = Assert.Single(body.RootElement.GetProperty("errors")
            .GetProperty("SyntheticField").EnumerateArray());
        Assert.Equal("A value is required.", error.GetString());
    }

    [Fact]
    public async Task UnexpectedExceptionProducesSanitizedProblemDetailsAndLogs()
    {
        using var request = new HttpRequestMessage(HttpMethod.Get, "/api/Health");
        request.Headers.Add(ApiTestHost.ScenarioHeader, "throw");
        using var response = await client.SendAsync(request);
        using var body = await ReadProblemAsync(response, HttpStatusCode.InternalServerError);

        Assert.Equal(new[] { "status", "title", "traceId", "type" }, PropertyNames(body.RootElement));
        var traceId = body.RootElement.GetProperty("traceId").GetString()!;
        Assert.Contains(host.LogMessages, message =>
            message.Contains("Unhandled API exception InvalidOperationException.", StringComparison.Ordinal) &&
            message.Contains(traceId, StringComparison.Ordinal));

        foreach (var marker in ApiTestHost.PrivateMarkers)
        {
            Assert.DoesNotContain(marker, body.RootElement.GetRawText());
            Assert.DoesNotContain(host.LogMessages, message => message.Contains(marker, StringComparison.Ordinal));
        }
    }

    [Fact]
    public void ExaminationDependenciesResolveAndUseScopedLifetimes()
    {
        using var first = host.Services.CreateScope();
        using var second = host.Services.CreateScope();
        var context = first.ServiceProvider.GetRequiredService<ECGeniusDbContext>();
        Assert.Equal("Microsoft.EntityFrameworkCore.SqlServer", context.Database.ProviderName);
        Assert.Equal("HttpContractTests", context.Database.GetDbConnection().Database);
        Assert.IsType<ExaminationQueries>(first.ServiceProvider.GetRequiredService<IExaminationQueries>());

        AssertScoped<ECGeniusDbContext>(first, second);
        AssertScoped<IExaminationQueries>(first, second);
        AssertScoped<ExaminationQueryService>(first, second);
    }

    public void Dispose() => client.Dispose();

    private static void AssertScoped<T>(IServiceScope first, IServiceScope second) where T : class
    {
        var instance = first.ServiceProvider.GetRequiredService<T>();
        Assert.Same(instance, first.ServiceProvider.GetRequiredService<T>());
        Assert.NotSame(instance, second.ServiceProvider.GetRequiredService<T>());
    }

    private static string[] PropertyNames(JsonElement element) => element.EnumerateObject()
        .Select(property => property.Name).OrderBy(name => name, StringComparer.Ordinal).ToArray();

    private static async Task<JsonDocument> ReadProblemAsync(HttpResponseMessage response, HttpStatusCode status)
    {
        Assert.Equal(status, response.StatusCode);
        Assert.Equal("application/problem+json", response.Content.Headers.ContentType?.MediaType);
        var body = JsonDocument.Parse(await response.Content.ReadAsStringAsync());
        var root = body.RootElement;
        Assert.Equal((int)status, root.GetProperty("status").GetInt32());
        Assert.False(string.IsNullOrWhiteSpace(root.GetProperty("type").GetString()));
        Assert.False(string.IsNullOrWhiteSpace(root.GetProperty("title").GetString()));
        Assert.False(string.IsNullOrWhiteSpace(root.GetProperty("traceId").GetString()));
        return body;
    }
}

public sealed class ApiTestHost : WebApplicationFactory<HealthController>
{
    internal const string ScenarioHeader = "X-ECGenius-Test-Scenario";
    internal static readonly string[] PrivateMarkers =
        ["synthetic-exception-marker", "synthetic-credential-marker", "synthetic-sql-marker", "synthetic-record-marker"];

    internal ConcurrentQueue<string> LogMessages { get; } = new();

    protected override void ConfigureWebHost(IWebHostBuilder builder)
    {
        builder.UseEnvironment("Development");
        builder.ConfigureAppConfiguration((_, configuration) => configuration.AddInMemoryCollection(
            new Dictionary<string, string?>
            {
                ["ConnectionStrings:ECGenius"] = "Server=unused.invalid;Database=HttpContractTests;Integrated Security=True"
            }));
        builder.ConfigureServices(services => services.Configure<MvcOptions>(options =>
            options.Filters.Add(new TestScenarioFilter())));
        builder.ConfigureLogging(logging => logging.AddProvider(new TestLogProvider(LogMessages)));
    }

    private sealed class TestScenarioFilter : ActionFilterAttribute
    {
        public TestScenarioFilter() => Order = int.MinValue;

        public override void OnActionExecuting(ActionExecutingContext context)
        {
            switch (context.HttpContext.Request.Headers[ScenarioHeader].ToString())
            {
                case "invalid-model-state":
                    context.ModelState.AddModelError("SyntheticField", "A value is required.");
                    break;
                case "throw":
                    throw new InvalidOperationException(string.Join(' ', PrivateMarkers));
            }
        }
    }

    private sealed class TestLogProvider(ConcurrentQueue<string> messages) : ILoggerProvider
    {
        public ILogger CreateLogger(string categoryName) => new TestLogger(messages);

        public void Dispose() { }

        private sealed class TestLogger(ConcurrentQueue<string> messages) : ILogger
        {
            public IDisposable? BeginScope<TState>(TState state) where TState : notnull => null;

            public bool IsEnabled(LogLevel logLevel) => true;

            public void Log<TState>(LogLevel level, EventId eventId, TState state, Exception? exception,
                Func<TState, Exception?, string> formatter) => messages.Enqueue(formatter(state, exception) + exception);
        }
    }
}
