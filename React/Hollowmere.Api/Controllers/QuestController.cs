using Hollowmere.Api.Data;
using Hollowmere.Api.DTOs;
using Hollowmere.Api.Models;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using System.Globalization;
using System.Security.Claims;

namespace Hollowmere.Api.Controllers;

[ApiController]
[Route("api/[controller]")]
[Authorize]
public class QuestController : BaseController
{
  public QuestController(AppDbContext context) : base(context)
  { }

  [HttpGet]
  public async Task<IActionResult> GetQuests()
  {
    var quests = await Context.Quests
      .Include(quest => quest.Leader)
      .Include(quest => quest.Requests)
      .ThenInclude(request => request.Member)
      .ToListAsync();
    return Ok(quests.Select(QuestResponse.FromEntity));
  }

  [HttpGet("{id}")]
  public async Task<ActionResult> GetQuest(int id)
  {
    var quest = await Context.Quests
      .Include(quest => quest.Leader)
      .Include(quest => quest.Requests)
      .ThenInclude(request => request.Member)
      .FirstOrDefaultAsync(quest => quest.Id == id);

    if (quest == null)
    {
      return NotFound();
    }

    return Ok(QuestResponse.FromEntity(quest));
  }

  [HttpPost]
  public async Task<ActionResult<QuestResponse>> PostQuest(CreateQuestRequest request)
  {
    if (!request.DepartureDate.HasValue)
    {
      return BadRequest("A valid departure date is required.");
    }

    var leaderId = GetMemberId();
    var leader = await Context.Members.FindAsync(leaderId);
    if (leader == null)
    {
      return BadRequest("The specified leader does not exist.");
    }

    Creature? creature = null;
    if (request.CreatureId.HasValue)
    {
      creature = await Context.Creatures.FindAsync(request.CreatureId.Value);
      if (creature == null)
      {
        return BadRequest("The specified creature does not exist.");
      }

      if (creature.Dangerous && !leader.Trained)
      {
        return BadRequest("A quest against a dangerous creature needs a trained leader.");
      }
    }

    var quest = new Quest
    {
      LeaderId = leaderId,
      Leader = leader,
      Village = request.Village,
      AreaDescription = request.AreaDescription,
      CreatureId = request.CreatureId,
      DepartureDate = request.DepartureDate!.Value.ToString("yyyy-MM-dd"),
      DurationDays = request.DurationDays,
      PartySize = request.PartySize,
      Cancelled = false
    };

    Context.Quests.Add(quest);
    await Context.SaveChangesAsync();

    return CreatedAtAction(
      nameof(GetQuest),
      new { id = quest.Id },
      QuestResponse.FromEntity(quest));
  }

  [HttpPut("{id}")]
  public async Task<ActionResult<QuestResponse>> PutQuest(
    int id, CreateQuestRequest request)
  {
    var quest = await Context.Quests
    .Include(item => item.Leader)
    .Include(item => item.Requests)
    .ThenInclude(request => request.Member)
    .FirstOrDefaultAsync(item => item.Id == id);
    if (quest == null)
    {
      return NotFound();
    }

    var memberId = GetMemberId();
    if (quest.LeaderId != memberId)
    {
      return Forbid();
    }

    var validationError = await ValidateQuestRequest(request, memberId);
    if (validationError != null)
    {
      return BadRequest(validationError);
    }

    var confirmedRequests = quest.Requests.Count(item => item.Confirmed);
    if (confirmedRequests + 1 > request.PartySize)
    {
      return BadRequest("Partysize cannot be smaller than its confirmed members");
    }

    if (request.CreatureId.HasValue)
    {
      var confirmedMemberIds = quest.Requests
      .Where(item => item.Confirmed)
      .Select(item => item.MemberId)
      .ToArray();
      var hasUntrainedMember = await Context.Members.AnyAsync(member => confirmedMemberIds.Contains(member.Id) && !member.Trained);

      if (hasUntrainedMember)
      {
        var creature = await Context.Creatures.FindAsync(request.CreatureId.Value);
        if (creature?.Dangerous == true)
        {
          return BadRequest("A dangerous quest can only include trained members.");
        }
      }
    }

    quest.Village = request.Village;
    quest.AreaDescription = request.AreaDescription;
    quest.CreatureId = request.CreatureId;
    quest.DepartureDate = request.DepartureDate!.Value.ToString("yyyy-MM-dd");
    quest.DurationDays = request.DurationDays;
    quest.PartySize = request.PartySize;
    await Context.SaveChangesAsync();

    return Ok(QuestResponse.FromEntity(quest));

  }

  [HttpDelete("{id}")]
  public async Task<IActionResult> DeleteQuest(int id)
  {
    var quest = await Context.Quests.FindAsync(id);
    if (quest == null)
    {
      return NotFound();
    }

    if (quest.LeaderId != GetMemberId())
    {
      return Forbid();
    }

    Context.Quests.Remove(quest);
    await Context.SaveChangesAsync();

    return NoContent();
  }

  [HttpPost("{id}/requests")]
  public async Task<ActionResult<QuestResponse>> RequestPlace(int id)
  {
    var quest = await Context.Quests
      .Include(item => item.Leader)
      .Include(item => item.Requests)
      .ThenInclude(request => request.Member)
      .FirstOrDefaultAsync(item => item.Id == id);
    if (quest == null)
    {
      return NotFound();
    }

    var memberId = GetMemberId();
    if (quest.Cancelled || HasDeparted(quest.DepartureDate))
    {
      return BadRequest("Requests are closed for this quest.");
    }
    if (quest.LeaderId == memberId)
    {
      return BadRequest("The quest leader cannot request a place.");
    }
    if (quest.Requests.Any(request => request.MemberId == memberId))
    {
      return Conflict("You have already requested a place.");
    }

    var member = await Context.Members.FindAsync(memberId);
    if (member == null)
    {
      return BadRequest("The requesting member does not exist.");
    }

    quest.Requests.Add(new QuestRequest { MemberId = memberId, Member = member });
    await Context.SaveChangesAsync();

    return Ok(QuestResponse.FromEntity(quest));
  }

  [HttpPost("{id}/requests/{requestId}/confirm")]
  public async Task<ActionResult<QuestResponse>> ConfirmRequest(int id, int requestId)
  {
    var quest = await Context.Quests
      .Include(item => item.Leader)
      .Include(item => item.Requests)
      .ThenInclude(request => request.Member)
      .Include(item => item.Creature)
      .FirstOrDefaultAsync(item => item.Id == id);
    if (quest == null)
    {
      return NotFound();
    }
    if (quest.LeaderId != GetMemberId())
    {
      return Forbid();
    }
    if (quest.Cancelled || HasDeparted(quest.DepartureDate))
    {
      return BadRequest("Requests can no longer be confirmed.");
    }

    var request = quest.Requests.FirstOrDefault(item => item.Id == requestId);
    if (request == null)
    {
      return NotFound();
    }
    if (request.Confirmed)
    {
      return Conflict("This request has already been confirmed.");
    }
    if (quest.Requests.Count(item => item.Confirmed) + 1 >= quest.PartySize)
    {
      return BadRequest("The party is full.");
    }

    var member = await Context.Members.FindAsync(request.MemberId);
    if (member == null)
    {
      return BadRequest("The requesting member does not exist.");
    }
    if (quest.Creature?.Dangerous == true && !member.Trained)
    {
      return BadRequest("Only trained members can join a quest for a dangerous creature.");
    }

    request.Confirmed = true;
    await Context.SaveChangesAsync();

    return Ok(QuestResponse.FromEntity(quest));
  }

  [HttpPut("{id}/cancel")]
  public async Task<ActionResult<QuestResponse>> CancelQuest(int id)
  {
    var quest = await Context.Quests
      .Include(item => item.Leader)
      .Include(item => item.Requests)
      .ThenInclude(request => request.Member)
      .FirstOrDefaultAsync(item => item.Id == id);
    if (quest == null)
    {
      return NotFound();
    }
    if (quest.LeaderId != GetMemberId())
    {
      return Forbid();
    }
    if (quest.Cancelled)
    {
      return Conflict("The quest has already been cancelled.");
    }

    quest.Cancelled = true;
    await Context.SaveChangesAsync();

    return Ok(QuestResponse.FromEntity(quest));
  }

  [HttpPut("{id}/transfer")]
  public async Task<ActionResult<QuestResponse>> TransferLeadership(
    int id, TransferQuestLeadershipRequest request)
  {
    var quest = await Context.Quests
      .Include(item => item.Leader)
      .Include(item => item.Requests)
      .ThenInclude(request => request.Member)
      .Include(item => item.Creature)
      .FirstOrDefaultAsync(item => item.Id == id);
    if (quest == null)
    {
      return NotFound();
    }

    var memberId = GetMemberId();
    if (quest.LeaderId != memberId)
    {
      return Forbid();
    }
    if (quest.Cancelled || HasDeparted(quest.DepartureDate))
    {
      return BadRequest("Leadership can no longer be transferred.");
    }

    var confirmedRequest = quest.Requests.FirstOrDefault(item =>
      item.MemberId == request.NewLeaderId && item.Confirmed);
    if (confirmedRequest == null)
    {
      return BadRequest("Choose a member with a confirmed place.");
    }
    if (quest.Requests.Any(item => item.MemberId == memberId))
    {
      return Conflict("The current leader already has a request for this quest.");
    }

    var newLeader = await Context.Members.FindAsync(request.NewLeaderId);
    if (newLeader == null)
    {
      return BadRequest("The new leader does not exist.");
    }
    if (quest.Creature?.Dangerous == true && !newLeader.Trained)
    {
      return BadRequest("Only a trained member can lead a dangerous quest.");
    }

    var currentLeader = await Context.Members.FindAsync(memberId);
    if (currentLeader == null)
    {
      return BadRequest("The current leader does not exist.");
    }

    confirmedRequest.MemberId = memberId;
    confirmedRequest.Member = currentLeader;
    quest.LeaderId = newLeader.Id;
    quest.Leader = newLeader;
    await Context.SaveChangesAsync();

    return Ok(QuestResponse.FromEntity(quest));
  }

  private async Task<string?> ValidateQuestRequest(
    CreateQuestRequest request,
    int memberId)
  {
    var leader = await Context.Members.FindAsync(memberId);
    if (leader == null)
    {
      return "The specified leader does not exist.";
    }

    if (request.CreatureId.HasValue)
    {
      var creature = await Context.Creatures.FindAsync(request.CreatureId.Value);
      if (creature == null)
      {
        return "The specified creature does not exist.";
      }

      if (creature.Dangerous && !leader.Trained)
      {
        return "A quest against a dangerous creature needs a trained leader.";
      }
    }

    return null;
  }

  private static bool HasDeparted(string departureDate)
  {
    return !DateOnly.TryParseExact(
        departureDate,
        "yyyy-MM-dd",
        CultureInfo.InvariantCulture,
        DateTimeStyles.None,
        out var date) ||
      date <= DateOnly.FromDateTime(DateTime.Today);
  }

  private int GetMemberId()
  {
    return int.Parse(User.FindFirstValue(ClaimTypes.NameIdentifier)!);
  }
}
