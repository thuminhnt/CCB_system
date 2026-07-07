namespace CCB_API.DTOs.CommunityAppeals;

public class UpdateCommunityAppealRequest
{
    public string? Title { get; set; }
    public string? Content { get; set; }
    public string? Excerpt { get; set; }
    public string? ImageUrl { get; set; }
    public string? AppealType { get; set; }
    public string? OrganizationName { get; set; }
    public string? BankName { get; set; }
    public string? BankAccount { get; set; }
    public string? BankImageUrl { get; set; }
    public string? TransferNote { get; set; }
    public string? ContactPhone { get; set; }
    public string? ContactEmail { get; set; }
    public DateTime? Deadline { get; set; }
    public string? Status { get; set; }
}
