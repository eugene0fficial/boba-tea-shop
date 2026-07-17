Write-Host "Deploying to Firebase Hosting..." -ForegroundColor Cyan
firebase deploy --only hosting
if ($LASTEXITCODE -eq 0) {
  Write-Host "Deploy complete." -ForegroundColor Green
} else {
  Write-Host "Deploy failed. Check the output above." -ForegroundColor Red
  exit $LASTEXITCODE
}
