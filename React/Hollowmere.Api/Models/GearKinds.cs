namespace Hollowmere.Api.Models;

public static class GearKinds
{
    public const string Rope = "rope";
    public const string Lantern = "lantern";
    public const string Sword = "sword";
    public const string Shield = "shield";
    public const string Crossbow = "crossbow";
    public const string Lockpick = "lockpick";
    public const string BearTrap = "beartrap";
    public const string Helmet = "helmet"; 
    public const string Armor = "armor";
    public static readonly string[] All =
    {
        Rope, Lantern, Sword, Shield, Crossbow, Lockpick, BearTrap, Helmet, Armor
    };
    public static bool IsValid(string kind) => All.Contains(kind);
}