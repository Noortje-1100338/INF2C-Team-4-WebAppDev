namespace Hollowmere.Api.Models;

public static class GearConditions
{
    public const string New = "new";
    public const string Good = "good";
    public const string Worn = "worn";
    public const string Damaged = "damaged";

    public static readonly string[] All = { New, Good, Worn, Damaged };
    public static bool IsValid(string condition) => All.Contains(condition);
    public static bool IsAtLeastAsWorn(string condition, string current) => Array.IndexOf(All, condition) >= Array.IndexOf(All, current);
}