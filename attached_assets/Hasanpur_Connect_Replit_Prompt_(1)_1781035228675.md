# HASANPUR CONNECT — COMPLETE DEVELOPMENT PROMPT

---

## ⚠️ CRITICAL RULES — READ FIRST

1. This is an **EXISTING project**. DO NOT create a new website.
2. DO NOT change any UI, design, colors, fonts, branding, or layouts.
3. Work **only inside existing files**. Modify existing code only.
4. Every change must be **Vercel compatible**.
5. Zero TypeScript errors. Zero build errors. Zero broken pages.
6. If a feature requires a new file, create it — but never recreate existing files.
7. All image uploads must use the existing storage system (Replit or configured storage).
8. Keep all existing routes, page structures, and component names intact.

---

## 🔴 SECTION 1 — BUG FIXES (Do these first)

### 1.1 — Auth System (CRITICAL SECURITY FIX)

**Problem:** Admin login uses hardcoded credentials. Anyone can become admin by typing `localStorage.setItem("role","admin")` in browser console. API routes have no server-side protection.

**Fix required:**
- Remove ALL hardcoded credentials from frontend code
- Implement server-side session/token system
- Admin login requires THREE factors:
  1. Username (set in environment variable `ADMIN_USERNAME`)
  2. Password (set in environment variable `ADMIN_PASSWORD`)
  3. Master Key: `7777000077` (hardcoded, never changeable by user)
- On successful login: generate a secure session token, store server-side
- All admin API routes must verify token via middleware before executing
- Without valid token, all admin API routes return `401 Unauthorized`
- Store in DB for each login attempt:
  - Timestamp
  - IP address
  - Device/browser info (user-agent)
  - Success or failure
  - Session token (for active sessions)
- Admin panel must show:
  - "Login History" tab: all past logins with IP, device, time, success/fail
  - "Active Sessions" tab: currently logged-in sessions with option to revoke

**Forget Password:**
- Add "Forgot Password?" link on admin login page
- When clicked: show field to enter admin email
- Send password reset link via email (use existing email config or Nodemailer)
- Reset link expires in 1 hour
- On reset: ask new password + confirm password

---

### 1.2 — Business Owner Dashboard Fix

**Problem:** Dashboard shows a random first listing from DB instead of the logged-in owner's listing.

**Fix required:**
- Filter businesses by `ownerEmail === currentUser.email` or `ownerId === currentUser.id`
- If owner has NO listing yet: show "You have not submitted a listing yet" with a button to submit one
- If listing status is `pending`: show yellow banner "Your listing is under review. We will notify you once approved." — lock all edit features
- If listing status is `suspended`: show red banner "Your listing has been suspended. Contact admin for details." — lock entire dashboard, show contact info
- If listing status is `approved`: show full dashboard normally

---

### 1.3 — Admin Panel Status Filter Fix

**Problem:** Pending and suspended listings not showing in admin panel filters.

**Fix required:**
- Fix the status filter so `pending`, `approved`, `suspended`, `rejected` all work correctly
- Default view should show ALL statuses with count badges on each tab
- When admin suspends a business: owner dashboard must immediately show suspended message

---

### 1.4 — Enquiry System Fix

**Problem:** Admin cannot see which business an enquiry belongs to.

**Fix required:**
- In admin enquiries list: show Business Name as a clickable link next to each enquiry
- Clicking the business name opens that business's detail page or admin edit page
- Add a "Business" column to the enquiries table in admin panel

---

### 1.5 — Blog System Fix

**Problem:** Draft tab missing. Image upload not working. Categories filter failing. Feature button not working.

**Fix required:**
- Add "Drafts" tab alongside "Published" in blog admin
- Saving as draft sets `status: "draft"` — not visible on public site
- Publishing sets `status: "published"` — visible on public site
- Replace image URL input with actual image file upload (upload to storage, save URL)
- Fix categories filter: categories must load from DB and filter correctly
- Fix "Feature" button: toggling `isFeatured` must save to DB and reflect on homepage

---

### 1.6 — Categories Admin Fix

**Problem:** Adding new category fails. Feature toggle fails.

**Fix required:**
- Fix `POST /api/categories` endpoint — ensure it saves correctly with all required fields
- Fix feature toggle — `PATCH /api/categories/:id` with `{ isFeatured: true/false }` must save
- After add/edit/feature action: refresh category list in admin automatically
- Show success/error toast after each action

---

### 1.7 — Users Admin Fix

**Problem:** Users not showing in admin. No delete option.

**Fix required:**
- Fix `GET /api/admin/users` endpoint — ensure it returns all users
- Display users in a table: Name, Email, Role, Joined Date, Status
- Add "Delete" button per user — soft delete (set `isDeleted: true`) or hard delete
- Add "Suspend" button — sets `isSuspended: true`, prevents login
- Confirmation dialog before delete/suspend

---

### 1.8 — Mobile Menu Fix

**Problem:** Hamburger menu button not working on mobile devices.

**Fix required:**
- Fix the mobile menu toggle — clicking hamburger must open/close nav
- Test on 375px, 390px, 414px widths
- Menu must close when a link is clicked
- Menu must close when clicking outside

---

### 1.9 — Share Link Error Fix

**Problem:** When sharing a business, share link generates but shows an error after.

**Fix required:**
- Find the share functionality code
- Debug the error that appears after share link generation
- Ensure Web Share API works on mobile
- Fallback: copy link to clipboard if Web Share API not available
- Show "Link copied!" toast on clipboard copy
- No error should appear after sharing

---

## 🟠 SECTION 2 — ADMIN PANEL NEW FEATURES

### 2.1 — Analytics Tab Complete Overhaul

Replace the current basic analytics with a full dashboard:

**Traffic Overview (top of page):**
- Today's visitors count
- This week's visitors
- This month's visitors
- Unique visitors vs Returning visitors (today / week / month toggle)
- All numbers pulled from `analytics_events` table

**Date/Time Filter:**
- Date range picker: from date → to date
- Quick filters: Today, Yesterday, This Week, Last Week, This Month, Last Month
- All analytics sections respond to selected date range

**Search Analytics Section:**
- Log every search query to DB (table: `search_queries` with columns: `query`, `results_count`, `created_at`, `session_id`)
- Show in admin:
  - Most searched keywords (top 20, with count)
  - Searches with zero results (opportunity list — these are missing categories/businesses)
  - Trending searches this week (most growth vs last week)
  - Search growth % (this week vs last week)

**Top 10 Lists:**
- Most viewed businesses (this period)
- Most called businesses (call button clicks)
- Most WhatsApp clicked businesses
- Most reviewed businesses
- Top categories by total engagement (views + enquiries + clicks)

**Device Analytics:**
- Mobile vs Desktop vs Tablet (pie chart or bar)
- Pull from user-agent stored in analytics events

**Peak Traffic Times:**
- Heatmap or bar chart: hour of day (0-23) vs day of week
- Shows when most users visit — admin can plan promotions accordingly

**Fastest Growing Business This Week:**
- Compare this week's views vs last week's views per business
- Show top 5 with growth percentage

---

### 2.2 — Reports Tab (Admin)

**Admin Daily + Weekly Email Reports:**
- Already partially built — complete and activate it
- Daily report sent every day at 8:00 AM IST
- Weekly report sent every Monday at 8:00 AM IST
- Reports sent to admin email (set in site settings)
- Report contains: views, enquiries, new listings, pending approvals, top category, alerts

**Report email settings in admin Settings tab:**
- Toggle daily reports on/off
- Toggle weekly reports on/off
- Set report recipient email

---

### 2.3 — Business Flag/Report System

**Public-facing (no login required):**
- On every business listing page: small "Report this listing" link (bottom of page, subtle)
- Clicking opens a modal with:
  - What is wrong? (dropdown: Wrong information, Business closed, Spam, Inappropriate content, Other)
  - Description (optional text field)
  - Name (optional)
  - Submit button
- No login required to submit report
- Store in `business_reports` table: `businessId`, `reason`, `description`, `reporterName`, `createdAt`, `status`

**Admin Reports Tab:**
- Table showing all reports
- Columns: Business Name (link), Reason, Description, Date, Total Reports Against This Business, Status
- "Total Reports Against This Business" — shows cumulative count, highlighted red if 3+
- Actions per report: Dismiss / Warn Business Owner (email) / Suspend Business
- Filter by: status (pending/dismissed/actioned), date range

---

### 2.4 — SEO Manager Tab

- New "SEO" tab in admin panel
- Per-page meta settings:
  - Homepage: title, description, keywords
  - Each category page: title, description
  - About/Contact/FAQ pages: title, description
- Global settings:
  - Site name
  - Default meta description
  - Google Analytics ID field
  - Google Search Console verification code field
- Sitemap: "Regenerate Sitemap" button — generates `/sitemap.xml`
- Robots.txt editor

---

### 2.5 — Export System

New "Export" section in admin panel (can be inside Analytics or separate tab):

**Export buttons:**
- Export All Businesses → CSV + Excel (xlsx)
  - Columns: ID, Name, Category, Owner Email, Phone, WhatsApp, Address, Status, Premium, Verified, Views, Created At
- Export Enquiries → CSV + Excel
  - Columns: ID, Business Name, Customer Name, Email, Phone, Message, Date
- Export Reviews → CSV + Excel
  - Columns: ID, Business Name, Reviewer Name, Rating, Comment, Status, Date
- Export Analytics → CSV + Excel
  - Columns: Date, Views, Enquiries, WhatsApp Clicks, Call Clicks, New Businesses, New Users
- Export Leads → CSV + Excel
  - Columns: ID, Service Requested, Category, Customer Name, Phone, Assigned Business, Status, Date

Each export uses a library like `xlsx` (SheetJS) for Excel, plain CSV for CSV.

---

### 2.6 — Duplicate Business Detection

- On every new business submission: automatically check for duplicates
- Duplicate conditions (check ANY of these):
  1. Same phone number as existing approved/pending business
  2. Same WhatsApp number as existing business
  3. Same business name (case-insensitive, fuzzy match — 85%+ similarity)
- If duplicate detected:
  - Do NOT block submission
  - Flag the submission in admin with a "⚠️ Possible Duplicate" badge
  - Show admin which existing business it might duplicate (with link)
  - Admin decides: approve anyway / merge / reject

---

### 2.7 — Homepage Image Carousel (Admin Managed)

**Public site:**
- Full-width image carousel on homepage, placed **above** "Explore Categories" section
- Auto-slides every 4 seconds
- Smooth transition animation
- Dots/indicators at bottom
- Touch/swipe support on mobile
- Each slide can have: image, optional title text, optional subtitle, optional link (clicking slide goes to link)

**Admin management:**
- New "Carousel" section in admin settings or homepage management
- Add slide: upload image, enter title (optional), subtitle (optional), link URL (optional)
- Reorder slides via drag or up/down buttons
- Delete slide
- Toggle slide active/inactive
- Preview before publishing

---

### 2.8 — Custom Pages System

- New "Pages" tab in admin panel
- Admin can create custom pages with:
  - Page title
  - Page slug (e.g., `/hasanpur-history`)
  - Content (rich text editor — use existing editor or add one)
  - SEO meta title + description
  - Status: published / draft
- Created pages are accessible at their slug URL on the public site
- Admin can set where to link each page:
  - ☐ Show in main navigation menu
  - ☐ Show in footer (choose which footer section: Hasanpur Connect / Business / Legal / Community)
  - ☐ Both
  - ☐ Neither (just accessible by URL)

---

### 2.9 — Webdev Enquiry — Homepage Section

- Add a dedicated "Get Your Website Built" section on the homepage
- Place it **after** the main business sections, before the footer
- Design: modern, professional, eye-catching — use existing brand colors
- Section contains:
  - Heading + short description
  - A contact form with fields: Name, Phone, Business Type, Message (optional)
  - Form submits to existing `/api/webdev-enquiries` endpoint
- Contact phone number displayed in this section must be manageable from admin Settings tab
  - Add a setting: "Webdev Contact Number" — admin can change it anytime

---

### 2.10 — Community Partners Page (Admin Managed)

**Public page:** `/community-partners`

- Displayed as a grid of i-cards (profile card style)
- Each card shows:
  - Profile photo
  - Name
  - Badge (e.g., 🏅 Hasanpur Connect Community Creator)
  - "View Profile" button → expands/opens full card with:
    - About text
    - Social media links (Facebook, Instagram, WhatsApp, etc.)
    - Total Referrals
    - Total Visitors Sent
    - Joined Since date

**Admin management:**
- New "Community Partners" section in admin panel
- Add partner: upload photo, name, about, badge, social links, joined date
- Edit partner
- Delete partner
- Reorder partners
- Global toggle: show/hide entire Community Partners page (if hidden, page shows 404 or redirect)

**Footer link:** Add "Community Partners" link in footer under "Community" section

---

### 2.11 — Government Contacts Page (Admin Managed)

**Public page:** `/government-contacts`

- List of important government officials/offices in Hasanpur
- Each entry shows:
  - Name
  - Designation
  - Phone number with a "Call" button (tel: link)
- Clean, easy-to-read list format
- Mobile-friendly — call button tappable

**Admin management:**
- New "Government Contacts" section in admin panel
- Add contact: Name, Designation, Phone
- Edit contact (numbers and names change frequently)
- Delete contact
- Reorder contacts

**Footer link:** Add "Government Contacts" link in footer under "Community" section

---

### 2.12 — Premium & Verified Badge System

- Premium listing duration: 30 days from activation date
- Store `premiumStartDate` and `premiumExpiresAt` in businesses table
- When `premiumExpiresAt` is past: automatically set `isPremium = false` (run check on page load or via scheduled job)
- Admin panel shows:
  - Days remaining for each premium listing
  - "Expiring Soon" highlight for listings expiring within 7 days
  - Manual "Extend Premium" button (adds 30 more days)
- Similarly for Verified badge: `verifiedAt` stored, verified badge doesn't expire unless admin removes it

---

## 🟡 SECTION 3 — BUSINESS OWNER DASHBOARD

### 3.1 — Analytics for Owner

Add stats cards to owner dashboard:
- Views today / this week / this month
- WhatsApp clicks today / this month
- Call clicks today / this month
- Enquiries this month
- Leads received this month (see Section 4)
- Share count this month

Each stat has a **Day / Month toggle** to switch view.

---

### 3.2 — Business Ranking

- Show owner where their business ranks in their category
- Example: "You are ranked #3 in Doctors category"
- Ranking based on: views + enquiries + reviews + premium status

---

### 3.3 — Edit Business Button

- Add "Edit Listing" button on owner dashboard
- Opens existing business edit form pre-filled with current data
- Owner can update: name, description, phone, WhatsApp, address, hours, photos, categories
- On submit: sets business status to `pending` again (requires re-approval) OR allow minor edits without re-approval (admin's choice via setting)
- Every edit saves a history entry in `business_edit_history` table:
  - Fields changed
  - Old values
  - New values
  - Timestamp
- Admin can view edit history per business in admin panel

---

### 3.4 — Delete Business (Owner)

- Add "Delete My Listing" button on owner dashboard
- Confirmation dialog: "Are you sure? This cannot be undone."
- On confirm: soft delete (set `isDeleted: true`) OR hard delete
- Admin also has delete option in admin panel

---

### 3.5 — Photo Upload (Owner)

- Replace any photo URL input fields with actual file upload
- Support: JPG, PNG, WebP
- Max file size: 5MB per image
- Listing can have up to 6 photos
- Upload to configured storage, save URLs to DB
- Show upload progress
- Owner can delete individual photos from their listing

---

### 3.6 — WhatsApp Number — Save Once

- When owner fills their WhatsApp number in the listing form, save it to their user profile
- On future edits or new listings: auto-fill WhatsApp from saved profile
- Owner does not need to re-enter it every time

---

### 3.7 — Business Milestones System

**Rules:**
- Milestones are ONLY shown/awarded when actually achieved — never shown in advance
- Milestone appears as a celebration card/badge on owner dashboard when earned
- Once earned, stays permanently visible

**Milestone List:**

| Milestone | Trigger |
|---|---|
| 🎉 First Step! | Listing approved for first time |
| 👀 First 10 Views | Business reaches 10 total views |
| 🔥 100 Views Club | Business reaches 100 views |
| 🚀 500 Views | Business reaches 500 views |
| ⭐ 1000 Views | Business reaches 1000 views |
| 📩 First Enquiry | First enquiry received |
| 💬 5 Enquiries | 5 total enquiries received |
| ⭐ First Review | First approved review received |
| 🌟 5-Star Review | Received a 5-star review |
| 📅 30 Days Live | Listing has been approved for 30 days |
| 📅 6 Months Strong | Listing live for 6 months |
| 🏆 1 Year Anniversary | Listing live for 1 year |
| 💚 First Lead | First lead accepted via Request a Service |
| 📱 10 WhatsApp Clicks | 10 WhatsApp button clicks |
| 📞 10 Call Clicks | 10 call button clicks |

Admin can add more milestones from admin panel in future.

---

### 3.8 — Products System (Premium Only)

**Rules:**
- Products section is only UNLOCKED for premium listings
- Free listing owners can SEE the products section but it is locked with:
  - Lock icon overlay
  - Text: "🔒 Unlock Products — Buy Premium"
  - Below: "Contact us to upgrade: [contact number from admin settings]"
- Products section is only visible AFTER listing is approved (not during pending)
- Premium owners can add up to 5 products

**Each product:**
- Product name
- Price (optional)
- Description (optional)
- Image (actual upload, not URL) — 1 image per product

**Admin can also manage products:**
- View all products per business in admin panel
- Delete products if inappropriate

---

## 🟢 SECTION 4 — LEAD SYSTEM (Request a Service)

### 4.1 — Public Interface

- Add "Request a Service" button to the bottom navigation bar (alongside existing nav items)
- Clicking opens a bottom sheet / modal dialog with a form:
  - **What are you looking for?** (text input)
  - **Category** (dropdown — same categories as business listing)
  - **Your Name** (text input, required)
  - **Your Mobile Number** (text input, required, 10 digits)
  - Submit button: "Send Request"
- On submit: save to `leads` table, route to businesses in that category

### 4.2 — Lead Routing

- Lead is sent to ALL businesses in the selected category that have `status: approved`
- Each business owner sees the lead in their dashboard
- Lead shows: What they want, Category, Customer Name, Customer Phone, Date received

### 4.3 — Business Owner — Lead Management

**In owner dashboard — new "Leads" section:**
- List of all leads received
- Each lead shows: Request details, Date, Status (New/Accepted/Rejected)
- Buttons: ✅ Accept Lead | ❌ Reject Lead
- Accepted leads: business can now call the customer
- Rejected leads: removed from active list, stays in history

**Lead Limits:**
- Free listing: maximum 3 leads per month
  - After 3: leads stop coming, dashboard shows "You've used your 3 free leads this month. Buy Premium for unlimited leads."
  - Counter resets on 1st of every month
- Premium listing: unlimited leads, no restriction

**Dashboard stats for leads:**
- Leads received this month: [number]
- Accepted: [number]
- Rejected: [number]
- Remaining (free plan): [number]/3

### 4.4 — Admin — Lead Overview

In admin panel Analytics or separate Leads tab:
- Total leads this month: [number]
- Category-wise breakdown table:
  - Category name
  - Total leads generated
  - Total accepted (across all businesses)
  - Acceptance rate %
  - Total rejected
- All leads list with: request, category, customer name, phone, date, businesses it was sent to, acceptance status

---

## 🔵 SECTION 5 — PREMIUM LOCK SYSTEM

### 5.1 — Lock All Premium Features for Free Users

Every premium feature must show a lock state for free listing owners:

**Lock UI pattern:**
- Feature section shows blurred/disabled preview
- Lock icon (🔒) overlay
- Text: "Unlock [Feature Name]"
- Sub-text: "Buy Premium to access this feature"
- Button/link: "Contact us: [phone number from admin settings]"

**Features that must be locked for free users:**
- Products section (max 5 products)
- Leads beyond 3/month
- Analytics beyond basic views count
- Business ranking
- Priority placement in search results (mark as locked feature)

### 5.2 — Admin-Managed Contact Number

- In admin Settings tab: add a field "Premium Upgrade Contact Number"
- This number appears in ALL lock UI elements across the site
- Admin can change it anytime without touching code

---

## 🟣 SECTION 6 — NEW PAGES

Create all these pages. Each page must:
- Use the existing site header and footer
- Be accessible via its URL
- Be linked from the footer (see footer structure below)

### 6.1 — About Us (`/about`)
Content: About Hasanpur Connect, mission, vision, why it was created, team (optional).

### 6.2 — Contact Us (`/contact`)
- Contact form: Name, Email, Phone, Message
- Submits to admin panel (new "Contact Messages" section or existing enquiries)
- Show phone number + email (from admin settings)

### 6.3 — FAQ (`/faq`)
- Accordion-style FAQ
- Admin can add/edit/delete FAQ items from admin panel (Settings or new FAQ section)
- Default FAQs: How to list my business? How to buy premium? How to report a business? etc.

### 6.4 — Privacy Policy (`/privacy-policy`)
Standard privacy policy for Indian businesses. Include:
- What data we collect (name, email, phone, analytics)
- How we use it
- Cookies usage
- Contact for privacy concerns

### 6.5 — Terms & Conditions (`/terms`)
Standard T&C for Indian local directory. Include:
- User responsibilities
- Business owner responsibilities
- Listing approval policy
- Premium plan terms
- Refund policy (no refunds after activation)

### 6.6 — Disclaimer (`/disclaimer`)
- Information accuracy disclaimer
- Business details may change
- Hasanpur Connect not responsible for third-party business quality

### 6.7 — Review Policy (`/review-policy`)
- Who can review (anyone)
- Review guidelines (no fake reviews, no personal attacks)
- How reviews are moderated
- How to report a review

### 6.8 — Community Partners (`/community-partners`)
See Section 2.10

### 6.9 — Government Contacts (`/government-contacts`)
See Section 2.11

### 6.10 — Custom 404 Page
- Replace default 404 with branded page
- Hasanpur Connect logo/branding
- "Page not found" message in Hindi + English
- Button: "Go to Homepage"
- Suggest: search businesses or browse categories

### 6.11 — Under Construction Page
- Admin toggle in Settings: "Enable Under Construction Mode" (on/off)
- When ON: all pages redirect to under-construction page EXCEPT admin panel
- Under construction page has:
  - Site logo
  - "Coming Soon / Under Maintenance" message
  - Subtle animation (e.g., spinning gear, bouncing dots, or pulsing logo)
  - Optional: email subscription field "Notify me when ready"

---

## ⚫ SECTION 7 — FOOTER RESTRUCTURE

Replace existing footer with this structure:

```
[Logo + tagline]

Hasanpur Connect    Business           Legal              Community
─────────────────   ────────────────   ────────────────   ─────────────────
About Us            Submit Listing     Privacy Policy     Community Partners
Contact Us          Business Login     Terms & Conditions Government Contacts
FAQ                 [other existing]   Disclaimer
                                       Review Policy

[Bottom bar: © 2024 Hasanpur Connect. All rights reserved.]
```

All links must work. Footer must be responsive on mobile.

---

## 🟤 SECTION 8 — COOKIES CONSENT BANNER

- On first visit: show a cookies consent banner at the bottom of the screen
- Banner text: "We use cookies to improve your experience, analyze traffic, and help local businesses grow. 🍪"
- One button: "I Understand"
- On click: store `cookiesAccepted: true` in localStorage, banner disappears
- Banner never shows again on same device after acceptance
- Banner must not block site usage — it appears at bottom, site is fully usable with or without accepting

---

## 🔧 SECTION 9 — MISC FIXES

### 9.1 — Listing Form — Photo Upload
- Replace photo URL input with actual file upload component
- Support JPG, PNG, WebP, max 5MB
- Show thumbnail preview before submission
- Upload on form submit, store URL in DB

### 9.2 — Product Images
- All product image fields: replace URL input with file upload
- Same specs as listing photos

### 9.3 — Blog Images
- Blog post image: replace URL input with file upload
- Stored in same storage as other uploads

### 9.4 — All "Image" Fields Everywhere
- Global rule: any field that takes an image must use file upload, not URL input
- This applies to: business photos, product images, blog images, carousel slides, community partner photos, any future image fields

---

## 📁 SECTION 10 — DATABASE CHANGES NEEDED

Add these tables/columns if not already present:

```sql
-- Search query logging
CREATE TABLE search_queries (
  id SERIAL PRIMARY KEY,
  query TEXT NOT NULL,
  results_count INTEGER DEFAULT 0,
  session_id TEXT,
  created_at TIMESTAMP DEFAULT NOW()
);

-- Business edit history
CREATE TABLE business_edit_history (
  id SERIAL PRIMARY KEY,
  business_id INTEGER REFERENCES businesses(id),
  changed_by TEXT,
  fields_changed JSONB,
  old_values JSONB,
  new_values JSONB,
  created_at TIMESTAMP DEFAULT NOW()
);

-- Business reports/flags
CREATE TABLE business_reports (
  id SERIAL PRIMARY KEY,
  business_id INTEGER REFERENCES businesses(id),
  reason TEXT NOT NULL,
  description TEXT,
  reporter_name TEXT,
  status TEXT DEFAULT 'pending',
  created_at TIMESTAMP DEFAULT NOW()
);

-- Leads
CREATE TABLE leads (
  id SERIAL PRIMARY KEY,
  service_request TEXT NOT NULL,
  category_id INTEGER REFERENCES categories(id),
  customer_name TEXT NOT NULL,
  customer_phone TEXT NOT NULL,
  status TEXT DEFAULT 'pending',
  created_at TIMESTAMP DEFAULT NOW()
);

-- Lead assignments (lead → business)
CREATE TABLE lead_assignments (
  id SERIAL PRIMARY KEY,
  lead_id INTEGER REFERENCES leads(id),
  business_id INTEGER REFERENCES businesses(id),
  status TEXT DEFAULT 'pending', -- pending/accepted/rejected
  responded_at TIMESTAMP,
  created_at TIMESTAMP DEFAULT NOW()
);

-- Milestones
CREATE TABLE business_milestones (
  id SERIAL PRIMARY KEY,
  business_id INTEGER REFERENCES businesses(id),
  milestone_key TEXT NOT NULL,
  achieved_at TIMESTAMP DEFAULT NOW()
);

-- Admin login history
CREATE TABLE admin_login_history (
  id SERIAL PRIMARY KEY,
  ip_address TEXT,
  user_agent TEXT,
  success BOOLEAN DEFAULT TRUE,
  session_token TEXT,
  created_at TIMESTAMP DEFAULT NOW()
);

-- Community partners
CREATE TABLE community_partners (
  id SERIAL PRIMARY KEY,
  name TEXT NOT NULL,
  about TEXT,
  photo_url TEXT,
  badge TEXT,
  social_links JSONB,
  total_referrals INTEGER DEFAULT 0,
  total_visitors_sent INTEGER DEFAULT 0,
  joined_since TIMESTAMP,
  sort_order INTEGER DEFAULT 0,
  is_active BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMP DEFAULT NOW()
);

-- Government contacts
CREATE TABLE government_contacts (
  id SERIAL PRIMARY KEY,
  name TEXT NOT NULL,
  designation TEXT NOT NULL,
  phone TEXT NOT NULL,
  sort_order INTEGER DEFAULT 0,
  created_at TIMESTAMP DEFAULT NOW()
);

-- Carousel slides
CREATE TABLE carousel_slides (
  id SERIAL PRIMARY KEY,
  image_url TEXT NOT NULL,
  title TEXT,
  subtitle TEXT,
  link_url TEXT,
  sort_order INTEGER DEFAULT 0,
  is_active BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMP DEFAULT NOW()
);

-- Custom pages
CREATE TABLE custom_pages (
  id SERIAL PRIMARY KEY,
  title TEXT NOT NULL,
  slug TEXT NOT NULL UNIQUE,
  content TEXT,
  meta_title TEXT,
  meta_description TEXT,
  status TEXT DEFAULT 'draft',
  show_in_menu BOOLEAN DEFAULT FALSE,
  show_in_footer BOOLEAN DEFAULT FALSE,
  footer_section TEXT,
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);

-- Add to businesses table if missing:
ALTER TABLE businesses ADD COLUMN IF NOT EXISTS premium_start_date TIMESTAMP;
ALTER TABLE businesses ADD COLUMN IF NOT EXISTS premium_expires_at TIMESTAMP;
ALTER TABLE businesses ADD COLUMN IF NOT EXISTS is_deleted BOOLEAN DEFAULT FALSE;
ALTER TABLE businesses ADD COLUMN IF NOT EXISTS whatsapp_number TEXT;

-- Add to users table if missing:
ALTER TABLE users ADD COLUMN IF NOT EXISTS phone TEXT;
ALTER TABLE users ADD COLUMN IF NOT EXISTS password_hash TEXT;
ALTER TABLE users ADD COLUMN IF NOT EXISTS is_suspended BOOLEAN DEFAULT FALSE;
ALTER TABLE users ADD COLUMN IF NOT EXISTS is_deleted BOOLEAN DEFAULT FALSE;
ALTER TABLE users ADD COLUMN IF NOT EXISTS saved_whatsapp TEXT;
```

---

## ✅ IMPLEMENTATION ORDER

**Phase 1 — Critical Fixes (Do first, nothing else until these are done):**
1. Auth system — remove hardcoded credentials, add 3-factor admin login, add middleware to all admin API routes
2. Share link error fix
3. Mobile menu fix
4. Dashboard — owner sees only their own listing
5. Status messages — pending/suspended banners
6. Admin status filter fix — pending/suspended listings showing
7. Enquiry business link

**Phase 2 — Admin Panel Fixes:**
8. Users admin fix (show users, add delete/suspend)
9. Blog fixes (draft tab, image upload, categories, feature)
10. Categories admin fix (add/feature)

**Phase 3 — New Core Features:**
11. Analytics overhaul
12. Lead system (Request a Service)
13. Premium lock system + admin contact number setting
14. Products system
15. Milestones system

**Phase 4 — New Pages + Content:**
16. All legal pages (Privacy Policy, Terms, Disclaimer, Review Policy)
17. About Us, Contact Us, FAQ
18. Government Contacts page
19. Custom 404 page
20. Under Construction page (with admin toggle)

**Phase 5 — Advanced Features:**
21. Homepage carousel (admin managed)
22. Community Partners page
23. Custom pages system
24. Export system (CSV/Excel)
25. SEO Manager tab
26. Business Flag/Report system
27. Duplicate detection
28. Webdev homepage section
29. Footer restructure
30. Cookies banner

---

## 🔍 SECTION 11 — FUZZY SEARCH SYSTEM

### 11.1 — Problem with Current Search

Current search only returns results on **exact match**.
- User types "Jim" → only "Jim" results, not "Gym"
- User types "docter" (spelling mistake) → zero results
- User types "restorant" → zero results
- User types "hair cut" → misses "Haircut Studio"

This is wrong. Fix the entire search system as described below.

---

### 11.2 — Required Search Behavior

**Rule:** Search must be tolerant of:
1. Spelling mistakes ("docter" → Doctor, "restorant" → Restaurant)
2. Partial words ("gym" → "Gymnasium", "Jim's Gym", "Gym Zone")
3. Reversed/reordered words ("cut hair" → "Haircut")
4. Different cases ("GYM", "gym", "Gym" → all same results)
5. Category name match ("doctor" → all businesses in Doctor/Medical category)
6. Description match (if business description contains the word)

**Rule:** Do NOT show unrelated results.
- "gym" must NOT show "Jim's Salon" just because names are similar letters
- Threshold must be tuned so only genuinely relevant results appear
- Bad matches are worse than fewer results

---

### 11.3 — Implementation (Two-Layer Approach)

**Layer 1 — Database side (PostgreSQL pg_trgm):**

```sql
-- Run once to enable extension
CREATE EXTENSION IF NOT EXISTS pg_trgm;

-- Add trigram indexes for fast search
CREATE INDEX IF NOT EXISTS idx_businesses_name_trgm 
  ON businesses USING gin(name gin_trgm_ops);

CREATE INDEX IF NOT EXISTS idx_businesses_description_trgm 
  ON businesses USING gin(description gin_trgm_ops);
```

**Search query in `/api/search` or `/api/businesses` endpoint:**

```sql
SELECT 
  b.*,
  c.name as category_name,
  GREATEST(
    similarity(b.name, $1),
    similarity(c.name, $1),
    similarity(COALESCE(b.description, ''), $1)
  ) as match_score
FROM businesses b
LEFT JOIN categories c ON b.category_id = c.id
WHERE 
  b.status = 'approved'
  AND b.is_deleted = FALSE
  AND (
    b.name ILIKE '%' || $1 || '%'
    OR c.name ILIKE '%' || $1 || '%'
    OR similarity(b.name, $1) > 0.25
    OR similarity(c.name, $1) > 0.3
    OR similarity(COALESCE(b.description, ''), $1) > 0.2
  )
ORDER BY match_score DESC, b.is_premium DESC, b.view_count DESC
LIMIT 20;
```

- `$1` = search query from user
- Threshold `0.25` for name, `0.3` for category — tuned to avoid false positives
- Premium listings ranked higher among equal matches
- Results ordered by relevance score first

---

**Layer 2 — Frontend side (Fuse.js for instant/live search):**

Install: `npm install fuse.js`

Use for the live search dropdown (as user types, before they press Enter):

```ts
import Fuse from 'fuse.js';

const fuseOptions = {
  keys: [
    { name: 'name', weight: 0.6 },
    { name: 'categoryName', weight: 0.3 },
    { name: 'description', weight: 0.1 }
  ],
  threshold: 0.4,        // 0 = exact only, 1 = match anything. 0.4 is balanced
  distance: 100,
  includeScore: true,
  minMatchCharLength: 2, // don't search single characters
  ignoreLocation: true,
};

const fuse = new Fuse(businessList, fuseOptions);
const results = fuse.search(userQuery).map(r => r.item);
```

- Fuse.js handles live dropdown suggestions (instant, no API call)
- PostgreSQL handles final results page (accurate, DB-powered)
- Both work together for best experience

---

### 11.4 — Search Behavior Rules

**Minimum characters:** Do not search until user has typed at least **2 characters**.

**Empty query:** If search box is empty or cleared, show all businesses (default view) — do not show zero results.

**Zero results handling:**
- If search returns 0 results: do NOT show blank page
- Show message: *"No results found for '[query]'. Showing similar results:"*
- Then show top 5 businesses from the same category OR top businesses overall
- Also show: *"Can't find what you're looking for? [Request a Service →]"* (links to lead form)

**Search suggestions (live dropdown):**
- As user types (after 2 chars): show dropdown with up to 6 suggestions
- Suggestions come from Fuse.js on loaded business list
- Each suggestion shows: business name + category icon
- Clicking suggestion goes directly to that business page
- Pressing Enter runs full search

**Log every search to DB** (for analytics — Section 2.1):
```ts
// After every search (not live suggestions, only final searches)
await db.insert(searchQueriesTable).values({
  query: userQuery,
  resultsCount: results.length,
  sessionId: getSessionId(),
});
```

---

### 11.5 — Search in Admin Analytics

Search query data (logged above) feeds into admin Analytics tab:
- Most searched keywords this week
- Searches with zero results → these are market gaps (show as "Opportunity List")
- Search growth % week over week

---

### 11.6 — Add to Implementation Order

Add to **Phase 3** (after analytics, before leads):
- Install `pg_trgm` extension on DB
- Install `fuse.js` package
- Update `/api/search` endpoint with fuzzy SQL query
- Update frontend search component with Fuse.js for live suggestions
- Add zero-results fallback UI
- Log all searches to `search_queries` table

---

## 🚫 DO NOT DO

- Do not change any colors, fonts, spacing, or visual design
- Do not rename any existing components or routes
- Do not remove any existing features
- Do not create a second project or new Replit
- Do not use placeholder/mock data — everything must connect to real DB
- Do not leave console.log statements in production code
- Do not create URL input fields for images — always use file upload

---

*End of prompt. This covers all requested features. Implement in order given.*
