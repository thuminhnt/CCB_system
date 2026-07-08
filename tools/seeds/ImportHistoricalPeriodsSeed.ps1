param(
    [Parameter(Mandatory = $true)]
    [string]$WorkbookPath,
    [string]$SeedPath = (Join-Path $PSScriptRoot "..\..\CCB_API\Data\Seed\demo_data.json"),
    [switch]$ApplyToDatabase
)

$ErrorActionPreference = "Stop"
Add-Type -AssemblyName System.IO.Compression

function Get-CellValue {
    param($Cell, $Namespace)
    if ($Cell.t -eq "inlineStr") {
        $texts = $Cell.SelectNodes(".//x:t", $Namespace)
        if ($texts.Count -gt 0) {
            return (($texts | ForEach-Object { $_.InnerText }) -join "").Trim()
        }
        return ""
    }
    if ($Cell.t -eq "n") { return $Cell.v.Trim() }
    return $Cell.InnerText.Trim()
}

function Get-WorksheetRows {
    param([string]$SheetPath)

    $stream = [IO.File]::Open(
        $WorkbookPath,
        [IO.FileMode]::Open,
        [IO.FileAccess]::Read,
        [IO.FileShare]::ReadWrite)
    try {
        $archive = [IO.Compression.ZipArchive]::new(
            $stream,
            [IO.Compression.ZipArchiveMode]::Read)
        try {
            $entry = $archive.GetEntry($SheetPath)
            if ($null -eq $entry) { throw "Worksheet not found: $SheetPath" }

            $reader = [IO.StreamReader]::new($entry.Open())
            try { [xml]$xml = $reader.ReadToEnd() } finally { $reader.Dispose() }

            $namespace = [Xml.XmlNamespaceManager]::new($xml.NameTable)
            $namespace.AddNamespace("x", $xml.DocumentElement.NamespaceURI)
            $rows = @()
            foreach ($row in $xml.SelectNodes("//x:sheetData/x:row", $namespace) | Select-Object -Skip 1) {
                $cells = @{}
                foreach ($cell in $row.SelectNodes("x:c", $namespace)) {
                    $column = ($cell.r -replace "\d", "")
                    $cells[$column] = Get-CellValue $cell $namespace
                }
                if ([string]::IsNullOrWhiteSpace($cells["A"])) { continue }
                $rows += [PSCustomObject]@{
                    Name = $cells["A"]
                    YearStart = [int]$cells["B"]
                    YearEnd = [int]$cells["C"]
                    Description = if ([string]::IsNullOrWhiteSpace($cells["D"])) { $null } else { $cells["D"] }
                }
            }
            return $rows
        } finally {
            $archive.Dispose()
        }
    } finally {
        $stream.Dispose()
    }
}

function New-PeriodGuid {
    param([int]$Index)
    return "77777777-0000-0000-0000-$($Index.ToString('D12'))"
}

function Resolve-PeriodId {
    param(
        [int]$Year,
        [Nullable[int]]$EndYear,
        [array]$Periods
    )
    $period = $Periods | Where-Object {
        $Year -ge $_.YearStart -and
        $Year -le $_.YearEnd -and
        ($null -eq $EndYear -or $EndYear -le $_.YearEnd)
    } | Select-Object -First 1
    if ($null -eq $period) { return $null }
    return $period.Id
}

$periodRows = Get-WorksheetRows "xl/worksheets/sheet1.xml"
if ($periodRows.Count -lt 1) {
    throw "No historical periods found in workbook."
}

$data = Get-Content -LiteralPath $SeedPath -Raw -Encoding UTF8 | ConvertFrom-Json

$periods = @()
for ($index = 0; $index -lt $periodRows.Count; $index++) {
    $row = $periodRows[$index]
    if ($row.YearStart -gt $row.YearEnd) {
        throw "Invalid year range for '$($row.Name)': $($row.YearStart) > $($row.YearEnd)."
    }
    $periods += [ordered]@{
        Id = New-PeriodGuid ($index + 1)
        Name = $row.Name
        YearStart = $row.YearStart
        YearEnd = $row.YearEnd
        Description = $row.Description
    }
}

foreach ($collectionProperty in $data.PSObject.Properties) {
    if ($collectionProperty.Value -isnot [Array]) { continue }
    foreach ($item in $collectionProperty.Value) {
        if ($null -eq $item.PSObject.Properties["PeriodId"]) { continue }
        $yearProperty = if ($null -ne $item.PSObject.Properties["StartYear"]) {
            $item.StartYear
        } elseif ($null -ne $item.PSObject.Properties["YearStart"]) {
            $item.YearStart
        } else {
            $null
        }
        if ($null -eq $yearProperty) { continue }
        $endYearProperty = if ($null -ne $item.PSObject.Properties["EndYear"]) {
            $item.EndYear
        } elseif ($null -ne $item.PSObject.Properties["YearEnd"]) {
            $item.YearEnd
        } else {
            $null
        }
        $item.PeriodId = Resolve-PeriodId ([int]$yearProperty) $endYearProperty $periods
    }
}

$data.historicalPeriods = $periods
$data | ConvertTo-Json -Depth 100 | Set-Content -LiteralPath $SeedPath -Encoding UTF8

Write-Host "Imported $($periods.Count) historical periods into $SeedPath"

if ($ApplyToDatabase) {
    $applyTool = Join-Path $PSScriptRoot "ApplyHistoricalPeriodsSeed"
    dotnet run --project $applyTool --no-build 2>$null
    if ($LASTEXITCODE -ne 0) {
        dotnet run --project $applyTool
    }
}
