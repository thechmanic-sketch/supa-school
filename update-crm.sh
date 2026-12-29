#!/bin/sh
# Copies the newest Lwazi Connect screens into this demo.
# Use: sh update-crm.sh "path/to/LwaziConnect"
# The demo's own files (portal/index.html and portal/demo/) are never touched.
set -e
from="${1:?Give the path to the LwaziConnect folder}"; to="$(dirname "$0")/portal"
mkdir -p "$to/css" "$to/fonts" "$to/images" "$to/js/app"
cp "$from/css/app.css" "$to/css/"
cp "$from"/fonts/* "$to/fonts/"
cp "$from"/js/app/*.js "$to/js/app/"
cp "$from/images/classroom.png" "$from/images/logo-icon.png" "$to/images/"
echo "Lwazi Connect updated in portal/"
