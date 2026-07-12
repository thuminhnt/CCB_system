# ============================================================
# CCB SYSTEM - COMPREHENSIVE API TEST SCRIPT
# Location: tests/api/ (repo root)
# Date: 2026-05-22
# Base URL: http://localhost:5112  (khớp launchSettings + CCB_WEB/.env VITE_API_URL)
# Uses seed accounts: admin@ccb.vn / veteran@ccb.vn / user@ccb.vn
# Default password: 123456
# ============================================================

$ScriptDir = $PSScriptRoot
$baseUrl = "http://localhost:5112"
$results = @()
$testCount = 0
$passCount = 0
$failCount = 0

# Global variables for test data IDs
$script:adminToken = $null
$script:veteranToken = $null
$script:userToken = $null
$script:adminUserId = $null
$script:veteranUserId = $null
$script:normalUserId = $null
$script:newUserId = $null
$script:testVeteranId = $null
$script:testVeteranId2 = $null
$script:testRegionId = $null
$script:testMilitaryUnitId = $null
$script:testHistoricalPeriodId = $null
$script:testServiceHistoryId = $null
$script:testCommunityEventId = $null
$script:testHistoricalEventId = $null
$script:testArticleId = $null
$script:testArticleSlug = $null
$script:testTagId = $null
$script:testTagId2 = $null
$script:testHistoricalFigureId = $null
$script:testConnectionId = $null
$script:testRegistrationId = $null
$script:testHistoricalEventSlug = $null

function Test-Api {
    param(
        [string]$Module,
        [string]$TestName,
        [string]$Method,
        [string]$Url,
        [object]$Body = $null,
        [string]$Token = $null,
        [int[]]$ExpectedStatus = @(200),
        [string]$ContentType = "application/json",
        [switch]$IsFormData
    )
    
    $script:testCount++
    $startTime = Get-Date
    
    try {
        $headers = @{}
        if ($Token) {
            $headers["Authorization"] = "Bearer $Token"
        }
        
        $params = @{
            Uri = $Url
            Method = $Method
            Headers = $headers
            UseBasicParsing = $true
            TimeoutSec = 30
        }
        
        if ($Body -and -not $IsFormData) {
            $jsonBody = $Body | ConvertTo-Json -Depth 10
            $params["Body"] = $jsonBody
            $params["ContentType"] = $ContentType
        }
        
        $response = Invoke-WebRequest @params
        $elapsed = ((Get-Date) - $startTime).TotalMilliseconds
        $statusCode = $response.StatusCode
        
        $responseBody = $null
        try { $responseBody = $response.Content | ConvertFrom-Json } catch { $responseBody = $response.Content }
        
        $passed = $ExpectedStatus -contains $statusCode
        if ($passed) { $script:passCount++ } else { $script:failCount++ }
        
        $result = [PSCustomObject]@{
            Module = $Module
            TestName = $TestName
            Method = $Method
            Url = $Url.Replace($baseUrl, "")
            StatusCode = $statusCode
            Expected = ($ExpectedStatus -join ",")
            Passed = $passed
            ElapsedMs = [math]::Round($elapsed, 0)
            ResponseBody = $responseBody
            Error = $null
            ResponseSnippet = ""
        }
        
        # Create a snippet of the response
        if ($responseBody) {
            try {
                $snippet = ($responseBody | ConvertTo-Json -Depth 2 -Compress)
                if ($snippet.Length -gt 300) { $snippet = $snippet.Substring(0, 300) + "..." }
                $result.ResponseSnippet = $snippet
            } catch { $result.ResponseSnippet = "$responseBody" }
        }
        
        $script:results += $result
        
        $icon = if ($passed) { "PASS" } else { "FAIL" }
        Write-Host "[$icon] $Module - $TestName | $Method $($Url.Replace($baseUrl,'')) | Status: $statusCode | ${elapsed}ms"
        
        return $result
    }
    catch {
        $elapsed = ((Get-Date) - $startTime).TotalMilliseconds
        $statusCode = 0
        $errorMessage = $_.Exception.Message
        $errorBody = $null
        
        if ($_.Exception.Response) {
            $statusCode = [int]$_.Exception.Response.StatusCode
            try {
                $stream = $_.Exception.Response.GetResponseStream()
                $reader = New-Object System.IO.StreamReader($stream)
                $errorBody = $reader.ReadToEnd()
                $reader.Close()
                $stream.Close()
            } catch {}
        }
        
        $passed = $ExpectedStatus -contains $statusCode
        if ($passed) { $script:passCount++ } else { $script:failCount++ }
        
        $result = [PSCustomObject]@{
            Module = $Module
            TestName = $TestName
            Method = $Method
            Url = $Url.Replace($baseUrl, "")
            StatusCode = $statusCode
            Expected = ($ExpectedStatus -join ",")
            Passed = $passed
            ElapsedMs = [math]::Round($elapsed, 0)
            ResponseBody = $null
            Error = $errorMessage
            ResponseSnippet = if ($errorBody) { $errorBody.Substring(0, [Math]::Min(300, $errorBody.Length)) } else { $errorMessage }
        }
        
        $script:results += $result
        
        $icon = if ($passed) { "PASS" } else { "FAIL" }
        Write-Host "[$icon] $Module - $TestName | $Method $($Url.Replace($baseUrl,'')) | Status: $statusCode | ${elapsed}ms"
        
        return $result
    }
}

# ============================================================
# 1. AUTH MODULE
# ============================================================
Write-Host "`n========== 1. AUTH MODULE =========="

# 1.1 Login with seeded admin account
$r = Test-Api -Module "Auth" -TestName "Login admin (seed account)" -Method "POST" `
    -Url "$baseUrl/api/auth/login" `
    -Body @{ account = "admin@ccb.vn"; password = "123456" } `
    -ExpectedStatus @(200)
if ($r.ResponseBody -and $r.ResponseBody.data) {
    $script:adminToken = $r.ResponseBody.data.accessToken
    $script:adminUserId = $r.ResponseBody.data.user.id
    Write-Host "  -> Admin token: $($script:adminToken.Substring(0, 30))..."
    Write-Host "  -> Admin userId: $script:adminUserId"
}

# 1.2 Login with seeded veteran account
$r = Test-Api -Module "Auth" -TestName "Login veteran (seed account)" -Method "POST" `
    -Url "$baseUrl/api/auth/login" `
    -Body @{ account = "veteran@ccb.vn"; password = "123456" } `
    -ExpectedStatus @(200)
if ($r.ResponseBody -and $r.ResponseBody.data) {
    $script:veteranToken = $r.ResponseBody.data.accessToken
    $script:veteranUserId = $r.ResponseBody.data.user.id
    Write-Host "  -> Veteran token obtained"
}

# 1.3 Login with seeded user account
$r = Test-Api -Module "Auth" -TestName "Login user (seed account)" -Method "POST" `
    -Url "$baseUrl/api/auth/login" `
    -Body @{ account = "user@ccb.vn"; password = "123456" } `
    -ExpectedStatus @(200)
if ($r.ResponseBody -and $r.ResponseBody.data) {
    $script:userToken = $r.ResponseBody.data.accessToken
    $script:normalUserId = $r.ResponseBody.data.user.id
    Write-Host "  -> User token obtained"
}

# 1.4 Register new user — TẮT: mỗi lần chạy test sẽ INSERT user test_*@ccb.vn vào DB (không xóa).
# $testEmail = "test_$(Get-Date -Format 'yyyyMMddHHmmss')@ccb.vn"
# $r = Test-Api -Module "Auth" -TestName "Register new user" -Method "POST" `
#     -Url "$baseUrl/api/auth/register" `
#     -Body @{ fullName = "Test User Moi"; email = $testEmail; password = "Test@123456"; confirmPassword = "Test@123456" } `
#     -ExpectedStatus @(200)
# if ($r.ResponseBody -and $r.ResponseBody.data) {
#     $script:newUserId = $r.ResponseBody.data.id
# }

# 1.5 Register duplicate email (should fail)
$r = Test-Api -Module "Auth" -TestName "Register duplicate email (expect 400)" -Method "POST" `
    -Url "$baseUrl/api/auth/register" `
    -Body @{ fullName = "Duplicate"; email = "admin@ccb.vn"; password = "Test@123456"; confirmPassword = "Test@123456" } `
    -ExpectedStatus @(400)

# 1.6 Register with invalid data
$r = Test-Api -Module "Auth" -TestName "Register missing fields (expect 400)" -Method "POST" `
    -Url "$baseUrl/api/auth/register" `
    -Body @{ fullName = ""; email = ""; password = "" } `
    -ExpectedStatus @(400)

# 1.7 Register password mismatch
$r = Test-Api -Module "Auth" -TestName "Register password mismatch (expect 400)" -Method "POST" `
    -Url "$baseUrl/api/auth/register" `
    -Body @{ fullName = "Test"; email = "mismatch@ccb.vn"; password = "Test@123456"; confirmPassword = "Wrong@123456" } `
    -ExpectedStatus @(400)

# 1.8 Login wrong password
$r = Test-Api -Module "Auth" -TestName "Login wrong password (expect 400/401)" -Method "POST" `
    -Url "$baseUrl/api/auth/login" `
    -Body @{ account = "admin@ccb.vn"; password = "WrongPassword" } `
    -ExpectedStatus @(400, 401)

# 1.9 Login non-existent email
$r = Test-Api -Module "Auth" -TestName "Login non-existent email (expect 400/401)" -Method "POST" `
    -Url "$baseUrl/api/auth/login" `
    -Body @{ account = "nonexist@ccb.vn"; password = "123456" } `
    -ExpectedStatus @(400, 401)

# 1.10 Get current user (authenticated admin)
$r = Test-Api -Module "Auth" -TestName "GET /me (admin authenticated)" -Method "GET" `
    -Url "$baseUrl/api/auth/me" `
    -Token $script:adminToken `
    -ExpectedStatus @(200)

# 1.11 Get current user (no token)
$r = Test-Api -Module "Auth" -TestName "GET /me (no token - expect 401)" -Method "GET" `
    -Url "$baseUrl/api/auth/me" `
    -ExpectedStatus @(401)

# 1.12 Update current user
$r = Test-Api -Module "Auth" -TestName "PUT /me (update profile)" -Method "PUT" `
    -Url "$baseUrl/api/auth/me" `
    -Token $script:adminToken `
    -Body @{ fullName = "Admin Test Updated" } `
    -ExpectedStatus @(200)

# 1.13 Forgot password
$r = Test-Api -Module "Auth" -TestName "Forgot password (existing email)" -Method "POST" `
    -Url "$baseUrl/api/auth/forgot-password" `
    -Body @{ email = "admin@ccb.vn" } `
    -ExpectedStatus @(200)

# 1.14 Reset password with invalid token
$r = Test-Api -Module "Auth" -TestName "Reset password (invalid token - expect 400)" -Method "POST" `
    -Url "$baseUrl/api/auth/reset-password" `
    -Body @{ email = "admin@ccb.vn"; token = "invalid-token-xxx"; newPassword = "NewPass@123"; confirmPassword = "NewPass@123" } `
    -ExpectedStatus @(400)

# ============================================================
# 2. USERS MODULE (Admin only)
# ============================================================
Write-Host "`n========== 2. USERS MODULE =========="

# 2.1 Get all users (as admin)
$r = Test-Api -Module "Users" -TestName "Get all users (admin)" -Method "GET" `
    -Url "$baseUrl/api/users" `
    -Token $script:adminToken `
    -ExpectedStatus @(200)

# 2.2 Get all users with pagination
$r = Test-Api -Module "Users" -TestName "Get users with pagination" -Method "GET" `
    -Url "$baseUrl/api/users?page=1&pageSize=5" `
    -Token $script:adminToken `
    -ExpectedStatus @(200)

# 2.3 Get all users with search
$r = Test-Api -Module "Users" -TestName "Get users with search" -Method "GET" `
    -Url "$baseUrl/api/users?search=admin" `
    -Token $script:adminToken `
    -ExpectedStatus @(200)

# 2.4 Get user by ID
$r = Test-Api -Module "Users" -TestName "Get user by ID" -Method "GET" `
    -Url "$baseUrl/api/users/$($script:normalUserId)" `
    -Token $script:adminToken `
    -ExpectedStatus @(200)

# 2.5 Get user by non-existent ID
$r = Test-Api -Module "Users" -TestName "Get user by non-existent ID (expect 404)" -Method "GET" `
    -Url "$baseUrl/api/users/00000000-0000-0000-0000-000000000099" `
    -Token $script:adminToken `
    -ExpectedStatus @(404)

# 2.6 Get users without token
$r = Test-Api -Module "Users" -TestName "Get users (no token - expect 401)" -Method "GET" `
    -Url "$baseUrl/api/users" `
    -ExpectedStatus @(401)

# 2.7 Get users with non-admin token
$r = Test-Api -Module "Users" -TestName "Get users (non-admin - expect 403)" -Method "GET" `
    -Url "$baseUrl/api/users" `
    -Token $script:userToken `
    -ExpectedStatus @(403)

# 2.8 Update user roles
if ($script:newUserId) {
    $r = Test-Api -Module "Users" -TestName "Update user roles" -Method "PUT" `
        -Url "$baseUrl/api/users/$($script:newUserId)/roles" `
        -Token $script:adminToken `
        -Body @{ roles = @("veteran") } `
        -ExpectedStatus @(200)
}

# 2.9 Update user status
if ($script:normalUserId) {
    $r = Test-Api -Module "Users" -TestName "Update user status" -Method "PUT" `
        -Url "$baseUrl/api/users/$($script:normalUserId)/status" `
        -Token $script:adminToken `
        -Body @{ isActive = $true } `
        -ExpectedStatus @(200)
}

# ============================================================
# 3. REGIONS MODULE
# ============================================================
Write-Host "`n========== 3. REGIONS MODULE =========="

# 3.1 Create region
$r = Test-Api -Module "Regions" -TestName "Create region" -Method "POST" `
    -Url "$baseUrl/api/regions" `
    -Token $script:adminToken `
    -Body @{ name = "Ha Noi Test Region"; type = "province"; coordinates = "21.0285,105.8542" } `
    -ExpectedStatus @(200, 201)
if ($r.ResponseBody -and $r.ResponseBody.data) {
    $script:testRegionId = $r.ResponseBody.data.id
    Write-Host "  -> Region ID: $script:testRegionId"
}

# 3.2 Get all regions
$r = Test-Api -Module "Regions" -TestName "Get all regions" -Method "GET" `
    -Url "$baseUrl/api/regions" `
    -ExpectedStatus @(200)

# 3.3 Get region by ID
if ($script:testRegionId) {
    $r = Test-Api -Module "Regions" -TestName "Get region by ID" -Method "GET" `
        -Url "$baseUrl/api/regions/$($script:testRegionId)" `
        -ExpectedStatus @(200)
}

# 3.4 Update region
if ($script:testRegionId) {
    $r = Test-Api -Module "Regions" -TestName "Update region" -Method "PUT" `
        -Url "$baseUrl/api/regions/$($script:testRegionId)" `
        -Token $script:adminToken `
        -Body @{ name = "Ha Noi Updated Region"; type = "province"; coordinates = "21.03,105.85" } `
        -ExpectedStatus @(200)
}

# 3.5 Get non-existent region
$r = Test-Api -Module "Regions" -TestName "Get non-existent region (expect 404)" -Method "GET" `
    -Url "$baseUrl/api/regions/00000000-0000-0000-0000-000000000099" `
    -ExpectedStatus @(404)

# 3.6 Create region without auth
$r = Test-Api -Module "Regions" -TestName "Create region (no auth - expect 401)" -Method "POST" `
    -Url "$baseUrl/api/regions" `
    -Body @{ name = "Unauth Region"; type = "province" } `
    -ExpectedStatus @(401)

# ============================================================
# 4. MILITARY UNITS MODULE
# ============================================================
Write-Host "`n========== 4. MILITARY UNITS MODULE =========="

# 4.1 Create military unit
$r = Test-Api -Module "MilitaryUnits" -TestName "Create military unit" -Method "POST" `
    -Url "$baseUrl/api/military-units" `
    -Token $script:adminToken `
    -Body @{ name = "Su Doan 308 Test"; code = "D308-T"; description = "Su doan chu luc test" } `
    -ExpectedStatus @(200, 201)
if ($r.ResponseBody -and $r.ResponseBody.data) {
    $script:testMilitaryUnitId = $r.ResponseBody.data.id
    Write-Host "  -> MilitaryUnit ID: $script:testMilitaryUnitId"
}

# 4.2 Get all military units
$r = Test-Api -Module "MilitaryUnits" -TestName "Get all military units" -Method "GET" `
    -Url "$baseUrl/api/military-units" `
    -ExpectedStatus @(200)

# 4.3 Get military unit by ID
if ($script:testMilitaryUnitId) {
    $r = Test-Api -Module "MilitaryUnits" -TestName "Get military unit by ID" -Method "GET" `
        -Url "$baseUrl/api/military-units/$($script:testMilitaryUnitId)" `
        -ExpectedStatus @(200)
}

# 4.4 Update military unit
if ($script:testMilitaryUnitId) {
    $r = Test-Api -Module "MilitaryUnits" -TestName "Update military unit" -Method "PUT" `
        -Url "$baseUrl/api/military-units/$($script:testMilitaryUnitId)" `
        -Token $script:adminToken `
        -Body @{ name = "Su Doan 308 Updated"; code = "D308-U"; description = "Updated desc" } `
        -ExpectedStatus @(200)
}

# 4.5 Get non-existent military unit
$r = Test-Api -Module "MilitaryUnits" -TestName "Get non-existent unit (expect 404)" -Method "GET" `
    -Url "$baseUrl/api/military-units/00000000-0000-0000-0000-000000000099" `
    -ExpectedStatus @(404)

# ============================================================
# 5. HISTORICAL PERIODS MODULE
# ============================================================
Write-Host "`n========== 5. HISTORICAL PERIODS MODULE =========="

# 5.1 Create historical period
$r = Test-Api -Module "HistoricalPeriods" -TestName "Create historical period" -Method "POST" `
    -Url "$baseUrl/api/historical-periods" `
    -Token $script:adminToken `
    -Body @{ name = "Khang chien chong Phap Test"; yearStart = 1946; yearEnd = 1954; description = "Thoi ky khang chien chong thuc dan Phap" } `
    -ExpectedStatus @(200, 201)
if ($r.ResponseBody -and $r.ResponseBody.data) {
    $script:testHistoricalPeriodId = $r.ResponseBody.data.id
    Write-Host "  -> HistoricalPeriod ID: $script:testHistoricalPeriodId"
}

# 5.2 Get all historical periods
$r = Test-Api -Module "HistoricalPeriods" -TestName "Get all historical periods" -Method "GET" `
    -Url "$baseUrl/api/historical-periods" `
    -ExpectedStatus @(200)

# 5.3 Get historical period by ID
if ($script:testHistoricalPeriodId) {
    $r = Test-Api -Module "HistoricalPeriods" -TestName "Get historical period by ID" -Method "GET" `
        -Url "$baseUrl/api/historical-periods/$($script:testHistoricalPeriodId)" `
        -ExpectedStatus @(200)
}

# 5.4 Update historical period
if ($script:testHistoricalPeriodId) {
    $r = Test-Api -Module "HistoricalPeriods" -TestName "Update historical period" -Method "PUT" `
        -Url "$baseUrl/api/historical-periods/$($script:testHistoricalPeriodId)" `
        -Token $script:adminToken `
        -Body @{ name = "Khang chien chong Phap Updated"; yearStart = 1945; yearEnd = 1954; description = "Updated" } `
        -ExpectedStatus @(200)
}

# 5.5 Get non-existent period
$r = Test-Api -Module "HistoricalPeriods" -TestName "Get non-existent period (expect 404)" -Method "GET" `
    -Url "$baseUrl/api/historical-periods/00000000-0000-0000-0000-000000000099" `
    -ExpectedStatus @(404)

# ============================================================
# 6. VETERANS MODULE
# ============================================================
Write-Host "`n========== 6. VETERANS MODULE =========="

# 6.1 Create veteran
$r = Test-Api -Module "Veterans" -TestName "Create veteran" -Method "POST" `
    -Url "$baseUrl/api/veterans" `
    -Token $script:adminToken `
    -Body @{ fullName = "Nguyen Van A Test"; birthYear = 1930; hometown = "Ha Noi"; achievements = "Anh hung LLVT"; status = "active" } `
    -ExpectedStatus @(200, 201)
if ($r.ResponseBody -and $r.ResponseBody.data) {
    $script:testVeteranId = $r.ResponseBody.data.id
    Write-Host "  -> Veteran ID: $script:testVeteranId"
}

# 6.2 Create second veteran
$r = Test-Api -Module "Veterans" -TestName "Create second veteran" -Method "POST" `
    -Url "$baseUrl/api/veterans" `
    -Token $script:adminToken `
    -Body @{ fullName = "Tran Van B Test"; birthYear = 1935; hometown = "Hai Phong"; achievements = "Chien si thi dua"; status = "active" } `
    -ExpectedStatus @(200, 201)
if ($r.ResponseBody -and $r.ResponseBody.data) {
    $script:testVeteranId2 = $r.ResponseBody.data.id
    Write-Host "  -> Veteran2 ID: $script:testVeteranId2"
}

# 6.3 Get all veterans (public)
$r = Test-Api -Module "Veterans" -TestName "Get all veterans (public)" -Method "GET" `
    -Url "$baseUrl/api/veterans" `
    -ExpectedStatus @(200)

# 6.4 Get veterans with search
$r = Test-Api -Module "Veterans" -TestName "Get veterans with search filter" -Method "GET" `
    -Url "$baseUrl/api/veterans?search=Nguyen&page=1&pageSize=10" `
    -ExpectedStatus @(200)

# 6.5 Get veterans with status filter
$r = Test-Api -Module "Veterans" -TestName "Get veterans with status filter" -Method "GET" `
    -Url "$baseUrl/api/veterans?status=active" `
    -ExpectedStatus @(200)

# 6.6 Get veteran by ID
if ($script:testVeteranId) {
    $r = Test-Api -Module "Veterans" -TestName "Get veteran by ID" -Method "GET" `
        -Url "$baseUrl/api/veterans/$($script:testVeteranId)" `
        -ExpectedStatus @(200)
}

# 6.7 Update veteran
if ($script:testVeteranId) {
    $r = Test-Api -Module "Veterans" -TestName "Update veteran" -Method "PUT" `
        -Url "$baseUrl/api/veterans/$($script:testVeteranId)" `
        -Token $script:adminToken `
        -Body @{ fullName = "Nguyen Van A Updated"; achievements = "Updated achievements" } `
        -ExpectedStatus @(200)
}

# 6.8 Get veterans for map
$r = Test-Api -Module "Veterans" -TestName "Get veterans for map" -Method "GET" `
    -Url "$baseUrl/api/veterans/map" `
    -ExpectedStatus @(200)

# 6.9 Get veteran service history
if ($script:testVeteranId) {
    $r = Test-Api -Module "Veterans" -TestName "Get veteran service history" -Method "GET" `
        -Url "$baseUrl/api/veterans/$($script:testVeteranId)/service-history" `
        -ExpectedStatus @(200)
}

# 6.10 Get veteran suggestions
if ($script:testVeteranId) {
    $r = Test-Api -Module "Veterans" -TestName "Get veteran suggestions" -Method "GET" `
        -Url "$baseUrl/api/veterans/$($script:testVeteranId)/suggestions" `
        -Token $script:adminToken `
        -ExpectedStatus @(200)
}

# 6.11 Get non-existent veteran
$r = Test-Api -Module "Veterans" -TestName "Get non-existent veteran (expect 404)" -Method "GET" `
    -Url "$baseUrl/api/veterans/00000000-0000-0000-0000-000000000099" `
    -ExpectedStatus @(404)

# 6.12 Create veteran without auth (should fail)
$r = Test-Api -Module "Veterans" -TestName "Create veteran (no auth - expect 401)" -Method "POST" `
    -Url "$baseUrl/api/veterans" `
    -Body @{ fullName = "No Auth"; birthYear = 1950; status = "active" } `
    -ExpectedStatus @(401)

# 6.13 Create veteran with non-admin (should fail)
$r = Test-Api -Module "Veterans" -TestName "Create veteran (non-admin - expect 403)" -Method "POST" `
    -Url "$baseUrl/api/veterans" `
    -Token $script:userToken `
    -Body @{ fullName = "User Role"; birthYear = 1950; status = "active" } `
    -ExpectedStatus @(403)

# ============================================================
# 7. SERVICE HISTORY MODULE
# ============================================================
Write-Host "`n========== 7. SERVICE HISTORY MODULE =========="

# 7.1 Create service history
if ($script:testVeteranId -and $script:testMilitaryUnitId) {
    $body = @{
        veteranId = $script:testVeteranId
        unitId = $script:testMilitaryUnitId
        startYear = 1950
        endYear = 1954
        roleTitle = "Trung doi truong"
        note = "Tham gia chien dich Dien Bien Phu"
    }
    if ($script:testRegionId) { $body["regionId"] = $script:testRegionId }
    if ($script:testHistoricalPeriodId) { $body["periodId"] = $script:testHistoricalPeriodId }
    
    $r = Test-Api -Module "ServiceHistory" -TestName "Create service history" -Method "POST" `
        -Url "$baseUrl/api/service-history" `
        -Token $script:adminToken `
        -Body $body `
        -ExpectedStatus @(200, 201)
    if ($r.ResponseBody -and $r.ResponseBody.data) {
        $script:testServiceHistoryId = $r.ResponseBody.data.id
        Write-Host "  -> ServiceHistory ID: $script:testServiceHistoryId"
    }
}

# 7.2 Get service history by veteran
if ($script:testVeteranId) {
    $r = Test-Api -Module "ServiceHistory" -TestName "Get service history by veteran" -Method "GET" `
        -Url "$baseUrl/api/service-history/$($script:testVeteranId)" `
        -ExpectedStatus @(200)
}

# 7.3 Update service history
if ($script:testServiceHistoryId) {
    $r = Test-Api -Module "ServiceHistory" -TestName "Update service history" -Method "PUT" `
        -Url "$baseUrl/api/service-history/$($script:testServiceHistoryId)" `
        -Token $script:adminToken `
        -Body @{ roleTitle = "Dai doi truong"; note = "Updated note" } `
        -ExpectedStatus @(200)
}

# 7.4 Create service history without auth
$r = Test-Api -Module "ServiceHistory" -TestName "Create service history (no auth - expect 401)" -Method "POST" `
    -Url "$baseUrl/api/service-history" `
    -Body @{ veteranId = "00000000-0000-0000-0000-000000000001"; startYear = 1950 } `
    -ExpectedStatus @(401)

# ============================================================
# 8. TAGS MODULE
# ============================================================
Write-Host "`n========== 8. TAGS MODULE =========="

# 8.1 Create tag (topic)
$r = Test-Api -Module "Tags" -TestName "Create tag (topic type)" -Method "POST" `
    -Url "$baseUrl/api/tags" `
    -Token $script:adminToken `
    -Body @{ name = "Chien tranh Test Tag"; type = "topic" } `
    -ExpectedStatus @(200, 201)
if ($r.ResponseBody -and $r.ResponseBody.data) {
    $script:testTagId = $r.ResponseBody.data.id
    Write-Host "  -> Tag ID: $script:testTagId"
}

# 8.2 Create tag (period)
$r = Test-Api -Module "Tags" -TestName "Create tag (period type)" -Method "POST" `
    -Url "$baseUrl/api/tags" `
    -Token $script:adminToken `
    -Body @{ name = "1945-1954 Test Tag"; type = "period" } `
    -ExpectedStatus @(200, 201)
if ($r.ResponseBody -and $r.ResponseBody.data) {
    $script:testTagId2 = $r.ResponseBody.data.id
    Write-Host "  -> Tag2 ID: $script:testTagId2"
}

# 8.3 Get all tags
$r = Test-Api -Module "Tags" -TestName "Get all tags" -Method "GET" `
    -Url "$baseUrl/api/tags" `
    -ExpectedStatus @(200)

# 8.4 Get tags by type
$r = Test-Api -Module "Tags" -TestName "Get tags by type (topic)" -Method "GET" `
    -Url "$baseUrl/api/tags?type=topic" `
    -ExpectedStatus @(200)

# 8.5 Get tag by ID
if ($script:testTagId) {
    $r = Test-Api -Module "Tags" -TestName "Get tag by ID" -Method "GET" `
        -Url "$baseUrl/api/tags/$($script:testTagId)" `
        -ExpectedStatus @(200)
}

# 8.6 Update tag
if ($script:testTagId) {
    $r = Test-Api -Module "Tags" -TestName "Update tag" -Method "PUT" `
        -Url "$baseUrl/api/tags/$($script:testTagId)" `
        -Token $script:adminToken `
        -Body @{ name = "Chien tranh Updated Tag" } `
        -ExpectedStatus @(200)
}

# 8.7 Create tag without auth (should fail)
$r = Test-Api -Module "Tags" -TestName "Create tag (no auth - expect 401)" -Method "POST" `
    -Url "$baseUrl/api/tags" `
    -Body @{ name = "No Auth Tag"; type = "topic" } `
    -ExpectedStatus @(401)

# ============================================================
# 9. HISTORICAL EVENTS MODULE
# ============================================================
Write-Host "`n========== 9. HISTORICAL EVENTS MODULE =========="

# 9.1 Create historical event
$heBody = @{
    title = "Chien dich Dien Bien Phu Test"
    overview = "Chien dich quyet dinh lich su"
    historicalContext = "Boi canh lich su quan trong"
    keyDevelopments = "Cac dien bien chinh cua chien dich"
    yearStart = 1954
}
if ($script:testHistoricalPeriodId) { $heBody["periodId"] = $script:testHistoricalPeriodId }
if ($script:testRegionId) { $heBody["regionId"] = $script:testRegionId }
if ($script:testTagId) { $heBody["tagIds"] = @($script:testTagId) }

$r = Test-Api -Module "HistoricalEvents" -TestName "Create historical event" -Method "POST" `
    -Url "$baseUrl/api/historical-events" `
    -Token $script:adminToken `
    -Body $heBody `
    -ExpectedStatus @(200, 201)
if ($r.ResponseBody -and $r.ResponseBody.data) {
    $script:testHistoricalEventId = $r.ResponseBody.data.id
    $script:testHistoricalEventSlug = $r.ResponseBody.data.slug
    Write-Host "  -> HistoricalEvent ID: $script:testHistoricalEventId"
    Write-Host "  -> Slug: $script:testHistoricalEventSlug"
}

# 9.2 Get all historical events (public)
$r = Test-Api -Module "HistoricalEvents" -TestName "Get all historical events" -Method "GET" `
    -Url "$baseUrl/api/historical-events" `
    -ExpectedStatus @(200)

# 9.3 Get historical events with search
$r = Test-Api -Module "HistoricalEvents" -TestName "Get historical events with search" -Method "GET" `
    -Url "$baseUrl/api/historical-events?search=Dien+Bien&page=1&pageSize=10" `
    -ExpectedStatus @(200)

# 9.4 Get historical events with period filter
if ($script:testHistoricalPeriodId) {
    $r = Test-Api -Module "HistoricalEvents" -TestName "Get events with period filter" -Method "GET" `
        -Url "$baseUrl/api/historical-events?periodId=$($script:testHistoricalPeriodId)" `
        -ExpectedStatus @(200)
}

# 9.5 Get historical event by ID
if ($script:testHistoricalEventId) {
    $r = Test-Api -Module "HistoricalEvents" -TestName "Get historical event by ID" -Method "GET" `
        -Url "$baseUrl/api/historical-events/$($script:testHistoricalEventId)" `
        -ExpectedStatus @(200)
}

# 9.6 Get historical event by slug
if ($script:testHistoricalEventSlug) {
    $r = Test-Api -Module "HistoricalEvents" -TestName "Get historical event by slug" -Method "GET" `
        -Url "$baseUrl/api/historical-events/slug/$($script:testHistoricalEventSlug)" `
        -ExpectedStatus @(200)
}

# 9.7 Update historical event
if ($script:testHistoricalEventId) {
    $r = Test-Api -Module "HistoricalEvents" -TestName "Update historical event" -Method "PUT" `
        -Url "$baseUrl/api/historical-events/$($script:testHistoricalEventId)" `
        -Token $script:adminToken `
        -Body @{ title = "Chien dich DBP Updated"; overview = "Updated overview" } `
        -ExpectedStatus @(200)
}

# 9.8 Publish historical event
if ($script:testHistoricalEventId) {
    $r = Test-Api -Module "HistoricalEvents" -TestName "Publish historical event" -Method "PUT" `
        -Url "$baseUrl/api/historical-events/$($script:testHistoricalEventId)/publish" `
        -Token $script:adminToken `
        -ExpectedStatus @(200)
}

# 9.9 Get historical event figures
if ($script:testHistoricalEventId) {
    $r = Test-Api -Module "HistoricalEvents" -TestName "Get historical event figures" -Method "GET" `
        -Url "$baseUrl/api/historical-events/$($script:testHistoricalEventId)/figures" `
        -ExpectedStatus @(200)
}

# 9.10 Get related historical events
if ($script:testHistoricalEventId) {
    $r = Test-Api -Module "HistoricalEvents" -TestName "Get related historical events" -Method "GET" `
        -Url "$baseUrl/api/historical-events/$($script:testHistoricalEventId)/related" `
        -ExpectedStatus @(200)
}

# 9.11 Assign tags to historical event
if ($script:testHistoricalEventId -and $script:testTagId2) {
    $r = Test-Api -Module "Tags" -TestName "Assign tags to historical event" -Method "POST" `
        -Url "$baseUrl/api/tags/historical-event/$($script:testHistoricalEventId)" `
        -Token $script:adminToken `
        -Body @{ tagIds = @($script:testTagId2) } `
        -ExpectedStatus @(200)
}

# ============================================================
# 10. HISTORICAL FIGURES MODULE
# ============================================================
Write-Host "`n========== 10. HISTORICAL FIGURES MODULE =========="

# 10.1 Create historical figure
if ($script:testHistoricalEventId) {
    $r = Test-Api -Module "HistoricalFigures" -TestName "Create historical figure" -Method "POST" `
        -Url "$baseUrl/api/historical-figures" `
        -Token $script:adminToken `
        -Body @{ historicalEventId = $script:testHistoricalEventId; name = "Vo Nguyen Giap Test"; biography = "Dai tuong, Tong chi huy"; roleInEvent = "Tong chi huy chien dich" } `
        -ExpectedStatus @(200, 201)
    if ($r.ResponseBody -and $r.ResponseBody.data) {
        $script:testHistoricalFigureId = $r.ResponseBody.data.id
        Write-Host "  -> HistoricalFigure ID: $script:testHistoricalFigureId"
    }
}

# 10.2 Create figure linked to veteran
if ($script:testHistoricalEventId -and $script:testVeteranId) {
    $r = Test-Api -Module "HistoricalFigures" -TestName "Create figure linked to veteran" -Method "POST" `
        -Url "$baseUrl/api/historical-figures" `
        -Token $script:adminToken `
        -Body @{ historicalEventId = $script:testHistoricalEventId; veteranId = $script:testVeteranId; name = "Nguyen Van A Figure"; biography = "Linked to veteran"; roleInEvent = "Chien si" } `
        -ExpectedStatus @(200, 201)
}

# 10.3 Update historical figure
if ($script:testHistoricalFigureId) {
    $r = Test-Api -Module "HistoricalFigures" -TestName "Update historical figure" -Method "PUT" `
        -Url "$baseUrl/api/historical-figures/$($script:testHistoricalFigureId)" `
        -Token $script:adminToken `
        -Body @{ name = "Vo Nguyen Giap Updated"; biography = "Updated biography" } `
        -ExpectedStatus @(200)
}

# 10.4 Create figure without auth (should fail)
$r = Test-Api -Module "HistoricalFigures" -TestName "Create figure (no auth - expect 401)" -Method "POST" `
    -Url "$baseUrl/api/historical-figures" `
    -Body @{ name = "No Auth Figure" } `
    -ExpectedStatus @(401)

# ============================================================
# 11. ARTICLES MODULE
# ============================================================
Write-Host "`n========== 11. ARTICLES MODULE =========="

# 11.1 Create article
$artBody = @{
    title = "Bai viet ve Cuu Chien Binh Test"
    content = "Noi dung bai viet test day du ve cuu chien binh Viet Nam"
}
if ($script:testHistoricalEventId) { $artBody["historicalEventId"] = $script:testHistoricalEventId }
if ($script:testTagId) { $artBody["tagIds"] = @($script:testTagId) }

$r = Test-Api -Module "Articles" -TestName "Create article" -Method "POST" `
    -Url "$baseUrl/api/articles" `
    -Token $script:adminToken `
    -Body $artBody `
    -ExpectedStatus @(200, 201)
if ($r.ResponseBody -and $r.ResponseBody.data) {
    $script:testArticleId = $r.ResponseBody.data.id
    $script:testArticleSlug = $r.ResponseBody.data.slug
    Write-Host "  -> Article ID: $script:testArticleId"
    Write-Host "  -> Slug: $script:testArticleSlug"
}

# 11.2 Get all articles
$r = Test-Api -Module "Articles" -TestName "Get all articles" -Method "GET" `
    -Url "$baseUrl/api/articles" `
    -ExpectedStatus @(200)

# 11.3 Get articles with search
$r = Test-Api -Module "Articles" -TestName "Get articles with search" -Method "GET" `
    -Url "$baseUrl/api/articles?search=Cuu+Chien&page=1&pageSize=10" `
    -ExpectedStatus @(200)

# 11.4 Get articles with tag filter
if ($script:testTagId) {
    $r = Test-Api -Module "Articles" -TestName "Get articles with tag filter" -Method "GET" `
        -Url "$baseUrl/api/articles?tagId=$($script:testTagId)" `
        -ExpectedStatus @(200)
}

# 11.5 Get article by ID
if ($script:testArticleId) {
    $r = Test-Api -Module "Articles" -TestName "Get article by ID" -Method "GET" `
        -Url "$baseUrl/api/articles/$($script:testArticleId)" `
        -ExpectedStatus @(200)
}

# 11.6 Get article by slug
if ($script:testArticleSlug) {
    $r = Test-Api -Module "Articles" -TestName "Get article by slug" -Method "GET" `
        -Url "$baseUrl/api/articles/slug/$($script:testArticleSlug)" `
        -ExpectedStatus @(200)
}

# 11.7 Update article
if ($script:testArticleId) {
    $r = Test-Api -Module "Articles" -TestName "Update article" -Method "PUT" `
        -Url "$baseUrl/api/articles/$($script:testArticleId)" `
        -Token $script:adminToken `
        -Body @{ title = "Bai viet Updated"; content = "Noi dung updated day du" } `
        -ExpectedStatus @(200)
}

# 11.8 Publish article
if ($script:testArticleId) {
    $r = Test-Api -Module "Articles" -TestName "Publish article" -Method "PUT" `
        -Url "$baseUrl/api/articles/$($script:testArticleId)/publish" `
        -Token $script:adminToken `
        -ExpectedStatus @(200)
}

# 11.9 Get related articles
if ($script:testArticleId) {
    $r = Test-Api -Module "Articles" -TestName "Get related articles" -Method "GET" `
        -Url "$baseUrl/api/articles/$($script:testArticleId)/related" `
        -ExpectedStatus @(200)
}

# 11.10 Assign tags to article
if ($script:testArticleId -and $script:testTagId2) {
    $r = Test-Api -Module "Tags" -TestName "Assign tags to article" -Method "POST" `
        -Url "$baseUrl/api/tags/article/$($script:testArticleId)" `
        -Token $script:adminToken `
        -Body @{ tagIds = @($script:testTagId2) } `
        -ExpectedStatus @(200)
}

# 11.11 Create article without auth (should fail)
$r = Test-Api -Module "Articles" -TestName "Create article (no auth - expect 401)" -Method "POST" `
    -Url "$baseUrl/api/articles" `
    -Body @{ title = "No Auth Article"; content = "Test" } `
    -ExpectedStatus @(401)

# ============================================================
# 12. COMMUNITY EVENTS MODULE
# ============================================================
Write-Host "`n========== 12. COMMUNITY EVENTS MODULE =========="

# 12.1 Create community event
$ceBody = @{
    title = "Gap mat CCB Tet 2026 Test"
    description = "Su kien gap mat cuu chien binh nhan dip Tet"
    eventType = "meeting"
    location = "Nha van hoa Ha Noi"
    eventDate = "2026-07-27T09:00:00Z"
    maxParticipants = 100
}
if ($script:testRegionId) { $ceBody["regionId"] = $script:testRegionId }

$r = Test-Api -Module "CommunityEvents" -TestName "Create community event" -Method "POST" `
    -Url "$baseUrl/api/community-events" `
    -Token $script:adminToken `
    -Body $ceBody `
    -ExpectedStatus @(200, 201)
if ($r.ResponseBody -and $r.ResponseBody.data) {
    $script:testCommunityEventId = $r.ResponseBody.data.id
    Write-Host "  -> CommunityEvent ID: $script:testCommunityEventId"
}

# 12.2 Get all community events
$r = Test-Api -Module "CommunityEvents" -TestName "Get all community events" -Method "GET" `
    -Url "$baseUrl/api/community-events" `
    -ExpectedStatus @(200)

# 12.3 Get community events with type filter
$r = Test-Api -Module "CommunityEvents" -TestName "Get events with type filter" -Method "GET" `
    -Url "$baseUrl/api/community-events?type=meeting" `
    -ExpectedStatus @(200)

# 12.4 Get community events with status filter
$r = Test-Api -Module "CommunityEvents" -TestName "Get events with status filter" -Method "GET" `
    -Url "$baseUrl/api/community-events?status=upcoming" `
    -ExpectedStatus @(200)

# 12.5 Get community event by ID
if ($script:testCommunityEventId) {
    $r = Test-Api -Module "CommunityEvents" -TestName "Get community event by ID" -Method "GET" `
        -Url "$baseUrl/api/community-events/$($script:testCommunityEventId)" `
        -ExpectedStatus @(200)
}

# 12.6 Update community event
if ($script:testCommunityEventId) {
    $r = Test-Api -Module "CommunityEvents" -TestName "Update community event" -Method "PUT" `
        -Url "$baseUrl/api/community-events/$($script:testCommunityEventId)" `
        -Token $script:adminToken `
        -Body @{ title = "Gap mat CCB Updated"; maxParticipants = 200 } `
        -ExpectedStatus @(200)
}

# 12.7 Register for community event as the seeded veteran account
if ($script:testCommunityEventId -and $script:veteranToken) {
    $r = Test-Api -Module "CommunityEvents" -TestName "Register for community event" -Method "POST" `
        -Url "$baseUrl/api/community-events/$($script:testCommunityEventId)/register" `
        -Token $script:veteranToken `
        -ExpectedStatus @(200, 201)
}

# 12.8 Get event registrations
if ($script:testCommunityEventId) {
    $r = Test-Api -Module "CommunityEvents" -TestName "Get event registrations" -Method "GET" `
        -Url "$baseUrl/api/community-events/$($script:testCommunityEventId)/registrations" `
        -Token $script:adminToken `
        -ExpectedStatus @(200)
    if ($r.ResponseBody -and $r.ResponseBody.data) {
        $regData = $r.ResponseBody.data
        if ($regData -is [Array] -and $regData.Count -gt 0) {
            $script:testRegistrationId = $regData[0].id
        } elseif ($regData.data -and $regData.data.Count -gt 0) {
            $script:testRegistrationId = $regData.data[0].id
        }
        if ($script:testRegistrationId) {
            Write-Host "  -> Registration ID: $script:testRegistrationId"
        }
    }
}

# 12.9 Create community event without auth (should fail)
$r = Test-Api -Module "CommunityEvents" -TestName "Create event (no auth - expect 401)" -Method "POST" `
    -Url "$baseUrl/api/community-events" `
    -Body @{ title = "No Auth Event"; eventType = "meeting"; eventDate = "2026-12-01T09:00:00Z" } `
    -ExpectedStatus @(401)

# ============================================================
# 13. EVENT REGISTRATIONS MODULE
# ============================================================
Write-Host "`n========== 13. EVENT REGISTRATIONS MODULE =========="

# 13.1 Update registration status
if ($script:testRegistrationId) {
    $r = Test-Api -Module "EventRegistrations" -TestName "Update registration status (attended)" -Method "PUT" `
        -Url "$baseUrl/api/event-registrations/$($script:testRegistrationId)/status" `
        -Token $script:adminToken `
        -Body @{ status = "attended" } `
        -ExpectedStatus @(200)
} else {
    Write-Host "[SKIP] EventRegistrations - No registration ID available"
}

# 13.2 Update registration without auth (should fail)
$r = Test-Api -Module "EventRegistrations" -TestName "Update registration (no auth - expect 401)" -Method "PUT" `
    -Url "$baseUrl/api/event-registrations/00000000-0000-0000-0000-000000000099/status" `
    -Body @{ status = "attended" } `
    -ExpectedStatus @(401)

# ============================================================
# 14. VETERAN CONNECTIONS MODULE
# ============================================================
Write-Host "`n========== 14. VETERAN CONNECTIONS MODULE =========="

# 14.1 Create veteran connection
if ($script:testVeteranId -and $script:testVeteranId2) {
    $r = Test-Api -Module "VeteranConnections" -TestName "Create veteran connection" -Method "POST" `
        -Url "$baseUrl/api/veteran-connections" `
        -Token $script:adminToken `
        -Body @{ veteranId1 = $script:testVeteranId; veteranId2 = $script:testVeteranId2; connectionType = "unit" } `
        -ExpectedStatus @(200, 201)
    if ($r.ResponseBody -and $r.ResponseBody.data) {
        $script:testConnectionId = $r.ResponseBody.data.id
        Write-Host "  -> Connection ID: $script:testConnectionId"
    }
}

# 14.2 Get all connections
$r = Test-Api -Module "VeteranConnections" -TestName "Get all veteran connections" -Method "GET" `
    -Url "$baseUrl/api/veteran-connections?veteranId=$($script:testVeteranId)" `
    -Token $script:adminToken `
    -ExpectedStatus @(200)

# 14.3 Get connections with status filter
$r = Test-Api -Module "VeteranConnections" -TestName "Get connections (status=pending)" -Method "GET" `
    -Url "$baseUrl/api/veteran-connections?status=pending" `
    -Token $script:adminToken `
    -ExpectedStatus @(200)

# 14.4 Update connection status
if ($script:testConnectionId) {
    $r = Test-Api -Module "VeteranConnections" -TestName "Update connection status (accept)" -Method "PUT" `
        -Url "$baseUrl/api/veteran-connections/$($script:testConnectionId)/status" `
        -Token $script:adminToken `
        -Body @{ status = "accepted" } `
        -ExpectedStatus @(200)
}

# 14.5 Get connections without auth (should fail)
$r = Test-Api -Module "VeteranConnections" -TestName "Get connections (no auth - expect 401)" -Method "GET" `
    -Url "$baseUrl/api/veteran-connections" `
    -ExpectedStatus @(401)

# ============================================================
# 15. MEDIA MODULE
# ============================================================
Write-Host "`n========== 15. MEDIA MODULE =========="

# 15.1 Get media (no filter)
$r = Test-Api -Module "Media" -TestName "Get all media files" -Method "GET" `
    -Url "$baseUrl/api/media" `
    -ExpectedStatus @(200)

# 15.2 Get media with entity type filter
$r = Test-Api -Module "Media" -TestName "Get media by entity type" -Method "GET" `
    -Url "$baseUrl/api/media?entityType=article" `
    -ExpectedStatus @(200)

# 15.3 Delete non-existent media (should fail)
$r = Test-Api -Module "Media" -TestName "Delete non-existent media (expect 404)" -Method "DELETE" `
    -Url "$baseUrl/api/media/00000000-0000-0000-0000-000000000099" `
    -Token $script:adminToken `
    -ExpectedStatus @(404)

# ============================================================
# 16. DASHBOARD MODULE
# ============================================================
Write-Host "`n========== 16. DASHBOARD MODULE =========="

# 16.1 Get DT1 dashboard stats
$r = Test-Api -Module "Dashboard" -TestName "Get DT1 dashboard stats" -Method "GET" `
    -Url "$baseUrl/api/dashboard/dt1" `
    -Token $script:adminToken `
    -ExpectedStatus @(200)

# 16.2 Get DT2 dashboard stats
$r = Test-Api -Module "Dashboard" -TestName "Get DT2 dashboard stats" -Method "GET" `
    -Url "$baseUrl/api/dashboard/dt2" `
    -Token $script:adminToken `
    -ExpectedStatus @(200)

# 16.3 Dashboard without auth (should fail)
$r = Test-Api -Module "Dashboard" -TestName "Get dashboard (no auth - expect 401)" -Method "GET" `
    -Url "$baseUrl/api/dashboard/dt1" `
    -ExpectedStatus @(401)

# ============================================================
# 17. AUDIT LOGS MODULE
# ============================================================
Write-Host "`n========== 17. AUDIT LOGS MODULE =========="

# 17.1 Get audit logs (admin)
$r = Test-Api -Module "AuditLogs" -TestName "Get audit logs (admin)" -Method "GET" `
    -Url "$baseUrl/api/audit-logs" `
    -Token $script:adminToken `
    -ExpectedStatus @(200)

# 17.2 Get audit logs with entity type filter
$r = Test-Api -Module "AuditLogs" -TestName "Get audit logs (entity type filter)" -Method "GET" `
    -Url "$baseUrl/api/audit-logs?entityType=User&page=1&pageSize=10" `
    -Token $script:adminToken `
    -ExpectedStatus @(200)

# 17.3 Get audit logs with date filter
$r = Test-Api -Module "AuditLogs" -TestName "Get audit logs (date filter)" -Method "GET" `
    -Url "$baseUrl/api/audit-logs?from=2026-01-01T00:00:00Z&to=2026-12-31T23:59:59Z" `
    -Token $script:adminToken `
    -ExpectedStatus @(200)

# 17.4 Get audit logs without auth (should fail)
$r = Test-Api -Module "AuditLogs" -TestName "Get audit logs (no auth - expect 401)" -Method "GET" `
    -Url "$baseUrl/api/audit-logs" `
    -ExpectedStatus @(401)

# 17.5 Get audit logs with non-admin (should fail)
$r = Test-Api -Module "AuditLogs" -TestName "Get audit logs (non-admin - expect 403)" -Method "GET" `
    -Url "$baseUrl/api/audit-logs" `
    -Token $script:userToken `
    -ExpectedStatus @(403)

# ============================================================
# CLEANUP - DELETE operations (reverse order)
# ============================================================
Write-Host "`n========== CLEANUP - DELETE OPERATIONS =========="

# Delete historical figure
if ($script:testHistoricalFigureId) {
    $r = Test-Api -Module "Cleanup" -TestName "Delete historical figure" -Method "DELETE" `
        -Url "$baseUrl/api/historical-figures/$($script:testHistoricalFigureId)" `
        -Token $script:adminToken `
        -ExpectedStatus @(200, 204)
}

# Delete veteran connection
if ($script:testConnectionId) {
    $r = Test-Api -Module "Cleanup" -TestName "Delete veteran connection" -Method "DELETE" `
        -Url "$baseUrl/api/veteran-connections/$($script:testConnectionId)" `
        -Token $script:adminToken `
        -ExpectedStatus @(200, 204)
}

# Delete article
if ($script:testArticleId) {
    $r = Test-Api -Module "Cleanup" -TestName "Delete article" -Method "DELETE" `
        -Url "$baseUrl/api/articles/$($script:testArticleId)" `
        -Token $script:adminToken `
        -ExpectedStatus @(200, 204)
}

# Delete community event
if ($script:testCommunityEventId) {
    $r = Test-Api -Module "Cleanup" -TestName "Delete community event" -Method "DELETE" `
        -Url "$baseUrl/api/community-events/$($script:testCommunityEventId)" `
        -Token $script:adminToken `
        -ExpectedStatus @(200, 204)
}

# Delete historical event
if ($script:testHistoricalEventId) {
    $r = Test-Api -Module "Cleanup" -TestName "Delete historical event" -Method "DELETE" `
        -Url "$baseUrl/api/historical-events/$($script:testHistoricalEventId)" `
        -Token $script:adminToken `
        -ExpectedStatus @(200, 204)
}

# Delete service history
if ($script:testServiceHistoryId) {
    $r = Test-Api -Module "Cleanup" -TestName "Delete service history" -Method "DELETE" `
        -Url "$baseUrl/api/service-history/$($script:testServiceHistoryId)" `
        -Token $script:adminToken `
        -ExpectedStatus @(200, 204)
}

# Delete tags
if ($script:testTagId) {
    $r = Test-Api -Module "Cleanup" -TestName "Delete tag 1" -Method "DELETE" `
        -Url "$baseUrl/api/tags/$($script:testTagId)" `
        -Token $script:adminToken `
        -ExpectedStatus @(200, 204)
}
if ($script:testTagId2) {
    $r = Test-Api -Module "Cleanup" -TestName "Delete tag 2" -Method "DELETE" `
        -Url "$baseUrl/api/tags/$($script:testTagId2)" `
        -Token $script:adminToken `
        -ExpectedStatus @(200, 204)
}

# Delete veterans
if ($script:testVeteranId) {
    $r = Test-Api -Module "Cleanup" -TestName "Delete veteran 1" -Method "DELETE" `
        -Url "$baseUrl/api/veterans/$($script:testVeteranId)" `
        -Token $script:adminToken `
        -ExpectedStatus @(200, 204)
}
if ($script:testVeteranId2) {
    $r = Test-Api -Module "Cleanup" -TestName "Delete veteran 2" -Method "DELETE" `
        -Url "$baseUrl/api/veterans/$($script:testVeteranId2)" `
        -Token $script:adminToken `
        -ExpectedStatus @(200, 204)
}

# Delete historical period (409 if still referenced by events/service history)
if ($script:testHistoricalPeriodId) {
    $r = Test-Api -Module "Cleanup" -TestName "Delete historical period" -Method "DELETE" `
        -Url "$baseUrl/api/historical-periods/$($script:testHistoricalPeriodId)" `
        -Token $script:adminToken `
        -ExpectedStatus @(200, 204, 409)
}

# Delete military unit
if ($script:testMilitaryUnitId) {
    $r = Test-Api -Module "Cleanup" -TestName "Delete military unit" -Method "DELETE" `
        -Url "$baseUrl/api/military-units/$($script:testMilitaryUnitId)" `
        -Token $script:adminToken `
        -ExpectedStatus @(200, 204)
}

# Delete region (409 if still referenced by events/service history)
if ($script:testRegionId) {
    $r = Test-Api -Module "Cleanup" -TestName "Delete region" -Method "DELETE" `
        -Url "$baseUrl/api/regions/$($script:testRegionId)" `
        -Token $script:adminToken `
        -ExpectedStatus @(200, 204, 409)
}

# ============================================================
# GENERATE RESULTS
# ============================================================
Write-Host "`n`n=========================================="
Write-Host "FINAL RESULTS"
Write-Host "=========================================="
Write-Host "Total Tests: $script:testCount"
Write-Host "Passed: $script:passCount"
Write-Host "Failed: $script:failCount"
Write-Host "Pass Rate: $([math]::Round(($script:passCount / $script:testCount) * 100, 1))%"

# Export results to JSON for markdown generation
$exportData = @{
    summary = @{
        totalTests = $script:testCount
        passed = $script:passCount
        failed = $script:failCount
        passRate = [math]::Round(($script:passCount / $script:testCount) * 100, 1)
        timestamp = (Get-Date -Format "yyyy-MM-dd HH:mm:ss")
    }
    results = $script:results | ForEach-Object {
        @{
            module = $_.Module
            testName = $_.TestName
            method = $_.Method
            url = $_.Url
            statusCode = $_.StatusCode
            expected = $_.Expected
            passed = $_.Passed
            elapsedMs = $_.ElapsedMs
            error = $_.Error
            responseSnippet = $_.ResponseSnippet
        }
    }
}

$resultsPath = Join-Path $ScriptDir "test_results.json"
$exportData | ConvertTo-Json -Depth 10 | Out-File -FilePath $resultsPath -Encoding UTF8

Write-Host "`nResults exported to test_results.json"
Write-Host "Done."
