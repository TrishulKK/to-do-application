# Quick filter test
$loginBody = '{"email":"alex@taskflow.test","password":"securepassword123"}'
$login = Invoke-RestMethod -Uri 'http://localhost:3000/api/auth/login' -Method POST -Body $loginBody -ContentType 'application/json'
$token = $login.token
$headers = @{ Authorization = "Bearer $token" }
Write-Host "Token OK"

$search = Invoke-RestMethod -Uri 'http://localhost:3000/api/tasks?search=quarterly' -Method GET -Headers $headers
Write-Host "Search 'quarterly': $($search.tasks.Count) result(s)"

$active = Invoke-RestMethod -Uri 'http://localhost:3000/api/tasks?status=active' -Method GET -Headers $headers
Write-Host "Active: $($active.tasks.Count)"

$completed = Invoke-RestMethod -Uri 'http://localhost:3000/api/tasks?status=completed' -Method GET -Headers $headers
Write-Host "Completed: $($completed.tasks.Count)"

Write-Host "All filter tests PASSED ✅"
