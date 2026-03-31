#!/bin/bash
# Setup local development environment for Neon PostgreSQL

echo "=== Smart Bundle Upsell - Local Development Setup ==="
echo ""
echo "To set up local development with PostgreSQL, you need your Neon connection string."
echo ""
echo "Steps:"
echo "1. Go to https://console.neon.tech/app/projects"
echo "2. Select your project"
echo "3. Click 'Connection Details' (top right)"
echo "4. Copy the 'Connection string' (starts with postgresql://)"
echo "5. Paste it below:"
echo ""

read -p "Enter your Neon PostgreSQL connection string: " DB_URL

if [ -z "$DB_URL" ]; then
  echo "Error: No connection string provided"
  exit 1
fi

# Write to .env.local
cat > .env.local << EOF
# Neon PostgreSQL connection for local development
DATABASE_URL="$DB_URL"
EOF

echo ""
echo "✓ .env.local created successfully!"
echo ""
echo "You can now run: npm run dev"
