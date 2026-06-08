using CCB_API.DTOs.Users;

namespace CCB_API.Services;

public sealed class VeteranImportRowInput
{
    public int RowNumber { get; init; }
    public string FullName { get; init; } = string.Empty;
    public string NationalIdRaw { get; init; } = string.Empty;
    public string? Phone { get; init; }
    public string? UnitName { get; init; }
    public string? RegionName { get; init; }
}

public class VeteranExcelService
{
    private static readonly string[] TemplateHeaders =
    [
        "Họ tên",
        "CCCD",
        "Số điện thoại",
        "Đơn vị công tác",
        "Địa phương"
    ];

    public byte[] BuildTemplate()
    {
        using var workbook = new ClosedXML.Excel.XLWorkbook();
        var sheet = workbook.Worksheets.Add("Mau");
        for (var i = 0; i < TemplateHeaders.Length; i++)
            sheet.Cell(1, i + 1).Value = TemplateHeaders[i];

        sheet.Row(1).Style.Font.Bold = true;
        sheet.Columns().AdjustToContents();

        using var stream = new MemoryStream();
        workbook.SaveAs(stream);
        return stream.ToArray();
    }

    public List<VeteranImportRowInput> ParseRows(Stream stream, out string? headerError)
    {
        headerError = null;
        using var workbook = new ClosedXML.Excel.XLWorkbook(stream);
        var sheet = workbook.Worksheets.First();
        var headerRow = sheet.FirstRowUsed();
        if (headerRow == null)
        {
            headerError = "EMPTY";
            return [];
        }

        var columnMap = MapHeaders(headerRow);
        if (columnMap.FullNameCol <= 0 || columnMap.NationalIdCol <= 0)
        {
            headerError = "INVALID";
            return [];
        }

        var rows = new List<VeteranImportRowInput>();
        var lastRow = sheet.LastRowUsed()?.RowNumber() ?? 1;
        for (var rowNum = headerRow.RowNumber() + 1; rowNum <= lastRow; rowNum++)
        {
            var row = sheet.Row(rowNum);
            var fullName = row.Cell(columnMap.FullNameCol).GetString().Trim();
            var nationalId = row.Cell(columnMap.NationalIdCol).GetString().Trim();
            var phone = columnMap.PhoneCol > 0 ? NullIfEmpty(row.Cell(columnMap.PhoneCol).GetString()) : null;
            var unit = columnMap.UnitCol > 0 ? NullIfEmpty(row.Cell(columnMap.UnitCol).GetString()) : null;
            var region = columnMap.RegionCol > 0 ? NullIfEmpty(row.Cell(columnMap.RegionCol).GetString()) : null;

            if (string.IsNullOrWhiteSpace(fullName) &&
                string.IsNullOrWhiteSpace(nationalId) &&
                string.IsNullOrWhiteSpace(phone) &&
                string.IsNullOrWhiteSpace(unit) &&
                string.IsNullOrWhiteSpace(region))
                continue;

            rows.Add(new VeteranImportRowInput
            {
                RowNumber = rowNum,
                FullName = fullName,
                NationalIdRaw = nationalId,
                Phone = phone,
                UnitName = unit,
                RegionName = region
            });
        }

        return rows;
    }

    public byte[] BuildResultWorkbook(IReadOnlyList<VeteranImportRowResultDto> rows)
    {
        using var workbook = new ClosedXML.Excel.XLWorkbook();
        var sheet = workbook.Worksheets.Add("KetQua");
        var headers = new[] { "Họ tên", "CCCD", "Tài khoản", "Mật khẩu", "Trạng thái", "Lý do" };
        for (var i = 0; i < headers.Length; i++)
            sheet.Cell(1, i + 1).Value = headers[i];

        sheet.Row(1).Style.Font.Bold = true;

        for (var i = 0; i < rows.Count; i++)
        {
            var row = rows[i];
            var excelRow = i + 2;
            sheet.Cell(excelRow, 1).Value = row.FullName;
            sheet.Cell(excelRow, 2).Value = row.NationalId ?? string.Empty;
            sheet.Cell(excelRow, 3).Value = row.Username ?? string.Empty;
            sheet.Cell(excelRow, 4).Value = row.GeneratedPassword ?? string.Empty;
            sheet.Cell(excelRow, 5).Value = row.Status;
            sheet.Cell(excelRow, 6).Value = row.MessageKey ?? row.ErrorCode ?? string.Empty;
        }

        sheet.Columns().AdjustToContents();
        using var stream = new MemoryStream();
        workbook.SaveAs(stream);
        return stream.ToArray();
    }

    private static string? NullIfEmpty(string value) =>
        string.IsNullOrWhiteSpace(value) ? null : value.Trim();

    private static ImportColumnMap MapHeaders(ClosedXML.Excel.IXLRow headerRow)
    {
        var map = new ImportColumnMap();
        foreach (var cell in headerRow.CellsUsed())
        {
            var header = NormalizeHeader(cell.GetString());
            if (header.Contains("hoten") || header.Contains("hovaten"))
                map.FullNameCol = cell.Address.ColumnNumber;
            else if (header.Contains("cccd") || header.Contains("cmnd"))
                map.NationalIdCol = cell.Address.ColumnNumber;
            else if (header.Contains("dienthoai") || header.Contains("phone") || header.Contains("sdt"))
                map.PhoneCol = cell.Address.ColumnNumber;
            else if (header.Contains("donvi") || header.Contains("congtac"))
                map.UnitCol = cell.Address.ColumnNumber;
            else if (header.Contains("diaphuong") || header.Contains("dia ban"))
                map.RegionCol = cell.Address.ColumnNumber;
        }

        return map;
    }

    private static string NormalizeHeader(string value)
    {
        if (string.IsNullOrWhiteSpace(value))
            return string.Empty;

        var normalized = value.Trim().ToLowerInvariant();
        normalized = normalized
            .Replace(" ", string.Empty)
            .Replace("_", string.Empty)
            .Replace("-", string.Empty);

        return RemoveDiacritics(normalized);
    }

    private static string RemoveDiacritics(string text)
    {
        var normalized = text.Normalize(System.Text.NormalizationForm.FormD);
        var chars = normalized.Where(c =>
            System.Globalization.CharUnicodeInfo.GetUnicodeCategory(c) !=
            System.Globalization.UnicodeCategory.NonSpacingMark);
        return new string(chars.ToArray()).Normalize(System.Text.NormalizationForm.FormC);
    }

    private sealed class ImportColumnMap
    {
        public int FullNameCol { get; set; }
        public int NationalIdCol { get; set; }
        public int PhoneCol { get; set; }
        public int UnitCol { get; set; }
        public int RegionCol { get; set; }
    }
}
