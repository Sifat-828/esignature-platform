// Simple seed script that can be run with Node.js
const { drizzle } = require("drizzle-orm/postgres-js");
const postgres = require("postgres");
const bcrypt = require("bcryptjs");

const connectionString = process.env.DATABASE_URL;

if (!connectionString) {
  console.error("DATABASE_URL environment variable is required");
  process.exit(1);
}

const queryClient = postgres(connectionString);
const db = drizzle(queryClient);

async function seed() {
  console.log("Seeding database...\n");

  const adminPassword = await bcrypt.hash(process.env.ADMIN_PASSWORD || "changeme123", 10);

  try {
    // Create admin user
    await db.execute(`
      INSERT INTO admin_users (username, password_hash, email, name, company_name, default_email_subject, created_at, updated_at)
      VALUES ($1, $2, $3, $4, $5, $6, NOW(), NOW())
      ON CONFLICT (username) DO NOTHING
    `, [
      process.env.ADMIN_USERNAME || "admin",
      adminPassword,
      process.env.ADMIN_EMAIL || "admin@example.com",
      "Admin User",
      "Your Company",
      "Please sign your agreement"
    ]);
    console.log("✓ Admin user created");

    // Create sample clients
    await db.execute(`
      INSERT INTO clients (name, email, phone, company, notes, created_at, updated_at)
      VALUES 
        ('John Smith', 'john.smith@example.com', '+1 (555) 123-4567', 'Acme Corporation', 'Key client for Q4', NOW(), NOW()),
        ('Sarah Johnson', 'sarah.j@example.com', '+1 (555) 987-6543', 'TechStart Inc', 'New prospect', NOW(), NOW()),
        ('Michael Chen', 'm.chen@example.com', '+1 (555) 456-7890', 'Global Solutions', NULL, NOW(), NOW())
      ON CONFLICT (email) DO NOTHING
    `);
    console.log("✓ Sample clients created");

    // Create sample templates
    await db.execute(`
      INSERT INTO templates (name, category, content, created_at, updated_at)
      VALUES 
        ('Service Agreement', 'Legal', '<h2>SERVICE AGREEMENT</h2><p>This Service Agreement is entered into on {{date}} between Service Provider and {{client_name}} ({{client_email}}).</p><h3>1. SERVICES</h3><p>The Service Provider agrees to provide professional services to the Client.</p><h3>2. PAYMENT</h3><p>Payment is due within 30 days of invoice.</p><p>Agreement ID: {{agreement_id}}</p>', NOW(), NOW()),
        ('Non-Disclosure Agreement', 'Legal', '<h2>NON-DISCLOSURE AGREEMENT</h2><p>This NDA is entered into on {{date}} between Your Company and {{client_name}} ({{company_name}}).</p><h3>1. CONFIDENTIALITY</h3><p>Both parties agree to maintain confidentiality of all proprietary information.</p><p>Agreement ID: {{agreement_id}}</p>', NOW(), NOW()),
        ('Consulting Contract', 'Business', '<h2>CONSULTING CONTRACT</h2><p>This contract is made on {{date}} between Consultant and {{client_name}} ({{company_name}}).</p><h3>1. SCOPE</h3><p>Consultant will provide professional services as agreed.</p><p>Agreement ID: {{agreement_id}}</p>', NOW(), NOW())
      ON CONFLICT DO NOTHING
    `);
    console.log("✓ Sample templates created");

    console.log("\n✅ Seeding completed!");
    console.log("\nDefault login credentials:");
    console.log(`  Username: ${process.env.ADMIN_USERNAME || "admin"}`);
    console.log(`  Password: ${process.env.ADMIN_PASSWORD || "changeme123"}`);

  } catch (error) {
    console.error("Error seeding database:", error);
  } finally {
    await queryClient.end();
  }
}

seed();
