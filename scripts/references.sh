#!/usr/bin/env bash

# Setup script for .references/ directory
# Clones or updates all external reference repositories needed for development

set -e

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
PROJECT_ROOT="$(dirname "$SCRIPT_DIR")"
REFERENCES_DIR="$PROJECT_ROOT/.references"

echo "Setting up .references/ directory..."

# Create .references directory if it doesn't exist
mkdir -p "$REFERENCES_DIR"

cd "$REFERENCES_DIR"

# Clone or update TanStack Router
if [ ! -d "router" ]; then
  echo "Cloning TanStack Router..."
  git clone --depth 1 https://github.com/TanStack/router.git
else
  echo "Pulling TanStack Router updates..."
  cd router && git pull && cd ..
fi

# Clone or update etiket (QR/barcode library)
if [ ! -d "etiket" ]; then
  echo "Cloning etiket..."
  git clone --depth 1 https://github.com/productdevbook/etiket.git
else
  echo "Pulling etiket updates..."
  cd etiket && git pull && cd ..
fi

echo ""
echo "Repositories:"
ls -1 "$REFERENCES_DIR"
