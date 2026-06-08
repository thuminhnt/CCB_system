namespace CCB_API.Models;

public class VeteranImportBatch
{
    public Guid Id { get; set; }
    public Guid ImportedBy { get; set; }
    public string FileName { get; set; } = string.Empty;
    public int TotalRows { get; set; }
    public int SuccessCount { get; set; }
    public int FailedCount { get; set; }
    public int SkippedCount { get; set; }
    public DateTime CreatedAt { get; set; }

    public User ImportedByUser { get; set; } = null!;
}
