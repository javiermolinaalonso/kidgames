#!/bin/bash
# Descarga imágenes de animales desde Twemoji
# Uso: ./scripts/download-animal-images.sh

set -e

MANIFEST="/Users/javier/projects/primaria/data/resources/animals/manifest.json"
OUTPUT_DIR="/Users/javier/projects/primaria/data/resources/animals"
TWEMOJI_BASE="https://cdn.jsdelivr.net/gh/twitter/twemoji@14.0.2/assets/72x72"

echo "Descargando imágenes de animales desde Twemoji..."
echo ""

# Función para convertir emoji a codepoint usando Python (una sola vez)
get_downloads() {
python3 << 'PYTHON'
import json

manifest_path = "/Users/javier/projects/primaria/data/resources/animals/manifest.json"

with open(manifest_path, 'r') as f:
    manifest = json.load(f)

for animal_id, asset in manifest['assets'].items():
    emoji = asset.get('emoji', '')
    if not emoji:
        continue

    # Convertir emoji a codepoints (sin variation selector fe0f)
    codepoints = '-'.join(f'{ord(c):x}' for c in emoji if ord(c) > 255 and ord(c) != 0xfe0f)

    if codepoints:
        print(f"{animal_id}|{codepoints}")
PYTHON
}

# Descargar cada imagen con curl
downloaded=0
failed=0

while IFS='|' read -r animal_id codepoints; do
    output_file="${OUTPUT_DIR}/${animal_id}.png"

    if [ -f "$output_file" ]; then
        echo "✓ ${animal_id}.png (ya existe)"
        ((downloaded++))
        continue
    fi

    url="${TWEMOJI_BASE}/${codepoints}.png"

    if curl -sfL "$url" -o "$output_file" 2>/dev/null; then
        echo "✓ ${animal_id}.png descargado"
        ((downloaded++))
    else
        # Intentar sin guiones (emoji simple)
        simple_codepoint=$(echo "$codepoints" | cut -d'-' -f1)
        url_simple="${TWEMOJI_BASE}/${simple_codepoint}.png"

        if curl -sfL "$url_simple" -o "$output_file" 2>/dev/null; then
            echo "✓ ${animal_id}.png descargado (simple)"
            ((downloaded++))
        else
            echo "✗ ${animal_id}: no encontrado"
            ((failed++))
        fi
    fi
done < <(get_downloads)

echo ""
echo "Descargados: $downloaded"
echo "Fallidos: $failed"

# Actualizar manifest
echo ""
echo "Actualizando manifest..."

python3 << 'PYTHON'
import json
import os

manifest_path = "/Users/javier/projects/primaria/data/resources/animals/manifest.json"
output_dir = "/Users/javier/projects/primaria/data/resources/animals"

with open(manifest_path, 'r') as f:
    manifest = json.load(f)

updated = 0
for animal_id, asset in manifest['assets'].items():
    png_path = os.path.join(output_dir, f"{animal_id}.png")
    if os.path.exists(png_path) and asset['status'] != 'ready':
        asset['status'] = 'ready'
        updated += 1

with open(manifest_path, 'w') as f:
    json.dump(manifest, f, indent=2, ensure_ascii=False)

ready = sum(1 for a in manifest['assets'].values() if a['status'] == 'ready')
total = len(manifest['assets'])
print(f"✓ Manifest actualizado: {ready}/{total} imágenes listas")
PYTHON

echo ""
echo "Listo!"
