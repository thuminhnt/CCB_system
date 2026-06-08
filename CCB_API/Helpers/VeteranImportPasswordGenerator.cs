using System.Security.Cryptography;
using System.Text;

namespace CCB_API.Helpers;

public static class VeteranImportPasswordGenerator
{
    private const string Chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";

    public static string Generate()
    {
        var suffix = new char[6];
        for (var i = 0; i < suffix.Length; i++)
            suffix[i] = Chars[RandomNumberGenerator.GetInt32(Chars.Length)];

        return $"CCB@{new string(suffix)}";
    }
}
