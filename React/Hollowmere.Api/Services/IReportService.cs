using Hollowmere.Api.DTOs;

namespace Hollowmere.Api.Services;

public interface IReportService
{
    Task<List<ReportResponse>> GetAllAsync(int memberId, string? search = null, int? regionId = null, int? creatureId = null, string? status = null);
    Task<ReportResponse?> GetIdByAsync(int id, int memberId);
    Task<ReportResponse> CreateAsync(CreateReportRequest request, int memberId);
    Task<ReportResponse?> FileAsync(int id, int memberId);
    Task<ReportResponse?> UpdateAsync(int id, UpdateReportRequest request, int memberId);
    Task<bool> DeleteAsync(int id, int memberId);
}



