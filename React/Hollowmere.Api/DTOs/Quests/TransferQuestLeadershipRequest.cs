using System.ComponentModel.DataAnnotations;

namespace Hollowmere.Api.DTOs;

public class TransferQuestLeadershipRequest
{
  [Range(1, int.MaxValue)]
  public int NewLeaderId { get; set; }
}
