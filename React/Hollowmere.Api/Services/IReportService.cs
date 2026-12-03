using Hollowmere.Api.DTOs;

namespace Hollowmere.Api.Services;

public interface IReportService
{
    Task<List<ReportResponse>> GetAllAsync(int memberId);
    Task<ReportResponse?> GetIdByAsync(int id, int memberId);
    Task<ReportResponse> CreateAsync(CreateReportRequest request, int memberId);
    Task<ReportResponse?> FileAsync(int id, int memberId);
}



