$paramToken = $args[0]
$token = $paramToken
if (-not $token) { $token = $env:GHTOKEN }
if (-not $token) {
  Write-Error "GHTOKEN not provided as argument or environment variable. Aborting."
  exit 1
}

$headers = @{ Authorization = "token $token"; 'User-Agent' = 'find-movie-image' }
try {
  $user = Invoke-RestMethod -Headers $headers -Uri 'https://api.github.com/user'
} catch {
  Write-Error "Failed to fetch GitHub user: $_"
  exit 1
}

$username = $user.login
Write-Host "GitHub user: $username"

$repoName = 'find-movie-image'
$private = $false
$body = @{ name = $repoName; private = $private } | ConvertTo-Json

Write-Host "Creating repo $repoName (private: $private)"
try {
  $resp = Invoke-RestMethod -Headers $headers -Method Post -Uri 'https://api.github.com/user/repos' -Body $body -ContentType 'application/json'
  Write-Host "Created repo:" $resp.full_name
} catch {
  Write-Error "Failed to create repo: $_"
  exit 1
}

if (git remote get-url origin 2>$null) { git remote remove origin }
$remoteUrl = "https://$token@github.com/$username/$repoName.git"
Write-Host "Adding remote: $remoteUrl"
git remote add origin $remoteUrl
Write-Host "Pushing main branch to origin..."
git push -u origin main
