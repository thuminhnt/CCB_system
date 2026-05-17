namespace CCB_API.DTOs.Dashboard;

public class Dt2DashboardDto
{
    public int TotalHistoricalEvents { get; set; }
    public int PublishedHistoricalEvents { get; set; }
    public int DraftHistoricalEvents { get; set; }
    public int TotalArticles { get; set; }
    public int PublishedArticles { get; set; }
    public int DraftArticles { get; set; }
    public int TotalTags { get; set; }
    public int TotalMediaFiles { get; set; }
    public int TotalHistoricalFigures { get; set; }
    public long TotalViewsHistoricalEvents { get; set; }
    public long TotalViewsArticles { get; set; }
}
