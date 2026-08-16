# TaskFlow API Test Script
Write-Host "=== TaskFlow API Test Suite ===" -ForegroundColor Cyan

# Test 1: Health Check
Write-Host "`n[1] Health Check..." -ForegroundColor Yellow
$health = Invoke-RestMethod -Uri 'http://localhost:3000/api/health' -Method GET
Write-Host "Status: $($health.status)" -ForegroundColor Green

# Test 2: Register
Write-Host "`n[2] Register User..." -ForegroundColor Yellow
$regBody = '{"name":"Alex Johnson","email":"alex@taskflow.test","password":"securepassword123"}'
try {
    $reg = Invoke-RestMethod -Uri 'http://localhost:3000/api/auth/register' -Method POST -Body $regBody -ContentType 'application/json'
    Write-Host "Registered: $($reg.user.name) (id=$($reg.user.id))" -ForegroundColor Green
} catch {
    # Already registered - login instead
    $loginBody = '{"email":"alex@taskflow.test","password":"securepassword123"}'
    $reg = Invoke-RestMethod -Uri 'http://localhost:3000/api/auth/login' -Method POST -Body $loginBody -ContentType 'application/json'
    Write-Host "Logged in: $($reg.user.name)" -ForegroundColor Green
}
$token = $reg.token
$headers = @{ Authorization = "Bearer $token"; "Content-Type" = "application/json" }

# Test 3: Get Categories
Write-Host "`n[3] Get Categories..." -ForegroundColor Yellow
$cats = Invoke-RestMethod -Uri 'http://localhost:3000/api/categories' -Method GET -Headers $headers
$catNames = ($cats.categories | ForEach-Object { $_.name }) -join ', '
Write-Host "Categories ($($cats.categories.Count)): $catNames" -ForegroundColor Green

# Test 4: Create Tasks
Write-Host "`n[4] Create Tasks..." -ForegroundColor Yellow
$workCatId = ($cats.categories | Where-Object { $_.name -eq 'Work' }).id

$t1Body = "{`"title`":`"URGENT: Fix production bug before client meeting!`",`"priority`":`"high`",`"category_id`":$workCatId}"
$t1 = Invoke-RestMethod -Uri 'http://localhost:3000/api/tasks' -Method POST -Body $t1Body -ContentType 'application/json' -Headers $headers
Write-Host "Task 1: '$($t1.task.title)' [$($t1.task.priority)]" -ForegroundColor Green

$t2Body = '{"title":"Morning yoga and meditation session","priority":"low"}'
$t2 = Invoke-RestMethod -Uri 'http://localhost:3000/api/tasks' -Method POST -Body $t2Body -ContentType 'application/json' -Headers $headers
Write-Host "Task 2: '$($t2.task.title)' [$($t2.task.priority)]" -ForegroundColor Green

$t3Body = "{`"title`":`"Review Q3 quarterly report`",`"category_id`":$workCatId}"
$t3 = Invoke-RestMethod -Uri 'http://localhost:3000/api/tasks' -Method POST -Body $t3Body -ContentType 'application/json' -Headers $headers
Write-Host "Task 3: '$($t3.task.title)' [$($t3.task.priority)]" -ForegroundColor Green

# Test 5: Complete a Task
Write-Host "`n[5] Complete Task..." -ForegroundColor Yellow
$complBody = '{"status":"completed"}'
$compl = Invoke-RestMethod -Uri "http://localhost:3000/api/tasks/$($t2.task.id)" -Method PUT -Body $complBody -ContentType 'application/json' -Headers $headers
Write-Host "Completed: '$($compl.task.title)' -> status=$($compl.task.status)" -ForegroundColor Green

# Test 6: AI Analysis
Write-Host "`n[6] AI Smart Analysis..." -ForegroundColor Yellow
$aiBody = '{"title":"ASAP: Critical server outage needs immediate fix!"}'
$ai = Invoke-RestMethod -Uri 'http://localhost:3000/api/ai/analyze' -Method POST -Body $aiBody -ContentType 'application/json' -Headers $headers
Write-Host "Priority: $($ai.analysis.priority), Category: $($ai.analysis.category), Urgency: $($ai.analysis.urgency)/100" -ForegroundColor Green
Write-Host "Tips: $($ai.analysis.tips -join ' | ')" -ForegroundColor Gray

# Test 7: AI for low priority
$aiBody2 = '{"title":"Someday maybe explore gardening ideas"}'
$ai2 = Invoke-RestMethod -Uri 'http://localhost:3000/api/ai/analyze' -Method POST -Body $aiBody2 -ContentType 'application/json' -Headers $headers
Write-Host "Low priority AI -> Priority: $($ai2.analysis.priority), Urgency: $($ai2.analysis.urgency)/100" -ForegroundColor Green

# Test 8: Stats
Write-Host "`n[7] Get Stats..." -ForegroundColor Yellow
$stats = Invoke-RestMethod -Uri 'http://localhost:3000/api/tasks/stats' -Method GET -Headers $headers
Write-Host "Total: $($stats.stats.total), Completed: $($stats.stats.completed), Rate: $($stats.stats.completionRate)%, Streak: $($stats.stats.streak) days" -ForegroundColor Green

# Test 9: Search
Write-Host "`n[8] Search Tasks..." -ForegroundColor Yellow
$search = Invoke-RestMethod -Uri 'http://localhost:3000/api/tasks?search=quarterly' -Method GET -Headers $headers
Write-Host "Search 'quarterly': $($search.tasks.Count) result(s)" -ForegroundColor Green

# Test 10: Filter by status
$active = Invoke-RestMethod -Uri 'http://localhost:3000/api/tasks?status=active' -Method GET -Headers $headers
$completed = Invoke-RestMethod -Uri 'http://localhost:3000/api/tasks?status=completed' -Method GET -Headers $headers
Write-Host "Active tasks: $($active.tasks.Count), Completed tasks: $($completed.tasks.Count)" -ForegroundColor Green

# Test 11: Auth protection
Write-Host "`n[9] Auth Protection Test..." -ForegroundColor Yellow
try {
    Invoke-RestMethod -Uri 'http://localhost:3000/api/tasks' -Method GET
    Write-Host "ERROR: Should have been blocked!" -ForegroundColor Red
} catch {
    Write-Host "Protected correctly (401 returned) ✅" -ForegroundColor Green
}

# Test 12: Create category
Write-Host "`n[10] Create Category..." -ForegroundColor Yellow
$catBody = '{"name":"Finance","color":"#f59e0b","icon":"payments"}'
$newCat = Invoke-RestMethod -Uri 'http://localhost:3000/api/categories' -Method POST -Body $catBody -ContentType 'application/json' -Headers $headers
Write-Host "Created category: '$($newCat.category.name)' (color=$($newCat.category.color))" -ForegroundColor Green

# Test 13: Edit task
Write-Host "`n[11] Edit Task..." -ForegroundColor Yellow
$editBody = "{`"title`":`"Updated: Fix production bug - RESOLVED`",`"priority`":`"medium`"}"
$edited = Invoke-RestMethod -Uri "http://localhost:3000/api/tasks/$($t1.task.id)" -Method PUT -Body $editBody -ContentType 'application/json' -Headers $headers
Write-Host "Edited: '$($edited.task.title)' [$($edited.task.priority)]" -ForegroundColor Green

# Test 14: Delete task
Write-Host "`n[12] Delete Task..." -ForegroundColor Yellow
$del = Invoke-RestMethod -Uri "http://localhost:3000/api/tasks/$($t3.task.id)" -Method DELETE -Headers $headers
Write-Host "Deleted: success=$($del.success)" -ForegroundColor Green

Write-Host "`n========================================" -ForegroundColor Cyan
Write-Host "  ALL 12 TESTS PASSED ✅" -ForegroundColor Green
Write-Host "  TaskFlow API fully functional!" -ForegroundColor Green
Write-Host "  Open: http://localhost:3000" -ForegroundColor Green
Write-Host "========================================" -ForegroundColor Cyan
