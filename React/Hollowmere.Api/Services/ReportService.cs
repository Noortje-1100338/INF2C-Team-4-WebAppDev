using Hollowmere.Api.DTOs;
using Hollowmere.Api.Models;
using Hollowmere.Api.Repositories;

namespace Hollowmere.Api.Services;

public class ReportService : IReportService
{
    private const string Draft = "draft";
    private const string Filed = "filed";

    
    private readonly IReportRepository _reports;

    
    public ReportService(IReportRepository reports)
    {
        _reports = reports;
    }

    
    public async Task<List<ReportResponse>> GetAllAsync(int memberId, string? search = null, int? regionId = null, int? creatureId = null, string? status = null)
    {
        var term = string.IsNullOrWhiteSpace(search) ? null : search.Trim().ToLower();

        var reports = await _reports.FindAsync(r => 
            (r.Status == Filed || r.WriterId == memberId) &&
        
            (term == null 
                || r.Text.ToLower().Contains(term)
                || r.Region.Name.ToLower().Contains(term)
                || r.Encounters.Any(e => e.Creature.Name.ToLower().Contains(term))) && 
        
            (regionId == null || r.RegionId == regionId) &&
            (creatureId == null || r.Encounters.Any(e => e.CreatureId == creatureId)) &&
            (status == null || r.Status == status));
        
        return reports.Select(ToResponse).ToList()
;    

    }


    public async Task<ReportResponse?> GetIdByAsync(int id, int memberId)
    {
        var report = await _reports.GetIdByAsync(id);
        if (report is null || !CanSee(report, memberId))
        {
            return null;
        }
        return ToResponse(report);
    }

    
    public async Task<ReportResponse> CreateAsync(CreateReportRequest request, int memberId)
    {
        var reports = await _reports.GetAllAsync();
        if (reports.Any(r => r.WriterId == memberId && r.Status == Draft))
        {
            throw new InvalidOperationException(
                "Je hebt nog een concept. FIle dat rapport eerst even voordat je een nieuw rapport begint.");
        }

        var report = new Report
        {
            WriterId = memberId,
            RegionId = request.RegionId,
            DepartureDate = request.DepartureDate,
            Text = request.Text,
            Status = Draft,
            Encounters = request.Encounters
                    .Select(e => new Encounter 
                    {
                        CreatureId = e.CreatureId,
                        Outcome = e.Outcome
                    })
                    .ToList()
        };

        _reports.Add(report);
        await _reports.SaveChangesAsync();

        var saved = await _reports.GetIdByAsync(report.Id);
        return ToResponse(saved!);
    }

    
    public async Task<ReportResponse?> FileAsync(int id, int memberId)
    {
        var report = await _reports.GetIdByAsync(id);
        if (report is null || !CanSee(report, memberId))
        {
            return null;
        }

        if (report.WriterId != memberId)
        {
            throw new InvalidOperationException("Alleen de schrijver kan dit rapport filen.");
        }

        if (report.Status == Draft)
        {
            report.Status = Filed;
            await _reports.SaveChangesAsync();

        }

        return ToResponse(report);

    }

    public async Task<ReportResponse?> UpdateAsync(int id, UpdateReportRequest request, int memberId)
    {
        var report = await _reports.GetIdByAsync(id);
        if (report is null || !CanSee(report, memberId))
        {
            return null;   
        }

        EnsureEditable(report, memberId);

        report.RegionId = request.RegionId;
        report.DepartureDate = request.DepartureDate;
        report.Text = request.Text;

        report.Encounters.Clear();
        foreach (var e in request.Encounters)
        {
            report.Encounters.Add(new Encounter
            {
                CreatureId = e.CreatureId,
                Outcome = e.Outcome
            });
        }

        await _reports.SaveChangesAsync();

        var saved = await _reports.GetIdByAsync(id);
        return ToResponse(saved!);
    }

    public async Task<bool> DeleteAsync(int id, int memberId)
    {
        var report = await _reports.GetIdByAsync(id);
        if (report is null || !CanSee(report, memberId))
        {
            return false;
        }

        EnsureEditable(report, memberId);

        _reports.Delete(report);
        await _reports.SaveChangesAsync();
        return true;
    }

    private static void EnsureEditable(Report report, int memberId)
    {
        if (report.WriterId != memberId)
        {
            throw new InvalidOperationException("Alleen de schrijver kan dit rapport aanpassen");
        }

        if (report.Status != Draft)
        {
            throw new InvalidOperationException("Een gefiled rapport kan niet meer veranderd worden");
        }
    }
    

    private static bool CanSee(Report report, int memberId)
        => report.Status == Filed || report.WriterId == memberId;

    
    private static ReportResponse ToResponse(Report report) => new()
    {
        Id = report.Id,
        WriterId = report.WriterId,
        WriterName = report.Writer.Name,
        RegionId = report.RegionId,
        RegionName = report.Region.Name,
        DepartureDate = report.DepartureDate,
        Text = report.Text,
        Status = report.Status,
        Encounters = report.Encounters
            .Select(e => new EncounterResponse
            {
                Id = e.Id,
                CreatureId = e.CreatureId,
                CreatureName = e.Creature.Name,
                Outcome = e.Outcome
            })
            .ToList()
    };
}
