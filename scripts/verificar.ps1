param(
  [string]$RutaProyecto = (Get-Location).Path
)

Push-Location $RutaProyecto
try {
  $errores = @()

  Get-ChildItem -Recurse -Filter "*.json" |
    Where-Object { $_.FullName -notmatch "\\(node_modules|\.git|\.next|dist)\\" } |
    ForEach-Object {
      try { Get-Content $_.FullName -Raw | ConvertFrom-Json -AsHashTable | Out-Null }
      catch { $errores += "JSON invalido: $($_.FullName) -> $($_.Exception.Message)" }
    }

  if ((Test-Path "kit\js") -and (Get-Command node -ErrorAction SilentlyContinue)) {
    Get-ChildItem "kit\js" -Recurse -Filter "*.js" | ForEach-Object {
      $chk = (node --check $_.FullName 2>&1 | Out-String)
      if ($LASTEXITCODE -ne 0) { $errores += "JS invalido: $($_.FullName)`n$chk" }
    }
  }

  $salida = $errores -join "`n"
  $codigo = if ($errores.Count -gt 0) { 1 } else { 0 }

  if ($codigo -eq 0 -and (Test-Path "package.json") -and (Test-Path "node_modules")) {
    $salida = (npm run build 2>&1 | Out-String)
    $codigo = $LASTEXITCODE
  } elseif ($codigo -eq 0 -and (Test-Path "pom.xml")) {
    $salida = (mvn -q test-compile 2>&1 | Out-String)
    $codigo = $LASTEXITCODE
  }

  if ($codigo -eq 0) {
    Write-Host "[OK] Verificacion limpia. 0 creditos de Copilot usados." -ForegroundColor Green
    exit 0
  }

  $recorte = if ($salida.Length -gt 6000) { $salida.Substring($salida.Length - 6000) } else { $salida }
  $headers = @{
    Authorization  = "Bearer $env:NINEROUTER_API_KEY"
    "Content-Type" = "application/json"
  }
  $body = @{
    model      = "fusion-1m-fast"
    stream     = $false
    max_tokens = 350
    messages   = @(
      @{ role = "system"; content = "Extrae SOLO la causa raiz, archivo, linea y arreglo sugerido en maximo 15 lineas cortas." },
      @{ role = "user";   content = $recorte }
    )
  } | ConvertTo-Json -Depth 4

  $resp = Invoke-RestMethod "http://localhost:20128/v1/chat/completions" `
    -Method Post -Headers $headers -Body $body -TimeoutSec 60

  Write-Host "`n--- Resumen fusion-1m-fast (max 15 lineas) ---" -ForegroundColor Yellow
  $resp.choices[0].message.content
  exit 1
} finally {
  Pop-Location
}

