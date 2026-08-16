# Debug - print exact request being sent
$loginBody = '{"email":"alex@taskflow.test","password":"securepassword123"}'
$login = Invoke-RestMethod -Uri 'http://localhost:3000/api/auth/login' -Method POST -Body $loginBody -ContentType 'application/json'
$token = $login.token

Write-Host "Token: $($token.Substring(0, 20))..."

# Try without query string first
$headers = @{ Authorization = "Bearer $token" }
$all = Invoke-RestMethod -Uri 'http://localhost:3000/api/tasks' -Method GET -Headers $headers
Write-Host "All tasks (no filter): $($all.tasks.Count)"

# Now try with explicit header in request
$req = [System.Net.WebRequest]::Create("http://localhost:3000/api/tasks?status=active")
$req.Method = "GET"
$req.Headers.Add("Authorization", "Bearer $token")
$response = $req.GetResponse()
$reader = [System.IO.StreamReader]::new($response.GetResponseStream())
$body = $reader.ReadToEnd()
Write-Host "Direct WebRequest result: $body"
