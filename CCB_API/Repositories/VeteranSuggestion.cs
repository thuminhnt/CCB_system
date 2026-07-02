using CCB_API.Models;

namespace CCB_API.Repositories;

/// <summary>
/// Kết quả gợi ý kết nối ở tầng repository: veteran ứng viên kèm điểm khớp
/// và danh sách trường trùng khớp (unit/region/period/hometown).
/// </summary>
public class VeteranSuggestion
{
    public Veteran Veteran { get; set; } = null!;
    public int Score { get; set; }
    public List<string> MatchedFields { get; set; } = [];
}
