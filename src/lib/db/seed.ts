import { db } from "./index";
import { clients, templates, adminUsers } from "./schema";
import bcrypt from "bcryptjs";

async function seed() {
  console.log("Seeding database...");

  // Create admin user
  const adminPassword = await bcrypt.hash(process.env.ADMIN_PASSWORD || "changeme123", 10);
  
  try {
    await db.insert(adminUsers).values({
      username: process.env.ADMIN_USERNAME || "admin",
      passwordHash: adminPassword,
      email: process.env.ADMIN_EMAIL || "admin@example.com",
      name: "Admin User",
      companyName: "Your Company",
      defaultEmailSubject: "Please sign your agreement",
      defaultEmailBody: "You have been sent an agreement to review and sign electronically.",
      createdAt: new Date(),
      updatedAt: new Date(),
    });
    console.log("✓ Admin user created");
  } catch (error) {
    console.log("Admin user may already exist");
  }

  // Create sample clients
  try {
    await db.insert(clients).values([
      {
        name: "John Smith",
        email: "john.smith@example.com",
        phone: "+1 (555) 123-4567",
        company: "Acme Corporation",
        notes: "Key client for Q4",
        createdAt: new Date(),
        updatedAt: new Date(),
      },
      {
        name: "Sarah Johnson",
        email: "sarah.j@example.com",
        phone: "+1 (555) 987-6543",
        company: "TechStart Inc",
        notes: "New prospect",
        createdAt: new Date(),
        updatedAt: new Date(),
      },
      {
        name: "Michael Chen",
        email: "m.chen@example.com",
        phone: "+1 (555) 456-7890",
        company: "Global Solutions",
        createdAt: new Date(),
        updatedAt: new Date(),
      },
    ]);
    console.log("✓ Sample clients created");
  } catch (error) {
    console.log("Sample clients may already exist");
  }

  // Create sample templates
  try {
    await db.insert(templates).values([
      {
        name: "Service Agreement",
        category: "Legal",
        content: `<h2>SERVICE AGREEMENT</h2>

<p>This Service Agreement ("Agreement") is entered into on {{date}} between:</p>

<p><strong>Service Provider:</strong> Your Company<br>
<strong>Client:</strong> {{client_name}} ({{client_email}})</p>

<h3>1. SERVICES</h3>
<p>The Service Provider agrees to provide the following services to the Client:</p>
<ul>
  <li>Professional consulting services</li>
  <li>Project management</li>
  <li>Technical support</li>
</ul>

<h3>2. PAYMENT TERMS</h3>
<p>Payment is due within 30 days of invoice date. Late payments subject to 1.5% monthly service charge.</p>

<h3>3. TERM</h3>
<p>This Agreement shall commence on {{date}} and continue for a period of 12 months.</p>

<h3>4. SIGNATURES</h3>
<p>By signing below, both parties agree to the terms and conditions outlined in this Agreement.</p>

<p>Agreement ID: {{agreement_id}}</p>`,
        createdAt: new Date(),
        updatedAt: new Date(),
      },
      {
        name: "Non-Disclosure Agreement",
        category: "Legal",
        content: `<h2>NON-DISCLOSURE AGREEMENT</h2>

<p>This Non-Disclosure Agreement ("NDA") is entered into on {{date}} between:</p>

<p><strong>Disclosing Party:</strong> Your Company<br>
<strong>Receiving Party:</strong> {{client_name}} ({{company_name}})</p>

<h3>1. DEFINITION OF CONFIDENTIAL INFORMATION</h3>
<p>Confidential Information means any and all non-public, proprietary, or confidential information disclosed by either party.</p>

<h3>2. OBLIGATIONS OF RECEIVING PARTY</h3>
<p>The Receiving Party agrees to:</p>
<ul>
  <li>Maintain all Confidential Information in strict confidence</li>
  <li>Not disclose Confidential Information to any third parties</li>
  <li>Use Confidential Information solely for the purpose of evaluating business opportunities</li>
</ul>

<h3>3. TERM</h3>
<p>This NDA shall remain in effect for a period of 3 years from the date of execution.</p>

<p>Agreement ID: {{agreement_id}}</p>`,
        createdAt: new Date(),
        updatedAt: new Date(),
      },
      {
        name: "Consulting Contract",
        category: "Business",
        content: `<h2>CONSULTING CONTRACT</h2>

<p>This Consulting Contract is made on {{date}} between:</p>

<p><strong>Consultant:</strong> Your Company<br>
<strong>Client:</strong> {{client_name}} ({{company_name}})</p>

<h3>1. SCOPE OF WORK</h3>
<p>The Consultant will provide professional consulting services as agreed upon by both parties.</p>

<h3>2. COMPENSATION</h3>
<p>The Client agrees to pay the Consultant at the rate of $150 per hour for services rendered.</p>

<h3>3. DELIVERABLES</h3>
<p>The Consultant will deliver:</p>
<ul>
  <li>Monthly progress reports</li>
  <li>Final project documentation</li>
  <li>Training sessions as required</li>
</ul>

<h3>4. SIGNATURE</h3>
<p>By signing below, the Client acknowledges acceptance of these terms.</p>

<p>Agreement ID: {{agreement_id}}</p>`,
        createdAt: new Date(),
        updatedAt: new Date(),
      },
    ]);
    console.log("✓ Sample templates created");
  } catch (error) {
    console.log("Sample templates may already exist");
  }

  console.log("\nSeeding completed!");
  console.log("\nDefault login credentials:");
  console.log(`  Username: ${process.env.ADMIN_USERNAME || "admin"}`);
  console.log(`  Password: ${process.env.ADMIN_PASSWORD || "changeme123"}`);
}

seed().catch(console.error);
