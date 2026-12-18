using Hollowmere.Api.Models;
using System.Linq.Expressions;

namespace Hollowmere.Api.Repositories;

public interface IReportRepository
{
    Task<List<Report>> GetAllAsync();
    Task<List<Report>> FindAsync(Expression<Func<Report, bool>> predicate);
    Task<Report?> GetIdByAsync(int id);
    void Add(Report report);
    void Delete(Report report);
    Task<int> SaveChangesAsync();
}