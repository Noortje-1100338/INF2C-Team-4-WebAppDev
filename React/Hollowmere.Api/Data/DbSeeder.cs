using System.Globalization;
using Hollowmere.Api.Models;
using Microsoft.EntityFrameworkCore;

namespace Hollowmere.Api.Data;

public static class DbSeeder
{
  public static async Task SeedAsync(AppDbContext db)
  {

    var members = new[]
    {
            new Member { Id = 7, Name = "7", Trained = true },
            new Member { Id = 12, Name = "12", Trained = true },
            new Member { Id = 3, Name = "3", Trained = false },
            new Member { Id = 1, Name = "1", Trained = false },
            new Member { Id = 9, Name = "9", Trained = true }
        };

    var existingMemberIds = await db.Members
        .Select(member => member.Id)
        .ToListAsync();
    db.Members.AddRange(
        members.Where(member => !existingMemberIds.Contains(member.Id)));

    var regions = new[]
    {
            new Region { Id = 1, Name = "Swamp" },
            new Region { Id = 2, Name = "Forest" },
            new Region { Id = 3, Name = "Plains" },
            new Region { Id = 4, Name = "Cave" },
            new Region { Id = 5, Name = "End" }
        };

    var existingRegionIds = await db.Regions
        .Select(region => region.Id)
        .ToListAsync();
    db.Regions.AddRange(
        regions.Where(region => !existingRegionIds.Contains(region.Id)));

    await db.SaveChangesAsync();

    if (!await db.Members.AnyAsync(m => m.Email == "quartermaster@hollowmere.test"))
    db.Members.Add(new Member
    {
        Name = "Quartermaster",
        Email = "quartermaster@hollowmere.test",
        PasswordHash = BCrypt.Net.BCrypt.HashPassword("quartermaster"),
        Trained = true,
        Quartermaster = true
    });

    var testMembers = new[]
    {
        new Member
        {
            Name = "Hans",
            Email = "hans@test.nl",
            PasswordHash = BCrypt.Net.BCrypt.HashPassword("hans123"),
            Trained = true
        },
        new Member
        {
            Name = "Pieter",
            Email = "pieter@test.nl",
            PasswordHash = BCrypt.Net.BCrypt.HashPassword("pieter123"),
            Trained = true
        },
        new Member
        {
            Name = "Sanne",
            Email = "sanne@test.nl",
            PasswordHash = BCrypt.Net.BCrypt.HashPassword("sanne123"),
            Trained = false
        },
        new Member
        {
            Name = "Bas",
            Email = "bas@test.nl",
            PasswordHash = BCrypt.Net.BCrypt.HashPassword("bas123"),
            Trained = false
        }
    };
    var existingMemberEmails = await db.Members
        .Select(member => member.Email)
        .ToListAsync();
    db.Members.AddRange(
        testMembers.Where(member => !existingMemberEmails.Contains(member.Email)));
    await db.SaveChangesAsync();

    var hans = await db.Members.FirstAsync(member => member.Email == "hans@test.nl");
    var pieter = await db.Members.FirstAsync(member => member.Email == "pieter@test.nl");
    var sanne = await db.Members.FirstAsync(member => member.Email == "sanne@test.nl");
    var bas = await db.Members.FirstAsync(member => member.Email == "bas@test.nl");
    var memberOne = await db.Members.FirstAsync(member => member.Id == 1);

    var creatures = new[]
    {
            new Creature
            {
                Id = 1, Name = "Zombie", RegionId = 1,
                Dangerous = true, Description = "", ImageUrl = ""
            },
            new Creature
            {
                Id = 2, Name = "Creeper", RegionId = 2,
                Dangerous = true, Description = "", ImageUrl = ""
            },
            new Creature
            {
                Id = 3, Name = "Skeleton", RegionId = 3,
                Dangerous = true, Description = "", ImageUrl = ""
            },
            new Creature
            {
                Id = 4, Name = "Spider", RegionId = 4,
                Dangerous = true, Description = "", ImageUrl = ""
            },
            new Creature
            {
                Id = 5, Name = "Enderman", RegionId = 5,
                Dangerous = true, Description = "", ImageUrl = ""
            }
        };

    var existingCreatureIds = await db.Creatures
        .Select(creature => creature.Id)
        .ToListAsync();
    db.Creatures.AddRange(
        creatures.Where(creature => !existingCreatureIds.Contains(creature.Id)));

    await db.SaveChangesAsync();

    string DateFromNow(int days) =>
        DateOnly.FromDateTime(DateTime.Today.AddDays(days))
            .ToString("yyyy-MM-dd", CultureInfo.InvariantCulture);

    var quests = new[]
{
    new Quest
    {
        Id = 1,
        LeaderId = 7,
        Village = "Oak",
        AreaDescription = "Zoek de zombie bij het moeras.",
        CreatureId = 1,
        DepartureDate = DateFromNow(5),
        DurationDays = 2,
        PartySize = 4,
        Cancelled = false
    },
    new Quest
    {
        Id = 2,
        LeaderId = 3,
        Village = "Spruce",
        AreaDescription = "Zoek de kist in de grot.",
        CreatureId = null,
        DepartureDate = DateFromNow(10),
        DurationDays = 3,
        PartySize = 5,
        Cancelled = false
    }
};

    var existingQuestIds = await db.Quests
        .Select(q => q.Id)
        .ToListAsync();

    db.Quests.AddRange(
        quests.Where(q => !existingQuestIds.Contains(q.Id))
    );

    await db.SaveChangesAsync();

    var requests = new[]
    {
        new QuestRequest
        {
            Id = 1,
            QuestId = 1,
            MemberId = 12,
            Confirmed = true
        },
        new QuestRequest
        {
            Id = 2,
            QuestId = 1,
            MemberId = 9,
            Confirmed = false
        },
        new QuestRequest
        {
            Id = 3,
            QuestId = 2,
            MemberId = 1,
            Confirmed = false
        }
    };

    var existingRequestIds = await db.QuestRequests
        .Select(q => q.Id)
        .ToListAsync();

    db.QuestRequests.AddRange(
        requests.Where(q => !existingRequestIds.Contains(q.Id))
    );

    await db.SaveChangesAsync();

    var additionalQuests = new[]
    {
        new Quest
        {
            LeaderId = pieter.Id,
            Village = "Birch",
            AreaDescription = "Creeper bij het berkenbos opsporen.",
            CreatureId = 2,
            DepartureDate = DateFromNow(12),
            DurationDays = 2,
            PartySize = 4,
            Cancelled = false
        },
        new Quest
        {
            LeaderId = 3,
            Village = "Taiga",
            AreaDescription = "IJzererts verzamelen in de taiga.",
            CreatureId = null,
            DepartureDate = DateFromNow(17),
            DurationDays = 3,
            PartySize = 4,
            Cancelled = false
        },
        new Quest
        {
            LeaderId = hans.Id,
            Village = "Savanne",
            AreaDescription = "Skeletons bij de savanne verslaan.",
            CreatureId = 3,
            DepartureDate = DateFromNow(21),
            DurationDays = 4,
            PartySize = 4,
            Cancelled = false
        },
        new Quest
        {
            LeaderId = pieter.Id,
            Village = "End",
            AreaDescription = "Enderman in de End opsporen.",
            CreatureId = 5,
            DepartureDate = DateFromNow(28),
            DurationDays = 2,
            PartySize = 3,
            Cancelled = false
        }
    };

    var persistedAdditionalQuests = new List<Quest>();
    foreach (var quest in additionalQuests)
    {
        var existingQuest = await db.Quests.FirstOrDefaultAsync(existing =>
            existing.Village == quest.Village &&
            existing.AreaDescription == quest.AreaDescription);
        if (existingQuest == null)
        {
            db.Quests.Add(quest);
            await db.SaveChangesAsync();
            existingQuest = quest;
        }
        persistedAdditionalQuests.Add(existingQuest);
    }

    var additionalRequests = new[]
    {
        (Quest: persistedAdditionalQuests[0], Member: hans, Confirmed: true),
        (Quest: persistedAdditionalQuests[0], Member: sanne, Confirmed: false),
        (Quest: persistedAdditionalQuests[1], Member: memberOne, Confirmed: true),
        (Quest: persistedAdditionalQuests[1], Member: sanne, Confirmed: false),
        (Quest: persistedAdditionalQuests[2], Member: pieter, Confirmed: true),
        (Quest: persistedAdditionalQuests[2], Member: bas, Confirmed: false),
        (Quest: persistedAdditionalQuests[3], Member: hans, Confirmed: true),
        (Quest: persistedAdditionalQuests[3], Member: sanne, Confirmed: false)
    };

    foreach (var request in additionalRequests)
    {
        if (!await db.QuestRequests.AnyAsync(existing =>
            existing.QuestId == request.Quest.Id &&
            existing.MemberId == request.Member.Id))
        {
            db.QuestRequests.Add(new QuestRequest
            {
                QuestId = request.Quest.Id,
                MemberId = request.Member.Id,
                Confirmed = request.Confirmed
            });
        }
    }
    await db.SaveChangesAsync();

    var gearItems = new[]
    {
        new GearItem { 
            Id = 1, Name = "Hennep touw", 
            Kind = GearKinds.Rope,
            Condition = GearConditions.Good,
            Description = "Een stevig touw van hennep.",
            Dangerous = false,
            Retired = false,
            ImageUrl = ""
        },
        new GearItem { 
            Id = 2, Name = "IJzeren zwaard", 
            Kind = GearKinds.Sword,
            Condition = GearConditions.Good,
            Description = "Een scherp zwaard van ijzer.",
            Dangerous = true,
            Retired = false,
            ImageUrl = ""
        },
        new GearItem { 
            Id = 3, Name = "Houten schild", 
            Kind = GearKinds.Shield,
            Condition = GearConditions.Worn,
            Description = "Een stevig schild van hout.",
            Dangerous = true,
            Retired = false,
            ImageUrl = ""
        },
        new GearItem { 
            Id = 4, Name = "IJzeren helm", 
            Kind = GearKinds.Helmet,
            Condition = GearConditions.New,
            Description = "Een beschermende helm van ijzer.",
            Dangerous = true,
            Retired = false,
            ImageUrl = ""
        },
        new GearItem { 
            Id = 5, Name = "IJzeren harnas", 
            Kind = GearKinds.Armor,
            Condition = GearConditions.Good,
            Description = "Een beschermend harnas van ijzer.",
            Dangerous = false,
            Retired = true,
            ImageUrl = ""
        }
    };
    var existingGearIds = await db.GearItems
        .Select(gear => gear.Id)
        .ToListAsync();
    db.GearItems.AddRange(
        gearItems.Where(gear => !existingGearIds.Contains(gear.Id))
    );
    await db.SaveChangesAsync();

    if (!await db.Members.AnyAsync(m => m.Email == "telaat@hollowmere.test"))
        {
            db.Members.Add(new Member
            {
                Name = "Vergeetachtige",
                Email = "telaat@hollowmere.test",
                PasswordHash = BCrypt.Net.BCrypt.HashPassword("telaat"),
                Trained = true
            });
            await db.SaveChangesAsync();
        }

        var lateMember = await db.Members.FirstAsync(m => m.Email == "telaat@hollowmere.test");

        if (!await db.Loans.AnyAsync(l => l.MemberId == lateMember.Id))
        {
            db.Loans.Add(new Loan
            {
                GearId = 2,
                MemberId = lateMember.Id,
                StartDate = DateTime.UtcNow.AddDays(-30),
                DueDate = DateTime.UtcNow.AddDays(-16),
            });
            await db.SaveChangesAsync();
        }
  }


}