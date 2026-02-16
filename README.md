# SignFlow - E-Signature Platform

A modern, production-ready e-signature platform built with Next.js 14, TypeScript, and Tailwind CSS. Send agreements to clients for digital signatures with a beautiful, secure interface.

![SignFlow Dashboard](https://via.placeholder.com/800x400?text=SignFlow+Dashboard)

## Features

### Admin Dashboard
- **Dashboard Overview**: Statistics, recent activity, quick actions
- **Client Management**: Add, edit, delete clients with search and filter
- **Agreement Templates**: Create reusable templates with merge fields
- **Send Agreements**: Send agreements to clients via email
- **Agreement Tracking**: Track pending, signed, and expired agreements
- **Settings**: Profile, password, email templates, notifications

### Client Signature Interface
- **Three Signature Methods**: Draw, type, or upload signature
- **Mobile Responsive**: Works on all devices
- **Secure Token-Based Access**: Unique secure links for each agreement
- **PDF Generation**: Automatic signed PDF generation
- **Email Notifications**: Confirmation emails with download links

## Tech Stack

- **Framework**: Next.js 14 (App Router) with TypeScript
- **Frontend**: React 18, Tailwind CSS, shadcn/ui components
- **Backend**: Next.js API Routes (serverless)
- **Database**: PostgreSQL (Supabase/Neon) with Drizzle ORM
- **File Storage**: Cloudflare R2 (S3-compatible)
- **Email Service**: Resend API
- **Authentication**: NextAuth.js with credentials provider
- **PDF Generation**: pdf-lib
- **Signature Drawing**: Custom canvas component

## Quick Start

### Prerequisites

- Node.js 18+ 
- PostgreSQL database (Supabase or Neon recommended)
- Cloudflare R2 account (for file storage)
- Resend account (for email sending)

### Installation

1. **Clone the repository**
```bash
git clone https://github.com/yourusername/signflow.git
cd signflow
```

2. **Install dependencies**
```bash
npm install
```

3. **Set up environment variables**
```bash
cp .env.example .env.local
# Edit .env.local with your credentials
```

4. **Set up the database**
```bash
# Run database migrations
npm run db:push

# Or generate and run migrations
npm run db:generate
npm run db:migrate
```

5. **Create initial admin user**
```bash
# The first admin user will be created automatically on first login
# using the credentials from your environment variables
```

6. **Start the development server**
```bash
npm run dev
```

7. **Open your browser**
Navigate to `http://localhost:3000`

### Default Admin Login
- Username: `admin` (or from ADMIN_USERNAME env var)
- Password: `changeme123` (or from ADMIN_PASSWORD env var)

## Environment Variables

| Variable | Description | Required |
|----------|-------------|----------|
| `DATABASE_URL` | PostgreSQL connection string | Yes |
| `NEXTAUTH_URL` | Your app URL | Yes |
| `NEXTAUTH_SECRET` | Random secret for JWT | Yes |
| `RESEND_API_KEY` | Resend API key for emails | Yes |
| `FROM_EMAIL` | Default sender email | Yes |
| `R2_ENDPOINT` | Cloudflare R2 endpoint | Yes |
| `R2_ACCESS_KEY_ID` | R2 access key | Yes |
| `R2_SECRET_ACCESS_KEY` | R2 secret key | Yes |
| `R2_BUCKET_NAME` | R2 bucket name | Yes |
| `R2_PUBLIC_URL` | Public URL for R2 files | Yes |

## Database Schema

The application uses the following tables:

- **clients**: Store client information
- **templates**: Agreement templates with merge fields
- **agreements**: Sent agreements with signature data
- **admin_users**: Admin user accounts
- **activity_logs**: Audit trail of actions

## Deployment

### Deploy to Cloudflare Pages

1. **Build the application**
```bash
npm run build
```

2. **Deploy to Cloudflare Pages**
- Connect your GitHub repository to Cloudflare Pages
- Set build command: `npm run build`
- Set output directory: `dist`
- Add all environment variables in the Cloudflare dashboard

3. **Configure D1 Database (optional)**
If using Cloudflare D1 instead of PostgreSQL:
- Create a D1 database in Cloudflare dashboard
- Update the database configuration in `src/lib/db/index.ts`

### Deploy to Vercel

1. **Import your repository to Vercel**
2. **Set environment variables** in Vercel dashboard
3. **Deploy**

## API Endpoints

### Authentication
- `POST /api/auth/login` - Admin login
- `POST /api/auth/logout` - Admin logout

### Clients
- `GET /api/clients` - List all clients
- `POST /api/clients` - Create new client
- `GET /api/clients/:id` - Get client details
- `PUT /api/clients/:id` - Update client
- `DELETE /api/clients/:id` - Delete client

### Templates
- `GET /api/templates` - List all templates
- `POST /api/templates` - Create new template
- `GET /api/templates/:id` - Get template details
- `PUT /api/templates/:id` - Update template
- `DELETE /api/templates/:id` - Delete template

### Agreements
- `GET /api/agreements` - List all agreements
- `POST /api/agreements/send` - Send agreement to client
- `GET /api/agreements/:token` - Get agreement by token (public)
- `POST /api/agreements/:token/sign` - Submit signature (public)

### Dashboard
- `GET /api/dashboard/stats` - Get dashboard statistics

## Merge Fields

Use these merge fields in your templates:

| Field | Description |
|-------|-------------|
| `{{client_name}}` | Client's full name |
| `{{client_email}}` | Client's email address |
| `{{company_name}}` | Client's company name |
| `{{date}}` | Current date |
| `{{agreement_id}}` | Unique agreement ID |

## Signature Methods

1. **Draw Signature**: Use mouse or touch to draw
2. **Type Signature**: Type your name in elegant fonts
3. **Upload Signature**: Upload an image file (PNG/JPG)

## Security Features

- Unique secure tokens for each agreement
- Token expiration (30 days default)
- Password hashing with bcrypt
- Session-based authentication
- Input validation and sanitization
- CORS configuration
- HTTPS only in production

## Customization

### Colors
Edit `tailwind.config.ts` to customize the color scheme:

```typescript
colors: {
  primary: {
    DEFAULT: "#3B82F6",
    foreground: "#FFFFFF",
  },
  // ...
}
```

### Email Templates
Edit email templates in `src/lib/email/resend.ts`:
- `generateAgreementInvitationEmail`
- `generateSignatureConfirmationEmail`
- `generateReminderEmail`

### Logo
Upload your company logo in Settings or set `R2_PUBLIC_URL` with your logo path.

## Troubleshooting

### Database Connection Issues
- Verify `DATABASE_URL` is correct
- Ensure database is accessible from your deployment environment
- Check SSL mode settings

### Email Not Sending
- Verify `RESEND_API_KEY` is valid
- Check `FROM_EMAIL` is verified in Resend
- Review server logs for errors

### File Upload Issues
- Verify R2 credentials are correct
- Check bucket permissions and CORS settings
- Ensure `R2_PUBLIC_URL` is set correctly

## License

MIT License - feel free to use this project for personal or commercial purposes.

## Support

For issues and feature requests, please open an issue on GitHub.

---

Built with ❤️ using Next.js, Tailwind CSS, and shadcn/ui
