#!/bin/bash
# Uso: scripts/fetch-emoji.sh <categoria> <id> <emoji>
# Descarga el PNG de Twemoji a data/resources/<categoria>/<id>.png y lo registra en el manifest.
set -e
cd "$(dirname "$0")/.."
CAT="$1"; ID="$2"; EMOJI="$3"
[ -n "$CAT" ] && [ -n "$ID" ] && [ -n "$EMOJI" ] || { echo "uso: $0 <categoria> <id> <emoji>"; exit 2; }
DIR="data/resources/$CAT"; OUT="$DIR/$ID.png"
mkdir -p "$DIR"
[ -f "$OUT" ] && { echo "exists $CAT/$ID"; exit 0; }
CODE=$(python3 -c "import sys; print('-'.join(format(ord(c),'x') for c in sys.argv[1] if ord(c)!=0xFE0F))" "$EMOJI")
curl -sSf -o "$OUT" "https://cdn.jsdelivr.net/gh/twitter/twemoji@14/assets/72x72/$CODE.png" || { rm -f "$OUT"; echo "FAIL $CAT/$ID ($CODE no existe en Twemoji 14)"; exit 1; }
[ "$(head -c 4 "$OUT" | tail -c 3)" = "PNG" ] || { rm -f "$OUT"; echo "FAIL $CAT/$ID (no es PNG)"; exit 1; }
LOCK=/tmp/fetch-emoji.lock; until mkdir "$LOCK" 2>/dev/null; do sleep 0.1; done; trap 'rmdir "$LOCK"' EXIT
python3 - "$DIR/manifest.json" "$CAT" "$ID" "$EMOJI" << 'PY'
import json, os, sys
path, cat, id_, emoji = sys.argv[1:5]
m = json.load(open(path)) if os.path.exists(path) else {"version": "1.0", "basePath": f"/data/resources/{cat}/", "format": "png", "size": "72x72", "fallback": "none", "assets": {}}
m["assets"][id_] = {"emoji": emoji, "status": "ready"}
json.dump(m, open(path, "w"), ensure_ascii=False, indent=2); open(path, "a").write("\n")
PY
echo "ok $CAT/$ID"
