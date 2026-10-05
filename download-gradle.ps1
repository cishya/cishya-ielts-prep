$outputZip = "$env:USERPROFILE\.gradle\wrapper\dists\gradle-8.14.3-all.zip"
$url = "https://services.gradle.org/distributions/gradle-8.14.3-all.zip"
Write-Host "Downloading Gradle 8.14.3 with PowerShell bits/webclient..."
[Net.ServicePointManager]::SecurityProtocol = [Net.SecurityProtocolType]::Tls12 -bor [Net.SecurityProtocolType]::Tls13
$wc = New-Object System.Net.WebClient
$wc.Headers.Add("User-Agent", "Mozilla/5.0")
try {
    $wc.DownloadFile($url, $outputZip)
    Write-Host "Downloaded successfully: $((Get-Item $outputZip).Length) bytes"
} catch {
    Write-Host "Download error: $_"
}
