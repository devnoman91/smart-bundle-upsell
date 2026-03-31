# Local Development Setup

## Database Configuration

Your application uses **PostgreSQL** via Neon in production (Fly.io), and needs the same for local development.

### Quick Setup

1. **Get your Neon connection string:**
   - Visit: https://console.neon.tech/app/projects
   - Click on your project
   - Click "Connection Details" (top-right)
   - Copy the full "Connection string" (looks like: `postgresql://user:password@host/database`)

2. **Create `.env.local` file** in the project root:
   ```
   DATABASE_URL="postgresql://neondb_owner:YOUR_PASSWORD@YOUR_HOST.neon.tech/neondb"
   ```

   Replace `YOUR_PASSWORD` and `YOUR_HOST` with values from step 1.

3. **Run local development:**
   ```bash
   npm run dev
   ```

## Why PostgreSQL?

- **Production (Fly.io)**: Uses Neon PostgreSQL
- **Local development**: Must use the same database for feature parity
- Fly.io automatically injects `DATABASE_URL` secret when deployed
- Local `.env.local` provides `DATABASE_URL` for `npm run dev`

## Troubleshooting

**Error: "Environment variable not found: DATABASE_URL"**
→ `.env.local` is missing or doesn't have `DATABASE_URL` set

**Error: "password authentication failed"**
→ Check your password is correct in the connection string (encode special chars if needed)

**Error: "connection refused"**
→ Check the host in your connection string matches your Neon project
