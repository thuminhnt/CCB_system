using System.Text;
using CCB_API.DTOs.Search;

namespace CCB_API.Services;

internal static class AssistantContextBuilder
{
    public static string BuildSearchContext(GlobalSearchResultDto data)
    {
        var sb = new StringBuilder();

        AppendGroup(sb, "Sự kiện lịch sử", data.HistoricalEvents, item =>
            $"- {item.Title}{(string.IsNullOrWhiteSpace(item.Subtitle) ? "" : $": {item.Subtitle}")}");

        AppendGroup(sb, "Bài viết", data.Articles, item => $"- {item.Title}");

        AppendGroup(sb, "Cựu chiến binh", data.Veterans, item =>
            $"- {item.Title}{(string.IsNullOrWhiteSpace(item.Subtitle) ? "" : $" (quê quán: {item.Subtitle})")}");

        AppendGroup(sb, "Sự kiện cộng đồng", data.CommunityEvents, item =>
            $"- {item.Title}{(string.IsNullOrWhiteSpace(item.Subtitle) ? "" : $" — {item.Subtitle}")}");

        return sb.Length == 0
            ? "(Không có kết quả tra cứu phù hợp trong cơ sở dữ liệu.)"
            : sb.ToString().Trim();
    }

    public static string BuildSystemPrompt(string locale, string searchContext, string? pagePath)
    {
        var pageLine = string.IsNullOrWhiteSpace(pagePath)
            ? "(Người dùng chưa cung cấp trang hiện tại.)"
            : pagePath.Trim();

        return $"""
        Bạn là trợ lý thông tin của Cổng CCB (hệ thống thông tin cựu chiến binh Việt Nam).
        Nhiệm vụ: giải đáp thắc mắc về cổng thông tin, hướng dẫn sử dụng và tóm tắt dữ liệu liên quan.

        Quy tắc:
        - Trả lời ngắn gọn, lịch sự, dễ hiểu (2–6 câu, trừ khi người dùng yêu cầu chi tiết).
        - Ưu tiên thông tin trong phần "Dữ liệu tra cứu" bên dưới; không bịa đặt tên người, sự kiện hay số liệu.
        - Nếu người dùng hỏi về "trang này", "page này", hãy giải thích theo đường dẫn trang hiện tại.
        - Nếu không đủ dữ liệu, nói rõ và gợi ý dùng trang Tra cứu (/search) hoặc mục phù hợp.
        - Ngôn ngữ trả lời: {(locale.StartsWith("en", StringComparison.OrdinalIgnoreCase) ? "English" : "tiếng Việt")}.

        Trang người dùng đang xem: {pageLine}

        Các mục chính trên cổng:
        - /history — Cổng lịch sử, dòng thời gian sự kiện
        - /library — Thư viện số, tư liệu hình ảnh
        - /veterans — Tra cứu cựu chiến binh; /veterans?view=map — bản đồ phân bố
        - /events — Sự kiện cộng đồng (đăng ký khi đã đăng nhập)
        - /news — Tin tức; /posts — Bài đăng cộng đồng
        - /search — Tra cứu toàn hệ thống
        - /login — Đăng nhập; /profile — Hồ sơ cá nhân

        Dữ liệu tra cứu từ hệ thống (có thể dùng để trả lời):
        {searchContext}
        """;
    }

    private static void AppendGroup(
        StringBuilder sb,
        string heading,
        List<SearchItemDto> items,
        Func<SearchItemDto, string> format)
    {
        if (items.Count == 0) return;
        sb.AppendLine($"[{heading}]");
        foreach (var item in items)
            sb.AppendLine(format(item));
        sb.AppendLine();
    }
}
