const { env, validateEnv } = require('../config/env');
const { connectDB } = require('../config/db');
const User = require('../models/User');
const Company = require('../models/Company');
const Contact = require('../models/Contact');
const Lead = require('../models/Lead');
const Activity = require('../models/Activity');
const Campaign = require('../models/Campaign');
const CampaignAccount = require('../models/CampaignAccount');
const Task = require('../models/Task');
const Notification = require('../models/Notification');
const { ROLES } = require('./constants');
const { calculateUpdatedIntent } = require('../services/intentScoringService');

const daysAgo = (days) => new Date(Date.now() - days * 24 * 60 * 60 * 1000);
const daysFromNow = (days) => new Date(Date.now() + days * 24 * 60 * 60 * 1000);

const DEMO_USERS = [
  {
    name: 'Rohan Deshmukh',
    email: 'rohan.sm@marketpulse.demo',
    role: ROLES.SALES_MANAGER,
    phone: '+91 98201 44100',
  },
  {
    name: 'Ananya Iyer',
    email: 'ananya.rep@marketpulse.demo',
    role: ROLES.SALES_REP,
    phone: '+91 98201 44200',
  },
  {
    name: 'Kavya Kulkarni',
    email: 'kavya.rep@marketpulse.demo',
    role: ROLES.SALES_REP,
    phone: '+91 98201 44300',
  },
  {
    name: 'Vikram Malhotra',
    email: 'vikram.mm@marketpulse.demo',
    role: ROLES.MARKETING_MANAGER,
    phone: '+91 98201 44400',
  },
];

const DEMO_COMPANIES = [
  {
    name: 'Zaveri Heritage Jewellers',
    domain: 'zaveriheritage.in',
    industry: 'Luxury Heritage Showroom Chain',
    location: 'Mumbai, Maharashtra',
    size: '201-500',
    annualRevenue: 240000000,
    ownerKey: 'rep1',
    notes: '12-showroom flagship chain evaluating RFID tray reconciliation and old-gold exchange billing.',
    events: ['homepage_visit', 'product_page_visit', 'pricing_page_visit', 'brochure_download', 'contact_form_submission', 'repeated_visit'],
    daysBack: 1,
    contact: { firstName: 'Siddharth', lastName: 'Zaveri', email: 'siddharth@zaveriheritage.in', designation: 'Managing Director', phone: '+91 98200 11001' },
  },
  {
    name: 'Mehta Polki & Kundan Exports',
    domain: 'mehtapolki.com',
    industry: 'Export Polki & Kundan Studio',
    location: 'Jaipur, Rajasthan',
    size: '51-200',
    annualRevenue: 95000000,
    ownerKey: 'rep1',
    notes: 'Requires multi-currency export invoicing and uncut diamond parcel tracking.',
    events: ['homepage_visit', 'product_page_visit', 'pricing_page_visit', 'brochure_download', 'contact_form_submission'],
    daysBack: 2,
    contact: { firstName: 'Rajeshwari', lastName: 'Mehta', email: 'rajeshwari@mehtapolki.com', designation: 'Export Director', phone: '+91 98290 22002' },
  },
  {
    name: 'Surana Solitaire Creations',
    domain: 'suranasolitaire.in',
    industry: 'Diamond & Studded Retail',
    location: 'Surat, Gujarat',
    size: '201-500',
    annualRevenue: 185000000,
    ownerKey: 'rep2',
    notes: 'Evaluating GIA/IGI certificate sync and automated carat-weight pricing rules.',
    events: ['homepage_visit', 'product_page_visit', 'pricing_page_visit', 'contact_form_submission', 'repeated_visit'],
    daysBack: 2,
    contact: { firstName: 'Harshil', lastName: 'Surana', email: 'harshil@suranasolitaire.in', designation: 'Head of Retail IT', phone: '+91 98250 33003' },
  },
  {
    name: 'Kovai Thangam Bullion House',
    domain: 'kovaithangam.in',
    industry: 'Bullion & Hallmarking Wholesale',
    location: 'Coimbatore, Tamil Nadu',
    size: '51-200',
    annualRevenue: 310000000,
    ownerKey: 'rep1',
    notes: 'Needs 24K/22K purity ledger, HUID batch registers, and daily bullion rate lock.',
    events: ['homepage_visit', 'product_page_visit', 'pricing_page_visit', 'brochure_download', 'contact_form_submission'],
    daysBack: 3,
    contact: { firstName: 'Karthik', lastName: 'Subramanian', email: 'karthik@kovaithangam.in', designation: 'Operations Partner', phone: '+91 98422 44004' },
  },
  {
    name: 'Soni Bridal Ornaments Pvt Ltd',
    domain: 'sonibridal.com',
    industry: 'Bridal Gold Manufacturing',
    location: 'Ahmedabad, Gujarat',
    size: '500+',
    annualRevenue: 420000000,
    ownerKey: 'rep2',
    notes: 'Large factory floor tracking karigar job-work issue, melting loss, and dust recovery.',
    events: ['homepage_visit', 'pricing_page_visit', 'brochure_download', 'contact_form_submission'],
    daysBack: 1,
    contact: { firstName: 'Devendra', lastName: 'Soni', email: 'devendra@sonibridal.com', designation: 'Factory VP', phone: '+91 98251 55005' },
  },
  {
    name: 'Nizam Heritage Jewels',
    domain: 'nizamjewels.in',
    industry: 'Luxury Heritage Showroom Chain',
    location: 'Hyderabad, Telangana',
    size: '51-200',
    annualRevenue: 140000000,
    ownerKey: 'rep1',
    notes: 'Interested in customer repair orders and customized bridal advance bookings.',
    events: ['homepage_visit', 'product_page_visit', 'pricing_page_visit', 'brochure_download'],
    daysBack: 4,
    contact: { firstName: 'Farhan', lastName: 'Mirza', email: 'farhan@nizamjewels.in', designation: 'Showroom Director', phone: '+91 98490 66006' },
  },
  {
    name: 'Bhattacharya Filigree Works',
    domain: 'bhattacharyagold.com',
    industry: 'B2B Jewellery Job-Work & Casting',
    location: 'Kolkata, West Bengal',
    size: '51-200',
    annualRevenue: 68000000,
    ownerKey: 'rep2',
    notes: 'Focusing on wax-tree casting yield tracking and artisan settlement.',
    events: ['homepage_visit', 'product_page_visit', 'pricing_page_visit', 'repeated_visit'],
    daysBack: 5,
    contact: { firstName: 'Anirban', lastName: 'Bhattacharya', email: 'anirban@bhattacharyagold.com', designation: 'Founder', phone: '+91 98300 77007' },
  },
  {
    name: 'Rajkot Casting & Chains Co',
    domain: 'rajkotchains.in',
    industry: 'B2B Jewellery Job-Work & Casting',
    location: 'Rajkot, Gujarat',
    size: '11-50',
    annualRevenue: 52000000,
    ownerKey: 'rep1',
    notes: 'B2B wholesale chain manufacturer comparing ERP rollout costs.',
    events: ['homepage_visit', 'product_page_visit', 'brochure_download', 'repeated_visit'],
    daysBack: 6,
    contact: { firstName: 'Prakash', lastName: 'Patel', email: 'prakash@rajkotchains.in', designation: 'Managing Partner', phone: '+91 98240 88008' },
  },
  {
    name: 'Chandni Chowk Gold Emporium',
    domain: 'chandnigold.in',
    industry: 'Bullion & Hallmarking Wholesale',
    location: 'New Delhi, Delhi',
    size: '51-200',
    annualRevenue: 215000000,
    ownerKey: 'rep2',
    notes: 'Wholesale counter billing and GST e-invoicing assessment.',
    events: ['homepage_visit', 'pricing_page_visit', 'brochure_download'],
    daysBack: 4,
    contact: { firstName: 'Manish', lastName: 'Agarwal', email: 'manish@chandnigold.in', designation: 'Finance Head', phone: '+91 98100 99009' },
  },
  {
    name: 'Malabar Bridal Atelier',
    domain: 'malabaratelier.in',
    industry: 'Bridal Gold Manufacturing',
    location: 'Kochi, Kerala',
    size: '201-500',
    annualRevenue: 195000000,
    ownerKey: 'rep1',
    notes: 'Multi-workshop bridal gold production seeking purity audit automation.',
    events: ['homepage_visit', 'product_page_visit', 'pricing_page_visit', 'repeated_visit'],
    daysBack: 7,
    contact: { firstName: 'Aswin', lastName: 'Menon', email: 'aswin@malabaratelier.in', designation: 'COO', phone: '+91 98470 10010' },
  },
  {
    name: 'Deccan Diamond Gallery',
    domain: 'deccandiamonds.com',
    industry: 'Diamond & Studded Retail',
    location: 'Bengaluru, Karnataka',
    size: '11-50',
    annualRevenue: 74000000,
    ownerKey: 'rep2',
    notes: 'Boutique studded jewellery retailer comparing cloud POS vs legacy desktop tool.',
    events: ['homepage_visit', 'product_page_visit', 'brochure_download'],
    daysBack: 5,
    contact: { firstName: 'Neha', lastName: 'Rao', email: 'neha@deccandiamonds.com', designation: 'Retail Head', phone: '+91 98450 11011' },
  },
  {
    name: 'Peshwa Heritage Jewellers',
    domain: 'peshwajewels.in',
    industry: 'Luxury Heritage Showroom Chain',
    location: 'Pune, Maharashtra',
    size: '11-50',
    annualRevenue: 62000000,
    ownerKey: 'rep1',
    notes: 'Early discovery conversation for branch inventory consolidation.',
    events: ['homepage_visit', 'product_page_visit'],
    daysBack: 6,
    contact: { firstName: 'Omkar', lastName: 'Joshi', email: 'omkar@peshwajewels.in', designation: 'Partner', phone: '+91 98220 12012' },
  },
  {
    name: 'Aurelia Kundan Guild',
    domain: 'aureliakundan.com',
    industry: 'Export Polki & Kundan Studio',
    location: 'Jaipur, Rajasthan',
    size: '11-50',
    annualRevenue: 44000000,
    ownerKey: 'rep2',
    notes: 'Artisan studio tracking meenakari & kundan stone consumption.',
    events: ['homepage_visit', 'brochure_download'],
    daysBack: 7,
    contact: { firstName: 'Gaurav', lastName: 'Shekhawat', email: 'gaurav@aureliakundan.com', designation: 'Creative Director', phone: '+91 98280 13013' },
  },
  {
    name: 'Navratna Bullion Traders',
    domain: 'navratnabullion.in',
    industry: 'Bullion & Hallmarking Wholesale',
    location: 'Indore, Madhya Pradesh',
    size: '11-50',
    annualRevenue: 130000000,
    ownerKey: 'rep1',
    notes: 'Initial brochure download for HUID compliance.',
    events: ['homepage_visit', 'product_page_visit'],
    daysBack: 8,
    contact: { firstName: 'Vivek', lastName: 'Jain', email: 'vivek@navratnabullion.in', designation: 'Director', phone: '+91 98260 14014' },
  },
  {
    name: 'Vogue Diamond Workshop',
    domain: 'voguediamond.in',
    industry: 'Diamond & Studded Retail',
    location: 'Mumbai, Maharashtra',
    size: '1-10',
    annualRevenue: 28000000,
    ownerKey: 'rep2',
    notes: 'Early exploration of cloud jewellery billing.',
    events: ['homepage_visit'],
    daysBack: 8,
    contact: { firstName: 'Ritu', lastName: 'Kapoor', email: 'ritu@voguediamond.in', designation: 'Founder', phone: '+91 98202 15015' },
  },
];

const LEAD_TEMPLATES = [
  { companyIdx: 0, title: '12-Showroom RFID & Live Bullion POS Suite', stage: 'Negotiation', value: 2400000, owner: 'rep1', note: 'CFO approved multi-branch rollout scope; reviewing SLA terms.' },
  { companyIdx: 1, title: 'Jaipur Export Polki & Stone ERP Deployment', stage: 'Converted', value: 1450000, owner: 'rep1', note: 'Signed annual enterprise agreement and kickoff scheduled.' },
  { companyIdx: 2, title: 'Surana Solitaire GIA Sync & POS Upgrade', stage: 'Proposal', value: 1800000, owner: 'rep2', note: 'Submitted custom proposal covering 8 studded showrooms.' },
  { companyIdx: 3, title: 'Kovai Purity Ledger & HUID Automation', stage: 'Converted', value: 1650000, owner: 'rep1', note: 'Go-live completed across bullion wholesale desk.' },
  { companyIdx: 4, title: 'Soni Bridal Karigar Loss Control Platform', stage: 'Qualified', value: 2100000, owner: 'rep2', note: 'Factory VP confirmed 220 artisans to be onboarded.' },
  { companyIdx: 5, title: 'Nizam Heritage Repair & Bridal Booking Suite', stage: 'Proposal', value: 1150000, owner: 'rep1', note: 'Pricing tier shared with showroom management.' },
  { companyIdx: 6, title: 'Kolkata Wax-Tree Casting ERP License', stage: 'Contacted', value: 680000, owner: 'rep2', note: 'Demo walkthrough scheduled for Tuesday.' },
  { companyIdx: 7, title: 'Rajkot Wholesale Chain Manufacturing ERP', stage: 'Qualified', value: 540000, owner: 'rep1', note: 'Validated daily fine-weight tally requirement.' },
  { companyIdx: 8, title: 'Chandni Chowk Bullion e-Invoicing Module', stage: 'Converted', value: 1320000, owner: 'rep2', note: 'Annual contract closed ahead of festive quarter.' },
  { companyIdx: 9, title: 'Malabar Workshop Purity & Audit ERP', stage: 'Contacted', value: 1550000, owner: 'rep1', note: 'Initial discovery call completed with COO.' },
  { companyIdx: 10, title: 'Deccan Diamond Cloud POS Migration', stage: 'New', value: 620000, owner: 'rep2', note: 'Inbound interest after brochure download.' },
  { companyIdx: 11, title: 'Peshwa Multi-Branch Stock Consolidation', stage: 'New', value: 490000, owner: 'rep1', note: 'Evaluating entry workshop tier.' },
  { companyIdx: 12, title: 'Aurelia Kundan Stone Inventory Pilot', stage: 'Lost', value: 380000, owner: 'rep2', note: 'Deferred budget until next financial year.' },
  { companyIdx: 13, title: 'Navratna HUID Tagging & Billing Add-On', stage: 'Contacted', value: 760000, owner: 'rep1', note: 'Sent HUID compliance checklist.' },
  { companyIdx: 14, title: 'Vogue Boutique Studio Starter License', stage: 'New', value: 350000, owner: 'rep2', note: 'Visited AurumERP homepage during campaign.' },
];

const runSeedDemo = async () => {
  validateEnv();
  await connectDB(env.mongoUri);

  // 1. Ensure Admin exists
  const normalizedAdminEmail = env.adminSeed.email.trim().toLowerCase();
  let admin = await User.findOne({ role: ROLES.ADMIN });
  if (!admin) {
    const seedPassword = env.adminSeed.password || 'Admin@MarketPulse123';
    admin = await User.create({
      name: env.adminSeed.name,
      email: normalizedAdminEmail,
      password: seedPassword,
      role: ROLES.ADMIN,
      isActive: true,
    });
    console.log(`Created Admin: ${admin.email}`);
  }

  // 2. Ensure Demo Team Members (for Sales Manager, Reps, Marketing Manager)
  const demoPassword = env.adminSeed.password || 'DemoPass@123';
  const userMap = { admin };
  const roleKeys = ['sm', 'rep1', 'rep2', 'mm'];

  for (let i = 0; i < DEMO_USERS.length; i += 1) {
    const spec = DEMO_USERS[i];
    let userDoc = await User.findOne({ email: spec.email });
    if (!userDoc) {
      userDoc = await User.create({
        ...spec,
        password: demoPassword,
        isActive: true,
      });
    }
    userMap[roleKeys[i]] = userDoc;
  }

  // 3. Seed 15 Jewellery Companies + Contacts + Multi-day Website Activities
  const companyDocs = [];
  for (const item of DEMO_COMPANIES) {
    let company = await Company.findOne({ name: item.name });
    const assignedUser = userMap[item.ownerKey];

    if (!company) {
      company = await Company.create({
        name: item.name,
        domain: item.domain,
        industry: item.industry,
        location: item.location,
        size: item.size,
        annualRevenue: item.annualRevenue,
        status: 'active',
        assignedTo: assignedUser._id,
        createdBy: admin._id,
        notes: item.notes,
      });

      let currentScore = 0;
      let currentLevel = 'Low';
      let latestDate = daysAgo(item.daysBack);
      const sessionId = `demo-seed-${company._id.toString().slice(-6)}`;

      for (let eIdx = 0; eIdx < item.events.length; eIdx += 1) {
        const eventType = item.events[eIdx];
        const calc = calculateUpdatedIntent(currentScore, eventType);
        if (!calc) continue;

        currentScore = calc.nextScore;
        currentLevel = calc.nextLevel;
        const eventDate = daysAgo(Math.max(0, item.daysBack + (item.events.length - 1 - eIdx)));
        if (eventDate > latestDate) latestDate = eventDate;

        await Activity.create({
          company: company._id,
          sessionId,
          eventType,
          pageUrl: `/demo/${eventType.replace(/_/g, '-')}`,
          scoreAwarded: calc.eventScore,
          metadata: { seeded: true },
          createdAt: eventDate,
          updatedAt: eventDate,
        });
      }

      company.intentScore = currentScore;
      company.intentLevel = currentLevel;
      company.lastActivityAt = latestDate;
      await company.save();
    }

    companyDocs.push(company);

    // Primary Contact
    const contactExists = await Contact.findOne({
      company: company._id,
      email: item.contact.email.toLowerCase(),
    });
    if (!contactExists) {
      await Contact.create({
        company: company._id,
        firstName: item.contact.firstName,
        lastName: item.contact.lastName,
        email: item.contact.email,
        phone: item.contact.phone,
        designation: item.contact.designation,
        isPrimary: true,
        createdBy: admin._id,
      });
    }
  }

  // Secondary contacts so total contacts = 20
  for (let i = 0; i < 5; i += 1) {
    const company = companyDocs[i];
    const secEmail = `it.lead${i + 1}@${DEMO_COMPANIES[i].domain}`;
    const exists = await Contact.findOne({ company: company._id, email: secEmail });
    if (!exists) {
      await Contact.create({
        company: company._id,
        firstName: ['Aarav', 'Priya', 'Karan', 'Meera', 'Rohan'][i],
        lastName: ['Shah', 'Verma', 'Nair', 'Iyer', 'Desai'][i],
        email: secEmail,
        phone: `+91 98210 7000${i + 1}`,
        designation: 'ERP Implementation Lead',
        isPrimary: false,
        createdBy: userMap.sm._id,
      });
    }
  }

  // 4. Seed 15 Sales Leads across all 7 stages
  const leadDocs = [];
  for (const tpl of LEAD_TEMPLATES) {
    const comp = companyDocs[tpl.companyIdx];
    let lead = await Lead.findOne({ title: tpl.title, company: comp._id });
    if (!lead) {
      const primaryContact = await Contact.findOne({ company: comp._id, isPrimary: true });
      const assignee = userMap[tpl.owner];
      lead = await Lead.create({
        title: tpl.title,
        company: comp._id,
        contact: primaryContact?._id || null,
        assignedTo: assignee._id,
        stage: tpl.stage,
        estimatedValue: tpl.value,
        source: tpl.companyIdx < 6 ? 'AurumERP High-Intent Tracking' : 'Outbound Jewellery Outreach',
        followUpDate: tpl.stage === 'Converted' || tpl.stage === 'Lost' ? null : daysFromNow(tpl.companyIdx % 5 + 1),
        convertedAt: tpl.stage === 'Converted' ? daysAgo(tpl.companyIdx + 1) : null,
        notes: [{ text: tpl.note, createdBy: assignee._id, createdAt: daysAgo(1) }],
        createdBy: userMap.sm._id,
      });
    }
    leadDocs.push(lead);
  }

  // 5. Seed 4 ABM Campaigns + CampaignAccount performance links
  const campaignSpecs = [
    {
      name: 'Q4 High-Intent Luxury Showroom ABM',
      description: 'Executive outreach targeting flagship multi-showroom chains with intent scores 70+.',
      channel: 'Executive Briefing & Email',
      status: 'Active',
      budget: 350000,
      targetAudience: { industry: 'Luxury Heritage Showroom Chain', intentLevel: 'High', minIntentScore: 70 },
      links: [
        [0, 'converted'],
        [2, 'engaged'],
        [5, 'engaged'],
        [11, 'targeted'],
      ],
    },
    {
      name: 'Karigar Loss & HUID Compliance Drive',
      description: 'Targeted workshops and casting houses across Ahmedabad, Jaipur, and Kolkata.',
      channel: 'Product Demo & Brochure Follow-Up',
      status: 'Active',
      budget: 240000,
      targetAudience: { industry: 'Bridal Gold Manufacturing', minIntentScore: 40 },
      links: [
        [1, 'converted'],
        [4, 'engaged'],
        [6, 'engaged'],
        [7, 'targeted'],
        [9, 'targeted'],
      ],
    },
    {
      name: 'Bullion Purity Ledger Launch',
      description: 'Dedicated campaign for wholesale bullion and hallmarking centers.',
      channel: 'Direct Sales & Trade Webinar',
      status: 'Completed',
      budget: 180000,
      targetAudience: { industry: 'Bullion & Hallmarking Wholesale' },
      links: [
        [3, 'converted'],
        [8, 'converted'],
        [13, 'engaged'],
      ],
    },
    {
      name: 'Studded Diamond POS Expansion',
      description: 'Upcoming campaign for boutique diamond retailers evaluating cloud POS.',
      channel: 'LinkedIn & Partner Referral',
      status: 'Draft',
      budget: 150000,
      targetAudience: { industry: 'Diamond & Studded Retail' },
      links: [
        [10, 'targeted'],
        [14, 'targeted'],
      ],
    },
  ];

  for (const campSpec of campaignSpecs) {
    let campaign = await Campaign.findOne({ name: campSpec.name });
    if (!campaign) {
      campaign = await Campaign.create({
        name: campSpec.name,
        description: campSpec.description,
        channel: campSpec.channel,
        status: campSpec.status,
        budget: campSpec.budget,
        targetAudience: campSpec.targetAudience,
        startDate: daysAgo(14),
        endDate: daysFromNow(30),
        createdBy: userMap.mm._id,
      });
    }

    for (const [compIdx, engagementStatus] of campSpec.links) {
      await CampaignAccount.updateOne(
        { campaign: campaign._id, company: companyDocs[compIdx]._id },
        {
          $setOnInsert: {
            campaign: campaign._id,
            company: companyDocs[compIdx]._id,
            engagementStatus,
            addedBy: userMap.mm._id,
            engagedAt: engagementStatus === 'targeted' ? null : daysAgo(2),
          },
        },
        { upsert: true }
      );
    }
  }

  // 6. Seed 12 Follow-up Tasks across all statuses
  const taskSpecs = [
    ['Finalize Zaveri 12-showroom contract SLA', 0, 0, 'rep1', 'In Progress', 'High', 2],
    ['Conduct GIA barcode demo for Surana IT team', 2, 2, 'rep2', 'Pending', 'High', 3],
    ['Share Soni Bridal karigar loss case study', 4, 4, 'rep2', 'Overdue', 'High', -2],
    ['Send Nizam Heritage pricing comparison PDF', 5, 5, 'rep1', 'Pending', 'Medium', 4],
    ['Follow up on Kovai Bullion onboarding feedback', 3, 3, 'rep1', 'Completed', 'Medium', -3],
    ['Schedule Kolkata casting walkthrough call', 6, 6, 'rep2', 'In Progress', 'Medium', 5],
    ['Prepare Chandni Chowk Go-Live invoice', 8, 8, 'rep2', 'Completed', 'Low', -4],
    ['Confirm Rajkot chain BOM sample sheet', 7, 7, 'rep1', 'Overdue', 'Medium', -1],
    ['Call Malabar COO regarding workshop audit', 9, 9, 'rep1', 'Pending', 'Medium', 6],
    ['Send welcome deck to Deccan Diamond Gallery', 10, 10, 'rep2', 'Pending', 'Low', 7],
    ['Verify Peshwa branch count before quote', 11, 11, 'rep1', 'In Progress', 'Low', 8],
    ['Follow up with Navratna on HUID integration', 13, 13, 'rep1', 'Pending', 'Medium', 5],
  ];

  for (const [title, compIdx, leadIdx, ownerKey, status, priority, offsetDays] of taskSpecs) {
    const exists = await Task.findOne({ title });
    if (!exists) {
      await Task.create({
        title,
        description: `Action item for ${companyDocs[compIdx].name}`,
        assignedTo: userMap[ownerKey]._id,
        assignedBy: userMap.sm._id,
        company: companyDocs[compIdx]._id,
        lead: leadDocs[leadIdx]._id,
        dueDate: offsetDays < 0 ? daysAgo(Math.abs(offsetDays)) : daysFromNow(offsetDays),
        priority,
        status,
        completedAt: status === 'Completed' ? daysAgo(1) : null,
      });
    }
  }

  // 7. Seed Persistent Notifications for Admin & Team so bell & /notifications look rich
  const adminNotifCount = await Notification.countDocuments({ user: admin._id });
  if (adminNotifCount === 0) {
    await Notification.insertMany([
      {
        user: admin._id,
        type: 'high_intent_company',
        title: 'High-Intent Jewellery Account Detected',
        message: 'Zaveri Heritage Jewellers reached 90/100 High Intent after requesting a demo.',
        relatedModel: 'Company',
        relatedId: companyDocs[0]._id,
        isRead: false,
      },
      {
        user: admin._id,
        type: 'contact_inquiry',
        title: 'Demo ERP Contact Inquiry Submitted',
        message: 'Surana Solitaire Creations requested a multi-showroom RFID & GIA walkthrough.',
        relatedModel: 'Company',
        relatedId: companyDocs[2]._id,
        isRead: false,
      },
      {
        user: admin._id,
        type: 'high_intent_company',
        title: 'High-Intent Jewellery Account Detected',
        message: 'Kovai Thangam Bullion House reached 80/100 High Intent (Bullion & HUID suite).',
        relatedModel: 'Company',
        relatedId: companyDocs[3]._id,
        isRead: false,
      },
      {
        user: admin._id,
        type: 'lead_status_updated',
        title: 'Lead Converted to Enterprise Customer',
        message: 'Mehta Polki & Kundan Exports moved from Negotiation to Converted (₹14,50,000).',
        relatedModel: 'Lead',
        relatedId: leadDocs[1]._id,
        isRead: true,
        readAt: daysAgo(1),
      },
      {
        user: userMap.rep1._id,
        type: 'lead_assigned',
        title: 'New High-Value Lead Assigned',
        message: 'You were assigned 12-Showroom RFID & Live Bullion POS Suite.',
        relatedModel: 'Lead',
        relatedId: leadDocs[0]._id,
        isRead: false,
      },
      {
        user: userMap.rep2._id,
        type: 'task_due',
        title: 'Task Overdue',
        message: 'Task "Share Soni Bridal karigar loss case study" passed its due date.',
        relatedModel: 'Task',
        relatedId: null,
        isRead: false,
      },
    ]);
  }

  const summary = {
    users: await User.countDocuments(),
    companies: await Company.countDocuments(),
    contacts: await Contact.countDocuments(),
    leads: await Lead.countDocuments(),
    activities: await Activity.countDocuments(),
    campaigns: await Campaign.countDocuments(),
    campaignAccounts: await CampaignAccount.countDocuments(),
    tasks: await Task.countDocuments(),
    notifications: await Notification.countDocuments(),
  };

  console.log('MarketPulse Demo Data Seed Complete:', JSON.stringify(summary));
  process.exit(0);
};

runSeedDemo().catch((err) => {
  console.error('Failed to seed demo data:', err.message);
  process.exit(1);
});
