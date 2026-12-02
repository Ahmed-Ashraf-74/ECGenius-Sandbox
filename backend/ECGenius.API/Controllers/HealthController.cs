using ECGenius.API.DTOs.Health;
using Microsoft.AspNetCore.Mvc;

namespace ECGenius.API.Controllers;

/// <summary>
/// Health check endpoints used to verify that the API is running.
/// </summary>
[ApiController]
[Route("api/[controller]")]
public class HealthController : ControllerBase
{
    /// <summary>
    /// Returns the current status of the ECGenius API.
    /// </summary>
    /// <returns>API status, service name and server time (UTC).</returns>
    /// <response code="200">The API is running.</response>
    [HttpGet]
    [ProducesResponseType<HealthStatusResponse>(StatusCodes.Status200OK, "application/json")]
    [ProducesResponseType<ProblemDetails>(StatusCodes.Status500InternalServerError, "application/problem+json")]
    public ActionResult<HealthStatusResponse> Get()
    {
        return Ok(new HealthStatusResponse("Healthy", "ECGenius API", DateTime.UtcNow));
    }
}
