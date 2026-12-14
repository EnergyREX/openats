#!/usr/bin/env bash
# Interactive production deploy for OpenATS (docker-compose.yaml + Caddy).
set -euo pipefail
cd "$(dirname "$0")"

BACKEND_ENV=backend/.env
FRONTEND_ENV=frontend/.env
ROOT_ENV=.env

die() { echo "Error: $*" >&2; exit 1; }

# ask VAR "Question" [default]
ask() {
    local reply
    read -r -p "$2${3:+ [$3]}: " reply || die "input closed"
    reply=${reply:-${3:-}}
    [[ $reply != *"'"* ]] || die "single quotes are not allowed"
    printf -v "$1" '%s' "$reply"
}

ask_required() {
    while true; do
        ask "$@"
        [[ -n ${!1} ]] && return
        echo "This value is required."
    done
}

ask_secret() {
    local reply
    while true; do
        read -r -s -p "$2: " reply || die "input closed"
        echo
        [[ -n $reply && $reply != *"'"* ]] && break
        echo "Required, and without single quotes."
    done
    printf -v "$1" '%s' "$reply"
}

# yes_no "Question" y|n
yes_no() {
    local reply hint="y/N"
    [[ $2 == y ]] && hint="Y/n"
    read -r -p "$1 [$hint]: " reply || die "input closed"
    reply=${reply:-$2}
    [[ $reply =~ ^[YySs] ]]
}

# env_get FILE KEY -> value without surrounding spaces or quotes
env_get() {
    [[ -f $1 ]] || return 0
    sed -n "s/^$2[[:space:]]*=[[:space:]]*//p" "$1" | tail -n 1 |
        sed -e 's/[[:space:]]*$//' -e "s/^'\(.*\)'$/\1/" -e 's/^"\(.*\)"$/\1/'
}

random_hex() { od -An -N32 -tx1 /dev/urandom | tr -d ' \n'; }

command -v docker >/dev/null || die "Docker is not installed"
docker compose version >/dev/null 2>&1 || die "Docker Compose v2 is not installed"

echo "== OpenATS deploy =="

current_domain=$(env_get "$ROOT_ENV" DOMAIN)
ask_required DOMAIN "Domain pointing to this server" "$current_domain"
[[ $DOMAIN =~ ^[A-Za-z0-9.-]+$ ]] || die "write only the host name, without https://"

reuse=no
if [[ -f $BACKEND_ENV ]] && yes_no "Keep the current $BACKEND_ENV?" y; then
    reuse=yes
    AI_PROVIDER=$(env_get "$BACKEND_ENV" AI_PROVIDER)
    AI_VL_MODEL=$(env_get "$BACKEND_ENV" AI_VL_MODEL)
    AI_LLM_MODEL=$(env_get "$BACKEND_ENV" AI_LLM_MODEL)
    [[ -n $(env_get "$BACKEND_ENV" POSTGRES_PASSWORD) ]] ||
        die "$BACKEND_ENV has no POSTGRES_USER/POSTGRES_PASSWORD/POSTGRES_DB, needed in production"
else
    # The database password is fixed when the volume is first created, so keep it
    DB_USER=$(env_get "$BACKEND_ENV" POSTGRES_USER)
    DB_PASSWORD=$(env_get "$BACKEND_ENV" POSTGRES_PASSWORD)
    DB_NAME=$(env_get "$BACKEND_ENV" POSTGRES_DB)
    if [[ -z $DB_PASSWORD ]]; then
        project=$(basename "$PWD" | tr '[:upper:]' '[:lower:]' | tr -cd 'a-z0-9_-')
        if docker volume inspect "${project}_db_data" >/dev/null 2>&1; then
            die "a database volume already exists: restore its $BACKEND_ENV first"
        fi
    fi
    DB_USER=${DB_USER:-openats}
    DB_PASSWORD=${DB_PASSWORD:-$(random_hex)}
    DB_NAME=${DB_NAME:-openats}
    JWT_SECRET_KEY=$(env_get "$BACKEND_ENV" JWT_SECRET_KEY)
    COOKIE_SECRET_KEY=$(env_get "$BACKEND_ENV" COOKIE_SECRET_KEY)
    JWT_SECRET_KEY=${JWT_SECRET_KEY:-$(random_hex)}
    COOKIE_SECRET_KEY=${COOKIE_SECRET_KEY:-$(random_hex)}

    while true; do
        ask AI_PROVIDER "AI provider (xai, ollama, openai, google)" xai
        [[ $AI_PROVIDER =~ ^(xai|ollama|openai|google)$ ]] && break
    done
    AI_API_KEY= AI_VL_MODEL= AI_LLM_MODEL=
    [[ $AI_PROVIDER == ollama ]] || ask_secret AI_API_KEY "API key"
    case $AI_PROVIDER in
        openai|google)
            ask_required AI_VL_MODEL "Vision model (parses CVs)"
            ask_required AI_LLM_MODEL "Scoring model" "$AI_VL_MODEL" ;;
        ollama)
            ask AI_VL_MODEL "Vision model" qwen2.5vl:7b
            ask AI_LLM_MODEL "Scoring model" qwen2.5:7b ;;
    esac

    while true; do
        ask MAIL_PROVIDER "Mail (ses, smtp, none)" none
        [[ $MAIL_PROVIDER =~ ^(ses|smtp|none)$ ]] && break
    done
    MAIL_SENDER= AWS_ACCESS_KEY_ID= AWS_SECRET_ACCESS_KEY= AWS_REGION=
    SMTP_HOST= SMTP_PORT=587 SMTP_USER= SMTP_PASS=
    case $MAIL_PROVIDER in
        ses)
            ask_required MAIL_SENDER "Sender address"
            ask_required AWS_REGION "AWS region" eu-west-1
            ask_required AWS_ACCESS_KEY_ID "AWS access key ID"
            ask_secret AWS_SECRET_ACCESS_KEY "AWS secret access key" ;;
        smtp)
            ask_required MAIL_SENDER "Sender address"
            ask_required SMTP_HOST "SMTP host"
            ask_required SMTP_PORT "SMTP port" 587
            ask_required SMTP_USER "SMTP user"
            ask_secret SMTP_PASS "SMTP password" ;;
        none) MAIL_PROVIDER=smtp ;; # the app needs a provider to boot
    esac
fi

SEED=no
ADMIN_PASSWORD=
if yes_no "First deploy? Load roles, admin user and SAMPLE data" n; then
    SEED=yes
    while true; do
        ask_secret ADMIN_PASSWORD "Password for admin@openats.dev (min. 12 characters)"
        if (( ${#ADMIN_PASSWORD} < 12 )); then echo "Too short."; continue; fi
        ask_secret repeat "Repeat it"
        [[ $repeat == "$ADMIN_PASSWORD" ]] && break
        echo "They do not match."
    done
fi

echo
echo "Domain:       https://$DOMAIN"
echo "AI provider:  $AI_PROVIDER"
echo "Config:       $([[ $reuse == yes ]] && echo "keep current" || echo "write new $BACKEND_ENV")"
echo "Seed:         $SEED"
yes_no "Deploy now?" n || { echo "Cancelled, nothing was changed."; exit 0; }

umask 077
if [[ $reuse == no ]]; then
    [[ -f $BACKEND_ENV ]] && cp "$BACKEND_ENV" "$BACKEND_ENV.bak"
    {
        echo "API_PORT=6500"
        for key in JWT_SECRET_KEY COOKIE_SECRET_KEY AI_PROVIDER AI_API_KEY AI_VL_MODEL AI_LLM_MODEL \
                   MAIL_SENDER AWS_ACCESS_KEY_ID AWS_SECRET_ACCESS_KEY AWS_REGION \
                   SMTP_HOST SMTP_PORT SMTP_USER SMTP_PASS MAIL_PROVIDER DB_USER DB_PASSWORD; do
            printf "%s='%s'\n" "$key" "${!key}"
        done
        printf "CORS_ORIGIN='https://%s'\n" "$DOMAIN"
        printf "DB_DRIVER='postgres'\nDATABASE='%s'\n" "$DB_NAME"
        printf "POSTGRES_USER='%s'\nPOSTGRES_PASSWORD='%s'\nPOSTGRES_DB='%s'\n" "$DB_USER" "$DB_PASSWORD" "$DB_NAME"
    } > "$BACKEND_ENV"
elif [[ $(env_get "$BACKEND_ENV" CORS_ORIGIN) != *"https://$DOMAIN"* ]]; then
    echo "Warning: CORS_ORIGIN in $BACKEND_ENV does not include https://$DOMAIN"
fi

# NEXT_PUBLIC_* is baked into the frontend at build time
printf "BACKEND_URL='http://backend:6500'\nNEXT_PUBLIC_API_URL='https://%s'\n" "$DOMAIN" > "$FRONTEND_ENV"
{
    printf "DOMAIN=%s\n" "$DOMAIN"
    if [[ $AI_PROVIDER == ollama ]]; then echo "COMPOSE_PROFILES=ollama"; fi
} > "$ROOT_ENV"

docker compose up -d --build

if [[ $AI_PROVIDER == ollama ]]; then
    docker compose exec -T ollama ollama pull "${AI_VL_MODEL:-qwen2.5vl:7b}"
    docker compose exec -T ollama ollama pull "${AI_LLM_MODEL:-qwen2.5:7b}"
fi

echo "Waiting for the API..."
ready=no
for _ in $(seq 60); do
    if docker compose exec -T backend node -e "fetch('http://localhost:6500/api/v1/health').then(r=>process.exit(r.ok?0:1)).catch(()=>process.exit(1))" >/dev/null 2>&1; then
        ready=yes
        break
    fi
    sleep 2
done
[[ $ready == yes ]] || die "the API did not answer. Check: docker compose logs backend"

if [[ $SEED == yes ]]; then
    SEED_ADMIN_PASSWORD="$ADMIN_PASSWORD" docker compose exec -T -e SEED_ADMIN_PASSWORD backend npm run seed
    echo "If it said 'already seeded', the existing admin password was NOT changed."
fi

echo "Done: https://$DOMAIN"
