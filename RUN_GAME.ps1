Write-Host "Starting Earth Guard 6000..." -ForegroundColor Cyan
Write-Host ""
Start-Process "index.html"
Write-Host "Game opened in your default browser!" -ForegroundColor Green
Write-Host ""
Write-Host "Press any key to exit..."
$null = $Host.UI.RawUI.ReadKey("NoEcho,IncludeKeyDown")

