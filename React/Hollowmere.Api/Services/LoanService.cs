using Hollowmere.Api.DTOs;
using Hollowmere.Api.Models;
using Hollowmere.Api.Repositories;
using Hollowmere.Api.Configuration;
using Microsoft.Extensions.Options;
namespace Hollowmere.Api.Services;


public class LoanService : ILoanService
{
    private readonly ILoanRepository _loans;
    private readonly IRepository<GearItem> _gear;
    private readonly IRepository<Member> _members;
    private readonly LoanPolicyOptions _policy;
    public LoanService(ILoanRepository loans, IRepository<GearItem> gear, IRepository<Member> members, IOptions<LoanPolicyOptions> policy)
    {
        _loans = loans;
        _gear = gear;
        _members = members;
        _policy = policy.Value;
    }

    public async Task<IEnumerable<LoanResponse>> GetAllAsync()
    {
        var loans = await _loans.GetAllAsync();
        return loans.Select(ToResponse);
    }

    public async Task<IEnumerable<LoanResponse>> GetMineAsync(int memberId)
    {
        var loans = await _loans.GetActiveForMemberAsync(memberId);
        return loans.Select(ToResponse);
    }

    public async Task<IEnumerable<LoanResponse>> GetForGearAsync(int gearId)
    {
        var loans = await _loans.GetForGearAsync(gearId);
        return loans.Select(ToResponse);
    }

    public LoanPolicyResponse GetPolicy() => new() { MaxLoanDays = _policy.MaxLoanDays };
    public async Task<LoanResponse> CreateAsync(CreateLoanRequest request, int memberId)
    {
        var gear = await _gear.GetIdByAsync(request.GearId);
        if (gear == null)
            throw new InvalidOperationException("Gear not found.");
        if (gear.Retired)
            throw new InvalidOperationException("Gear is retired.");

        var member = await _members.GetIdByAsync(memberId);
        if (member == null)
            throw new InvalidOperationException("Member not found.");
        if (gear.Dangerous && !member.Trained)
            throw new InvalidOperationException("You are not yet trained for dangerous gear.");

        var activeLoan = await _loans.GetActiveForGearAsync(request.GearId);
        if (activeLoan != null)
            throw new InvalidOperationException(activeLoan.MemberId == memberId
            ? "You already have this gear."
            : "Gear is already on loan to another member.");
        
        var now = DateTime.UtcNow;
        if (await _loans.HasOverdueLoanAsync(memberId, now))
            throw new InvalidOperationException("You have an overdue item. Please return it before borrowing a new one.");
        
        var lateReturns = await _loans.CountLateReturnsSinceAsync(memberId, now.AddYears(-1));
        if (lateReturns >= _policy.LateReturnLimit)
            throw new InvalidOperationException($"You returned gear late {lateReturns} times in the past year and cannot borrow any more gear for the time being.");
        
        var loan = new Loan
        {
            GearId = request.GearId,
            MemberId = memberId,
            StartDate = now,
            DueDate = now.AddDays(_policy.MaxLoanDays)
        };
        _loans.Add(loan);
        await _loans.SaveChangesAsync();

        var saved = await _loans.GetByIdAsync(loan.Id);
        return ToResponse(saved!);
    }

    public async Task<LoanResponse> ReturnAsync(int loanId, ReturnLoanRequest request, int memberId)
    {
        var loan = await _loans.GetByIdAsync(loanId);
        if (loan == null)
            throw new InvalidOperationException("Loan not found.");
        if (loan.ReturnedAt != null)
            throw new InvalidOperationException("Gear is already returned.");
        
        var member = await _members.GetIdByAsync(memberId);
        if (member == null)
            throw new InvalidOperationException("Member not found.");
        if (loan.MemberId != memberId && !member.Quartermaster)
            throw new InvalidOperationException("Only a quartermaster or the borrower can return this loan.");
        if (!GearConditions.IsValid(request.Condition))
            throw new InvalidOperationException("Choose a valid condition for the gear.");
        if (!GearConditions.IsAtLeastAsWorn(request.Condition, loan.Gear.Condition))
            throw new InvalidOperationException("The guild does not repair gear, so the condition cannot improve.");
        loan.Gear.Condition = request.Condition;
        loan.ReturnedAt = DateTime.UtcNow;
        loan.ConditionNote = request.ConditionNote;
        await _loans.SaveChangesAsync();

        return ToResponse(loan);
    }

    private static LoanResponse ToResponse(Loan loan) => new()
    {
        Id = loan.Id,
        GearId = loan.GearId,
        GearName = loan.Gear.Name,
        GearImageUrl = string.IsNullOrEmpty(loan.Gear.ImageUrl) ? null : loan.Gear.ImageUrl,
        MemberId = loan.MemberId,
        MemberName = loan.Member.Name,
        StartDate = loan.StartDate,
        DueDate = loan.DueDate,
        ReturnedAt = loan.ReturnedAt,
        ConditionNote = loan.ConditionNote
    };
}