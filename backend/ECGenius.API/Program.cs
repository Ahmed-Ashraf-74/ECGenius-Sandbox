using System.Diagnostics;
using ECGenius.API.Data;
using ECGenius.API.Data.Queries;
using ECGenius.API.Interfaces;
using ECGenius.API.Services;
using Microsoft.AspNetCore.Diagnostics;
using Microsoft.EntityFrameworkCore;

var builder = WebApplication.CreateBuilder(args);

// Register application services
builder.Services.AddControllers();
builder.Services.AddCors(options =>
{
    options.AddPolicy("FrontendDev", policy =>
        policy.WithOrigins("http://localhost:5173", "http://127.0.0.1:5173")
              .AllowAnyHeader()
              .AllowAnyMethod());
});
builder.Services.AddProblemDetails();
builder.Services.AddDbContext<ECGeniusDbContext>(options =>
{
    var connectionString = builder.Configuration.GetConnectionString("ECGenius");
    if (string.IsNullOrWhiteSpace(connectionString))
    {
        throw new InvalidOperationException("Configure the ConnectionStrings:ECGenius connection string.");
    }

    options.UseSqlServer(connectionString);
});
builder.Services.AddScoped<IExaminationQueries, ExaminationQueries>();
builder.Services.AddScoped<ExaminationQueryService>();

// Configure OpenAPI documentation
builder.Services.AddOpenApi("v1", options =>
{
    options.AddDocumentTransformer((document, context, cancellationToken) =>
    {
        document.Info = new()
        {
            Title = "ECGenius API",
            Version = "v1",
            Description = "Backend API for ECGenius: AI-powered ECG analysis and automated reporting."
        };

        return Task.CompletedTask;
    });
});

var app = builder.Build();

app.UseExceptionHandler(new ExceptionHandlerOptions
{
    // Log only safe metadata for handled exceptions.
    SuppressDiagnosticsCallback = _ => true,
    ExceptionHandler = context =>
    {
        var traceId = Activity.Current?.Id ?? context.TraceIdentifier;
        var exceptionType = context.Features.Get<IExceptionHandlerFeature>()?.Error.GetType().Name;

        try
        {
            app.Logger.LogError("Unhandled API exception {ExceptionType}. Trace ID {TraceId}.", exceptionType, traceId);
        }
        catch (AggregateException)
        {
            // Preserve the safe response if a logging provider fails.
        }

        return CreateProblem(StatusCodes.Status500InternalServerError, traceId).ExecuteAsync(context);
    }
});

app.UseStatusCodePages(statusCodeContext =>
{
    var context = statusCodeContext.HttpContext;
    var traceId = Activity.Current?.Id ?? context.TraceIdentifier;

    return CreateProblem(context.Response.StatusCode, traceId).ExecuteAsync(context);
});

// Configure Swagger and OpenAPI in Development
if (app.Environment.IsDevelopment())
{
    app.MapOpenApi();

    app.UseSwaggerUI(options =>
    {
        options.SwaggerEndpoint("/openapi/v1.json", "ECGenius API v1");
    });

    // Redirect root URL to Swagger UI
    app.MapGet("/", () => Results.Redirect("/swagger"))
       .ExcludeFromDescription();
}

if (app.Environment.IsDevelopment())
{
    app.UseCors("FrontendDev");
}

// Configure HTTPS redirection
app.UseHttpsRedirection();

// Map API Controllers
app.MapControllers();

app.Run();

static IResult CreateProblem(int statusCode, string traceId) => Results.Problem(
    statusCode: statusCode,
    extensions: new Dictionary<string, object?> { ["traceId"] = traceId });
