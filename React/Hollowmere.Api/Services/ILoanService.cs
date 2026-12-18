using Hollowmere.Api.DTOs;

namespace Hollowmere.Api.Services;

public interface ILoanService
{
    Task<IEnumerable<LoanResponse>> GetAllAsync();
    Task<LoanResponse> CreateAsync(CreateLoanRequest request, int memberId);
    Task<LoanResponse> ReturnAsync(int loanId, ReturnLoanRequest request, int memberId);
    Task<IEnumerable<LoanResponse>> GetMineAsync(int memberId);
    Task<IEnumerable<LoanResponse>> GetForGearAsync(int gearId);
    LoanPolicyResponse GetPolicy();
}