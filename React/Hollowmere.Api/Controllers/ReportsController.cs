using Hollowmere.Api.DTOs;
using Hollowmere.Api.Services;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using System.Security.Claims;

namespace Hollowmere.Api.Controllers;

[ApiController]
[Route("api/[controller]")]
[Authorize]
public class ReportsController : ControllerBase
{
    private readonly IReportService _reports;

    public ReportsController(IReportService reports)
    {
        _reports = reports;
    }

    [HttpGet]
    public async Task<ActionResult<List<ReportResponse>>> GetAll(
        [FromQuery] string? search,
        [FromQuery] int? regionId,
        [FromQuery] int? creatureId,
        [FromQuery] string? status)
        => Ok(await _reports.GetAllAsync(GetMemberId(), search, regionId, creatureId, status));

    
    [HttpGet("{id:int}")]
    public async Task<ActionResult<ReportResponse>> GetById(int id)
    {
        var report = await _reports.GetIdByAsync(id, GetMemberId());
        return report is null? NotFound() : Ok(report);
    }

    [HttpPost]
    public async Task<ActionResult<ReportResponse>> Create(CreateReportRequest request)
    {
        try
        {
            var created = await _reports.CreateAsync(request, GetMemberId());
            return CreatedAtAction(nameof(GetById), new { id = created.Id }, created);
        }
        catch (InvalidOperationException ex)
        {
            return BadRequest(new { message = ex.Message });
        }
    }

    [HttpPatch("{id:int}")]
    public async Task<ActionResult<ReportResponse>> UpdateStatus(int id, UpdateReportStatusRequest request)
    {
        if (request.Status != "filed")
        {
            return BadRequest(new { message = "Een rapport kan alleen gefiled worden"});
        }
        
        try 
        {
            var filed = await _reports.FileAsync(id, GetMemberId());
            return filed is null ? NotFound() : Ok(filed);
        }
        catch (InvalidOperationException ex)
        {
            return BadRequest(new { message = ex.Message });
        }
    }

    [HttpPut("{id:int}")]
    public async Task<ActionResult<ReportResponse>> Update(int id, UpdateReportRequest request)
    {
        try
        {
            var updated = await _reports.UpdateAsync(id, request, GetMemberId());
            return updated is null ? NotFound() : Ok(updated);
        }
        catch (InvalidOperationException ex)
        {
            return BadRequest(new { message = ex.Message });
        }
    }

    [HttpDelete("{id:int}")]
    public async Task<IActionResult> Delete(int id)
    {
        try
        {
            var deleted = await _reports.DeleteAsync(id, GetMemberId());
            return deleted ? NoContent() : NotFound();
        }
        catch (InvalidOperationException ex)
        {
            return BadRequest(new { message = ex.Message });
        }
    }

    private int GetMemberId()
    {
        return int.Parse(User.FindFirstValue(ClaimTypes.NameIdentifier)!);
    }
}

