param(
    [Parameter(Mandatory = $true)]
    [string]$WorkbookPath,
    [string]$SeedPath = (Join-Path $PSScriptRoot "..\..\CCB_API\Data\Seed\demo_data.json"),
    [switch]$ApplyToDatabase
)

$ErrorActionPreference = "Stop"
Add-Type -AssemblyName System.IO.Compression

function Get-InlineStringColumn {
    param([string]$SheetPath, [string]$Column)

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
            return @(
                $xml.SelectNodes("//x:c[starts-with(@r, '$Column')]/x:is/x:t", $namespace) |
                    Select-Object -Skip 1 |
                    ForEach-Object { $_.InnerText.Trim() }
            )
        } finally {
            $archive.Dispose()
        }
    } finally {
        $stream.Dispose()
    }
}

function New-CatalogGuid {
    param([string]$Prefix, [int]$Index)
    return "$Prefix-0000-0000-0000-$($Index.ToString('D12'))"
}

function Remove-Diacritics {
    param([string]$Text)
    $normalized = $Text.Replace([char]0x0111, 'd').Replace([char]0x0110, 'D')
    $normalized = $normalized.Normalize([Text.NormalizationForm]::FormD)
    $builder = New-Object System.Text.StringBuilder
    foreach ($char in $normalized.ToCharArray()) {
        if ([Globalization.CharUnicodeInfo]::GetUnicodeCategory($char) -ne 'NonSpacingMark') {
            [void]$builder.Append($char)
        }
    }
    return $builder.ToString().Normalize([Text.NormalizationForm]::FormC)
}

function New-MilitaryUnitCode {
    param([string]$Name)
    $cleanName = ($Name -replace '\([^)]*\)', '').Trim()
    $code = [System.Text.StringBuilder]::new()
    foreach ($word in ($cleanName -split '\s+')) {
        if ([string]::IsNullOrWhiteSpace($word)) { continue }
        if ($word -match '^\d+$') {
            [void]$code.Append($word)
            continue
        }
        if ($word -notmatch '^[\p{L}\p{N}]') { continue }
        if ($word -match '\d') {
            [void]$code.Append(($word -replace '[^\d]', ''))
            continue
        }
        $letter = Remove-Diacritics $word.Substring(0, 1)
        [void]$code.Append($letter.ToUpperInvariant())
    }
    return $code.ToString()
}

$provinceNames = Get-InlineStringColumn "xl/worksheets/sheet1.xml" "B"
$unitNames = Get-InlineStringColumn "xl/worksheets/sheet2.xml" "B"
if ($provinceNames.Count -ne 63) { throw "Expected 63 provinces/cities, found $($provinceNames.Count)." }
if ($unitNames.Count -ne 42) { throw "Expected 42 military units, found $($unitNames.Count)." }

$data = Get-Content -LiteralPath $SeedPath -Raw -Encoding UTF8 | ConvertFrom-Json
$oldRegionsById = @{}
foreach ($region in $data.regions) { $oldRegionsById[$region.Id] = $region }

$provinceIds = @{}
$regions = @()
for ($index = 0; $index -lt $provinceNames.Count; $index++) {
    $name = $provinceNames[$index]
    $id = New-CatalogGuid "66000000" ($index + 1)
    $provinceIds[$name] = $id

    $coordinate = $null
    foreach ($oldRegion in $data.regions) {
        $oldName = if ($oldRegion.Name -like "*Minh") {
            $provinceNames[1]
        } else {
            $oldRegion.Name
        }
        if ($oldName -eq $name -and -not [string]::IsNullOrWhiteSpace($oldRegion.Coordinates)) {
            $coordinate = $oldRegion.Coordinates
            break
        }
    }

    $regions += [ordered]@{
        Id = $id
        Name = $name
        Type = "province"
        Coordinates = $coordinate
        ParentId = $null
    }
}

function Resolve-ProvinceId {
    param([string]$OldId)
    $visited = @{}
    while (-not [string]::IsNullOrWhiteSpace($OldId) -and $oldRegionsById.ContainsKey($OldId)) {
        if ($visited.ContainsKey($OldId)) { return $null }
        $visited[$OldId] = $true
        $region = $oldRegionsById[$OldId]
        $name = if ($region.Name -like "*Minh") {
            $provinceNames[1]
        } else {
            $region.Name
        }
        if ($provinceIds.ContainsKey($name)) { return $provinceIds[$name] }
        $OldId = $region.ParentId
    }
    return $null
}

$oldUnitsById = @{}
foreach ($unit in $data.militaryUnits) { $oldUnitsById[$unit.Id] = $unit }
$unitIds = @{}
$usedCodes = @{}
$units = @()
for ($index = 0; $index -lt $unitNames.Count; $index++) {
    $name = $unitNames[$index]
    $id = New-CatalogGuid "55000000" ($index + 1)
    $unitIds[$name] = $id
    $code = New-MilitaryUnitCode $name
    if ($usedCodes.ContainsKey($code)) {
        $suffix = 2
        while ($usedCodes.ContainsKey("$code$suffix")) { $suffix++ }
        $code = "$code$suffix"
    }
    $usedCodes[$code] = $true
    $units += [ordered]@{
        Id = $id
        Name = $name
        Code = $code
        Description = $null
        ParentId = $null
        CreatedAt = "2026-06-10T00:00:00Z"
    }
}

function Resolve-UnitId {
    param([string]$OldId)
    if ([string]::IsNullOrWhiteSpace($OldId) -or -not $oldUnitsById.ContainsKey($OldId)) {
        return $null
    }
    $name = $oldUnitsById[$OldId].Name
    if ($unitIds.ContainsKey($name)) { return $unitIds[$name] }
    return $null
}

$periodIds = @(
    "77777777-0000-0000-0000-000000000001",
    "77777777-0000-0000-0000-000000000002",
    "77777777-0000-0000-0000-000000000003",
    "77777777-0000-0000-0000-000000000004"
)
$periods = @($data.historicalPeriods | Where-Object { $_.Id -in $periodIds })
($periods | Where-Object Id -eq $periodIds[2]).YearStart = 1955

function Resolve-PeriodId {
    param([int]$Year, [Nullable[int]]$EndYear)
    $period = $periods | Where-Object {
        $Year -ge $_.YearStart -and
        $Year -le $_.YearEnd -and
        ($null -eq $EndYear -or $EndYear -le $_.YearEnd)
    } | Select-Object -First 1
    return $period.Id
}

foreach ($collectionProperty in $data.PSObject.Properties) {
    if ($collectionProperty.Value -isnot [Array]) { continue }
    foreach ($item in $collectionProperty.Value) {
        if ($null -ne $item.PSObject.Properties["RegionId"]) {
            $item.RegionId = Resolve-ProvinceId $item.RegionId
        }
        if ($null -ne $item.PSObject.Properties["UnitId"]) {
            $item.UnitId = Resolve-UnitId $item.UnitId
        }
        if ($null -ne $item.PSObject.Properties["PeriodId"]) {
            $yearProperty = if ($null -ne $item.PSObject.Properties["StartYear"]) {
                $item.StartYear
            } elseif ($null -ne $item.PSObject.Properties["YearStart"]) {
                $item.YearStart
            } else {
                $null
            }
            if ($null -ne $yearProperty) {
                $endYearProperty = if ($null -ne $item.PSObject.Properties["EndYear"]) {
                    $item.EndYear
                } elseif ($null -ne $item.PSObject.Properties["YearEnd"]) {
                    $item.YearEnd
                } else {
                    $null
                }
                $item.PeriodId = Resolve-PeriodId ([int]$yearProperty) $endYearProperty
            }
        }
    }
}

$data.historicalPeriods = $periods
$data.regions = $regions
$data.militaryUnits = $units
$data | ConvertTo-Json -Depth 100 | Set-Content -LiteralPath $SeedPath -Encoding UTF8

Write-Host "Imported $($regions.Count) provinces/cities and $($units.Count) military units into $SeedPath"

if ($ApplyToDatabase) {
    $applyTool = Join-Path $PSScriptRoot "ApplyCatalogSeed"
    dotnet run --project $applyTool --no-build 2>$null
    if ($LASTEXITCODE -ne 0) {
        dotnet run --project $applyTool
    }
}
