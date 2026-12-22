#!/usr/bin/env bash
# Portfolio release menu: one keypress per task.
# Run with:  npm run menu   (or  ./scripts/portfolio.sh)
set -uo pipefail

ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
cd "$ROOT" || exit 1

LIVE_URL="https://singh-hempreet.web.app"
PROJECT_ID="$(sed -n 's/.*"default": *"\([^"]*\)".*/\1/p' .firebaserc | head -1)"

if [ -t 1 ]; then
  B=$'\e[1m'; D=$'\e[2m'; R=$'\e[31m'; G=$'\e[32m'; Y=$'\e[33m'; C=$'\e[36m'; N=$'\e[0m'
else
  B=""; D=""; R=""; G=""; Y=""; C=""; N=""
fi

say()  { printf '%s\n' "${C}▸${N} $*"; }
ok()   { printf '%s\n' "${G}✔${N} $*"; }
warn() { printf '%s\n' "${Y}!${N} $*"; }
fail() { printf '%s\n' "${R}✖${N} $*"; }

confirm() { # confirm "Question?"  → returns 0 on y/Y
  local ans
  read -r -p "$1 [y/N] " ans
  [[ "$ans" == [yY] || "$ans" == [yY][eE][sS] ]]
}

pause() { printf '\n%s' "${D}Press any key to return to the menu…${N}"; read -r -s -n 1; }

need() {
  command -v "$1" >/dev/null 2>&1 || { fail "'$1' is not installed. $2"; return 1; }
}

check_firebase() {
  need firebase "Install with: npm i -g firebase-tools" || return 1
  local who
  who="$(firebase login:list 2>/dev/null | sed -n 's/.*Logged in as //p' | head -1)"
  if [ -z "$who" ]; then
    fail "Firebase CLI is not logged in. Run: firebase login"
    return 1
  fi
  say "Firebase account: ${B}${who}${N}  project: ${B}${PROJECT_ID}${N}"
}

do_build() {
  say "Building production bundle (prerendered)…"
  if npm run build; then ok "Build finished → dist/my-portfolio/browser"; else fail "Build failed."; return 1; fi
}

# Warn when Firestore and src/content differ, so a deploy never ships stale content.
check_content() {
  [ -f scripts/content-pull.mjs ] || return 0
  say "Checking content sync (Firestore ↔ src/content)…"
  node scripts/content-pull.mjs --check && return 0
  confirm "Content is out of sync. Deploy anyway?"
}

notify_search_engines() {
  [ -f scripts/indexnow.mjs ] && node scripts/indexnow.mjs || warn "IndexNow ping failed (harmless; Bing will still crawl)."
}

do_commit_push() {
  need git "" || return 1
  local branch msg
  branch="$(git rev-parse --abbrev-ref HEAD)"
  if [ -z "$(git status --porcelain)" ]; then
    ok "Nothing to commit on '${branch}'."
  else
    say "Changes on '${branch}':"
    git status --short
    echo
    read -r -p "Commit message (empty = cancel): " msg
    [ -z "$msg" ] && { warn "Cancelled."; return 1; }
    git add -A && git commit -m "$msg" || { fail "Commit failed."; return 1; }
    ok "Committed."
  fi
  if [ -n "$(git log '@{u}..' 2>/dev/null)" ] || ! git rev-parse '@{u}' >/dev/null 2>&1; then
    say "Pushing '${branch}' to origin…"
    git push -u origin "$branch" && ok "Pushed." || { fail "Push failed."; return 1; }
  else
    ok "Already up to date with origin."
  fi
}

do_deploy() { # do_deploy <firebase --only targets> [skip-build]
  local only="$1"
  check_firebase || return 1
  if [[ "$only" == *hosting* && "${2:-}" != "skip-build" ]]; then check_content || return 1; do_build || return 1; fi
  say "Deploying (${only}) to ${PROJECT_ID}…"
  if firebase deploy --only "$only" --project "$PROJECT_ID"; then
    ok "Deployed. Live at ${B}${LIVE_URL}${N}"
    [[ "$only" == *hosting* ]] && notify_search_engines
  else
    fail "Deploy failed."; return 1
  fi
}

do_preview() {
  check_firebase || return 1
  do_build || return 1
  say "Deploying to a temporary preview URL (expires in 7 days, live site untouched)…"
  firebase hosting:channel:deploy preview --expires 7d --project "$PROJECT_ID"
}

do_full_release() {
  say "Full release = content check → build → commit & push → deploy hosting + Firestore rules"
  check_content || return 1
  do_build || return 1
  do_commit_push || return 1
  local only="hosting"
  [ -f firestore.rules ] && only="hosting,firestore:rules"
  do_deploy "$only" skip-build
}

do_content() { # do_content pull|push
  local script="scripts/content-$1.mjs"
  [ -f "$script" ] || { warn "$script does not exist yet."; return 1; }
  if [ "$1" = "push" ]; then
    warn "Firestore will be made to match src/content/*.json exactly (extra documents are deleted)."
    confirm "Continue?" || return 1
  fi
  node "$script"
}

do_search_console() {
  cat <<EOT
  Google Search Console (free) — full guide: docs/setup/3-google-and-bing.md
   1. Open https://search.google.com/search-console and sign in.
   2. Add property → "URL prefix" → ${LIVE_URL}/ → Continue.
   3. Choose "HTML tag" and copy the <meta …> tag.
EOT
  local code
  read -r -p "  Paste the tag (or code) here, empty = cancel: " code
  [ -z "$code" ] && { warn "Cancelled."; return 1; }
  node scripts/search-console.mjs "$code" || return 1
  if confirm "Deploy the website now so Google can see the tag?"; then
    do_deploy hosting || return 1
    ok "Now click VERIFY in Search Console, then: Sitemaps → enter sitemap.xml → Submit,"
    ok "and URL inspection → ${LIVE_URL}/ → Request indexing."
  fi
}

do_status() {
  say "Branch: $(git rev-parse --abbrev-ref HEAD)   Last commit: $(git log -1 --format='%h %s (%cr)')"
  git status --short | head -20
  local lm
  lm="$(curl -sI "$LIVE_URL" | sed -n 's/^last-modified: //Ip' | tr -d '\r')"
  say "Live site last deployed: ${B}${lm:-unknown}${N}  (${LIVE_URL})"
}

menu() {
  clear
  cat <<EOF
${B}  Hempreet Singh — Portfolio${N}  ${D}(${PROJECT_ID})${N}
  ─────────────────────────────────────────────
   ${C}1${N}  Run locally             ${D}ng serve → http://localhost:4200${N}
   ${C}2${N}  Production build        ${D}build only${N}
   ${C}3${N}  Commit & push           ${D}git add, commit, push current branch${N}
   ${C}4${N}  Deploy website          ${D}build + deploy hosting${N}
   ${C}5${N}  Deploy Firestore rules  ${D}firestore.rules → Firebase${N}
   ${C}6${N}  ${B}Full release${N}            ${D}build → commit & push → deploy all${N}
   ${C}7${N}  Preview deploy          ${D}temporary URL, live site untouched${N}
   ${C}8${N}  Pull content            ${D}Firestore → src/content/*.json${N}
   ${C}9${N}  Push content            ${D}src/content/*.json → Firestore${N}
   ${C}a${N}  ${B}Content admin${N}           ${D}edit portfolio data in the browser (Firestore + repo)${N}
   ${C}g${N}  Google Search Console   ${D}add verification tag + deploy${N}
   ${C}i${N}  Ping Bing (IndexNow)    ${D}ask Bing to re-crawl now${N}
   ${C}c${N}  Share card              ${D}re-create the LinkedIn/WhatsApp preview image${N}
   ${C}s${N}  Status                  ${D}git + last deploy time${N}
   ${C}o${N}  Open live site
   ${C}q${N}  Quit
EOF
  printf '\n  Choose: '
}

while true; do
  menu
  read -r -s -n 1 key
  echo "$key"; echo
  case "$key" in
    1) npm start ;;
    2) do_build; pause ;;
    3) do_commit_push; pause ;;
    4) confirm "Deploy the website to ${LIVE_URL}?" && do_deploy hosting; pause ;;
    5) if [ -f firestore.rules ]; then confirm "Deploy Firestore security rules?" && do_deploy firestore:rules; else warn "No firestore.rules file."; fi; pause ;;
    6) confirm "Run a full release to ${LIVE_URL}?" && do_full_release; pause ;;
    7) do_preview; pause ;;
    8) do_content pull; pause ;;
    9) do_content push; pause ;;
    a|A) npm run admin ;;
    g|G) do_search_console; pause ;;
    i|I) notify_search_engines; pause ;;
    c|C) node scripts/og-image.mjs; pause ;;
    s|S) do_status; pause ;;
    o|O) open "$LIVE_URL" 2>/dev/null || xdg-open "$LIVE_URL"; ;;
    q|Q) echo "Bye!"; exit 0 ;;
    *) ;;
  esac
done
