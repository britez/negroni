#!/usr/bin/env bash
set -euo pipefail

BASE="http://localhost:3001/api/v1"
SEP="────────────────────────────────────────"

run() {
  local label="$1"; shift
  echo ""
  echo "$SEP"
  echo "  $label"
  echo "$SEP"
  curl -s -X POST "$BASE/auth/register" \
    -H "Content-Type: application/json" \
    -d "$1" | jq .
}

# 1. Happy path
run "1. HAPPY PATH — registro exitoso" \
  '{"email":"maria@inkstudio.ar","password":"MyPass123!","fullName":"Maria Garcia","studioName":"Ink Soul Tattoo","studioSlug":"ink-soul-tattoo"}'

# 2. Email duplicado (mismo email que test 1)
run "2. EMAIL DUPLICADO — 409 esperado" \
  '{"email":"maria@inkstudio.ar","password":"MyPass123!","fullName":"Maria Garcia","studioName":"Otro Studio","studioSlug":"otro-studio"}'

# 3. Slug duplicado — debe crear con sufijo -2
run "3. SLUG DUPLICADO — fallback a ink-soul-tattoo-2" \
  '{"email":"ana@inkstudio.ar","password":"MyPass123!","fullName":"Ana Lopez","studioName":"Otro Studio","studioSlug":"ink-soul-tattoo"}'

# 4. Login con el usuario del test 1
echo ""
echo "$SEP"
echo "  4. LOGIN — credenciales correctas"
echo "$SEP"
curl -s -X POST "$BASE/auth/login" \
  -H "Content-Type: application/json" \
  -d '{"email":"maria@inkstudio.ar","password":"MyPass123!"}' | jq .

# 5. Login con password incorrecta
echo ""
echo "$SEP"
echo "  5. LOGIN — password incorrecta — 401 esperado"
echo "$SEP"
curl -s -X POST "$BASE/auth/login" \
  -H "Content-Type: application/json" \
  -d '{"email":"maria@inkstudio.ar","password":"WrongPass1!"}' | jq .

# 6. Password sin mayuscula — 400 esperado
run "6. PASSWORD SIN MAYUSCULA — 400 esperado" \
  '{"email":"b@b.com","password":"mypass123","fullName":"Test","studioName":"Test Studio","studioSlug":"test-studio"}'

# 7. Password sin numero — 400 esperado
run "7. PASSWORD SIN NUMERO — 400 esperado" \
  '{"email":"b@b.com","password":"MyPassword","fullName":"Test","studioName":"Test Studio","studioSlug":"test-studio"}'

# 8. Slug con espacios — 400 esperado
run "8. SLUG INVALIDO (espacios) — 400 esperado" \
  '{"email":"b@b.com","password":"MyPass123!","fullName":"Test","studioName":"Test","studioSlug":"mi estudio"}'

# 9. Refresh con token del test 4
echo ""
echo "$SEP"
echo "  9. REFRESH — con refreshToken del login (copiar manualmente si se quiere probar)"
echo "$SEP"
REFRESH_TOKEN=$(curl -s -X POST "$BASE/auth/login" \
  -H "Content-Type: application/json" \
  -d '{"email":"maria@inkstudio.ar","password":"MyPass123!"}' | jq -r '.data.refreshToken')

curl -s -X POST "$BASE/auth/refresh" \
  -H "Content-Type: application/json" \
  -d "{\"refreshToken\":\"$REFRESH_TOKEN\"}" | jq .

echo ""
echo "$SEP"
echo "  DONE"
echo "$SEP"
