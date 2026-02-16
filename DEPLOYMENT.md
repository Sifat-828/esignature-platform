# Deployment Guide

This guide covers deploying the SignFlow e-signature platform to various platforms.

## Prerequisites

Before deploying, ensure you have:

1. A PostgreSQL database (Supabase or Neon recommended)
2. A Cloudflare R2 bucket for file storage
3. A Resend account for email sending
4. Node.js 18+ installed locally

## Environment Setup

Create a `.env.local` file with all required variables:

```bash
# Database
DATABASE_URL="postgresql://..."

# Auth
NEXTAUTH_URL="https://your-domain.com"
NEXTAUTH_SECRET="your-secret-key"

# Email
RESEND_API_KEY="re_..."
FROM_EMAIL="noreply@yourdomain.com"

# Storage
R2_ENDPOINT="https://..."
R2_ACCESS_KEY_ID="..."
R2_SECRET_ACCESS_KEY="..."
R2_BUCKET_NAME="esignature-files"
R2_PUBLIC_URL="https://..."
```

## Option 1: Deploy to Vercel (Recommended)

### Step 1: Prepare Your Repository

```bash
# Initialize git if not already done
git init
git add .
git commit -m "Initial commit"

# Push to GitHub
git remote add origin https://github.com/yourusername/signflow.git
git push -u origin main
```

### Step 2: Deploy to Vercel

1. Go to [vercel.com](https://vercel.com) and sign in
2. Click "Add New Project"
3. Import your GitHub repository
4. Configure the project:
   - **Framework Preset**: Next.js
   - **Build Command**: `npm run build`
   - **Output Directory**: `dist`
5. Add all environment variables from `.env.local`
6. Click "Deploy"

### Step 3: Configure Database

Run the database migrations:

```bash
# Set your DATABASE_URL locally
export DATABASE_URL="your-database-url"

# Push schema to database
npm run db:push

# Seed with initial data
npm run db:seed
```

## Option 2: Deploy to Cloudflare Pages

### Step 1: Build Configuration

Update `next.config.mjs`:

```javascript
const nextConfig = {
  output: 'export',
  distDir: 'dist',
  images: {
    unoptimized: true,
  },
};
```

### Step 2: Create Cloudflare Pages Project

1. Go to [dash.cloudflare.com](https://dash.cloudflare.com)
2. Navigate to "Pages" → "Create a project"
3. Connect your GitHub repository
4. Configure build settings:
   - **Build command**: `npm run build`
   - **Build output directory**: `dist`
5. Add environment variables
6. Deploy

### Step 3: Configure R2 Storage

1. Go to "R2" in Cloudflare dashboard
2. Create a new bucket named `esignature-files`
3. Configure CORS:
   - Allowed Origins: `https://your-domain.pages.dev`
   - Allowed Methods: `GET, PUT, POST, DELETE`
   - Allowed Headers: `*`
4. Create R2 API tokens with read/write access
5. Update environment variables with R2 credentials

### Step 4: Configure D1 Database (Optional)

If using Cloudflare D1 instead of PostgreSQL:

1. Go to "D1" in Cloudflare dashboard
2. Create a new database
3. Bind the database to your Pages project
4. Update `src/lib/db/index.ts` to use D1

## Option 3: Self-Hosted (Docker)

### Dockerfile

Create a `Dockerfile`:

```dockerfile
FROM node:18-alpine

WORKDIR /app

COPY package*.json ./
RUN npm ci

COPY . .
RUN npm run build

EXPOSE 3000

CMD ["npm", "start"]
```

### Docker Compose

Create a `docker-compose.yml`:

```yaml
version: '3.8'

services:
  app:
    build: .
    ports:
      - "3000:3000"
    environment:
      - DATABASE_URL=${DATABASE_URL}
      - NEXTAUTH_URL=${NEXTAUTH_URL}
      - NEXTAUTH_SECRET=${NEXTAUTH_SECRET}
      - RESEND_API_KEY=${RESEND_API_KEY}
      - R2_ENDPOINT=${R2_ENDPOINT}
      - R2_ACCESS_KEY_ID=${R2_ACCESS_KEY_ID}
      - R2_SECRET_ACCESS_KEY=${R2_SECRET_ACCESS_KEY}
      - R2_BUCKET_NAME=${R2_BUCKET_NAME}
      - R2_PUBLIC_URL=${R2_PUBLIC_URL}
```

### Deploy

```bash
# Build and run
docker-compose up -d

# View logs
docker-compose logs -f
```

## Post-Deployment Steps

### 1. Initialize Database

```bash
# Run migrations
npm run db:push

# Seed initial data
node scripts/seed.js
```

### 2. Verify Email Configuration

1. Verify your domain in Resend dashboard
2. Send a test email:
```bash
curl -X POST https://api.resend.com/emails \
  -H "Authorization: Bearer $RESEND_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{
    "from": "onboarding@resend.dev",
    "to": "your@email.com",
    "subject": "Test",
    "html": "<p>Test email</p>"
  }'
```

### 3. Test File Upload

1. Upload a test file to R2
2. Verify public access URL works
3. Check CORS configuration

### 4. First Login

1. Navigate to your deployed app
2. Go to `/login`
3. Login with default credentials:
   - Username: `admin`
   - Password: `changeme123`
4. Change password immediately in Settings

## Troubleshooting

### Build Failures

```bash
# Clear cache and rebuild
rm -rf .next dist node_modules
npm install
npm run build
```

### Database Connection Issues

1. Verify `DATABASE_URL` format:
   ```
   postgresql://user:password@host:port/database?sslmode=require
   ```
2. Check database firewall rules
3. Test connection:
   ```bash
   psql $DATABASE_URL -c "SELECT 1"
   ```

### Email Not Sending

1. Check Resend API key is valid
2. Verify sender domain is verified
3. Check spam folders
4. Review server logs

### File Upload Issues

1. Verify R2 credentials
2. Check bucket permissions
3. Verify CORS configuration
4. Test with AWS CLI:
   ```bash
   aws s3 ls s3://your-bucket --endpoint-url=$R2_ENDPOINT
   ```

## Security Checklist

- [ ] Change default admin password
- [ ] Use strong NEXTAUTH_SECRET
- [ ] Enable HTTPS only
- [ ] Configure CORS properly
- [ ] Set up rate limiting
- [ ] Enable database SSL
- [ ] Rotate API keys regularly
- [ ] Set up monitoring and alerts

## Monitoring

### Recommended Tools

- **Vercel Analytics**: Built-in performance monitoring
- **Sentry**: Error tracking
- **LogRocket**: Session replay
- **UptimeRobot**: Uptime monitoring

### Health Check Endpoint

Add to `src/app/api/health/route.ts`:

```typescript
import { NextResponse } from "next/server";

export async function GET() {
  return NextResponse.json({
    status: "healthy",
    timestamp: new Date().toISOString(),
  });
}
```

## Updates

To update your deployment:

```bash
# Pull latest changes
git pull origin main

# Install new dependencies
npm install

# Run migrations
npm run db:migrate

# Rebuild and redeploy
npm run build
# Or push to trigger CI/CD
```

## Support

For deployment issues:
1. Check application logs
2. Review environment variables
3. Verify third-party service status
4. Open an issue on GitHub
