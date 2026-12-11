#!/bin/sh
# Scribble Wizards updater (Mac / Linux): run "sh mettre-a-jour.sh" in the game folder.
# Downloads the latest release from GitHub and copies it over the game files in this folder.
# The player's progress, spells and settings are kept by the browser, not in these files, so they stay.
set -e
REPO="Trilord1234/ScribbleWizards"
cd "$(dirname "$0")"
echo ""
echo "  Scribble Wizards - mise à jour"
echo ""
JSON=$(curl -fsSL -H "User-Agent: ScribbleWizards-updater" "https://api.github.com/repos/$REPO/releases/latest") || { echo "  Impossible de joindre GitHub. Vérifie ta connexion internet."; exit 1; }
TAG=$(printf '%s' "$JSON" | sed -n 's/.*"tag_name"[[:space:]]*:[[:space:]]*"\([^"]*\)".*/\1/p' | head -n 1)
[ -n "$TAG" ] || { echo "  Aucune version trouvée."; exit 1; }
LATEST=${TAG#v}
CURRENT=""
[ -f version.txt ] && CURRENT=$(tr -d ' \r\n' < version.txt)
echo "  Version installée : $CURRENT"
echo "  Dernière version  : $LATEST"
if [ "$CURRENT" = "$LATEST" ]; then echo ""; echo "  Tu as déjà la dernière version !"; exit 0; fi
TMP=$(mktemp -d)
trap 'rm -rf "$TMP"' EXIT
echo ""
echo "  Téléchargement..."
curl -fsSL -o "$TMP/game.zip" "https://github.com/$REPO/archive/refs/tags/$TAG.zip"
echo "  Installation..."
unzip -q "$TMP/game.zip" -d "$TMP/x"
SRC=$(find "$TMP/x" -mindepth 1 -maxdepth 1 -type d | head -n 1)
[ -f "$SRC/index.html" ] || { echo "  Archive inattendue, rien n'a été changé."; exit 1; }
cp -R "$SRC"/. .
echo ""
echo "  C'est fait ! Scribble Wizards $LATEST est installé."
echo "  Ta progression est gardée. Rouvre index.html pour jouer."
