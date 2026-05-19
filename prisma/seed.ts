import { hashSync } from "bcryptjs";
import { demoPassword } from "../lib/constants";
import { prisma } from "../lib/db";
import type { OpportunityType, Role } from "../lib/model-types";
import { slugify } from "../lib/utils";

const passwordHash = hashSync(demoPassword, 10);

function daysFromNow(days: number) {
  const date = new Date();
  date.setDate(date.getDate() + days);
  return date;
}

async function createUser(name: string, email: string, role: Role, headline: string, skills: string) {
  return prisma.user.create({
    data: {
      name,
      email,
      role,
      passwordHash,
      profile: {
        create: {
          headline,
          location: "Windhoek, Namibia",
          phone: "+264 81 000 0000",
          bio: `${name} uses NamiConnect to find and create high-quality opportunities across Namibia.`,
          skills,
          resumePath: role === "JOB_SEEKER" ? "data/uploads/demo-resume.pdf" : null
        }
      }
    }
  });
}

async function main() {
  await prisma.session.deleteMany();
  await prisma.auditEvent.deleteMany();
  await prisma.sessionEvent.deleteMany();
  await prisma.message.deleteMany();
  await prisma.notification.deleteMany();
  await prisma.savedOpportunity.deleteMany();
  await prisma.application.deleteMany();
  await prisma.opportunity.deleteMany();
  await prisma.user.updateMany({ data: { companyId: null } });
  await prisma.company.deleteMany();
  await prisma.profile.deleteMany();
  await prisma.user.deleteMany();

  const seeker = await createUser(
    "Tangi Amadhila",
    "seeker@namiconnect.local",
    "JOB_SEEKER",
    "Junior product designer and frontend learner",
    "UI design, React, research, facilitation"
  );
  const seekerTwo = await createUser(
    "Selma Haimbodi",
    "selma@namiconnect.local",
    "JOB_SEEKER",
    "Data analyst building public-impact dashboards",
    "SQL, Excel, Python, storytelling"
  );
  const employer = await createUser(
    "Martha Iyambo",
    "employer@namiconnect.local",
    "EMPLOYER",
    "People and innovation lead",
    "Hiring, mentorship, program management"
  );
  const admin = await createUser(
    "NamiConnect Admin",
    "admin@namiconnect.local",
    "ADMIN",
    "Platform operations",
    "Moderation, analytics, support"
  );

  const company = await prisma.company.create({
    data: {
      ownerId: employer.id,
      name: "NamTech Labs",
      slug: "namtech-labs",
      description:
        "NamTech Labs creates digital products and practical learning programs for emerging Namibian talent.",
      industry: "Technology and innovation",
      location: "Windhoek, Namibia",
      website: "https://namtech.example",
      logoColor: "#0f9f8d",
      verified: true
    }
  });
  await prisma.user.update({ where: { id: employer.id }, data: { companyId: company.id } });

  const civicCompany = await prisma.company.create({
    data: {
      ownerId: admin.id,
      name: "Civic Skills Hub",
      slug: "civic-skills-hub",
      description: "A partner hub offering public-interest trainings, bursary calls, and community events.",
      industry: "Education and civic technology",
      location: "Swakopmund, Namibia",
      website: "https://civicskills.example",
      logoColor: "#7567d8",
      verified: true
    }
  });

  const opportunityInputs = [
    {
      title: "Junior Frontend Developer",
      type: "JOB" as OpportunityType,
      companyId: company.id,
      createdById: employer.id,
      location: "Windhoek",
      remoteMode: "Hybrid",
      summary: "Build mobile-friendly interfaces for financial inclusion products.",
      description:
        "Join a small product team shipping React and Next.js tools for Namibian SMEs. You will work with designers, APIs, and customers every week.",
      requirements: "React basics, CSS fundamentals, Git workflow, curiosity, and strong communication.",
      perks: "Mentorship, transport support, learning budget, flexible hybrid schedule.",
      deadline: daysFromNow(21),
      startDate: daysFromNow(35),
      endDate: null,
      capacity: 2
    },
    {
      title: "Nami Climate Hackathon",
      type: "HACKATHON" as OpportunityType,
      companyId: company.id,
      createdById: employer.id,
      location: "Windhoek Innovation Village",
      remoteMode: "In person",
      summary: "A weekend challenge for climate resilience ideas and prototypes.",
      description:
        "Participants will build practical concepts around drought planning, community alerts, and sustainable logistics.",
      requirements: "Open to designers, builders, analysts, students, and community organizers.",
      perks: "Mentors, meals, certificates, demo day, and finalist incubation support.",
      deadline: daysFromNow(14),
      startDate: daysFromNow(28),
      endDate: daysFromNow(30),
      capacity: 80
    },
    {
      title: "Data Skills Bootcamp",
      type: "TRAINING" as OpportunityType,
      companyId: civicCompany.id,
      createdById: admin.id,
      location: "Online",
      remoteMode: "Remote",
      summary: "Four weeks of spreadsheet, SQL, and dashboard training for early-career talent.",
      description:
        "Learn how to clean data, answer business questions, and present findings with confidence.",
      requirements: "Laptop access, basic spreadsheet knowledge, and commitment to weekly sessions.",
      perks: "Certificate, portfolio project, peer group, and employer showcase.",
      deadline: daysFromNow(10),
      startDate: daysFromNow(18),
      endDate: daysFromNow(46),
      capacity: 35
    },
    {
      title: "Product Operations Internship",
      type: "INTERNSHIP" as OpportunityType,
      companyId: company.id,
      createdById: employer.id,
      location: "Windhoek",
      remoteMode: "On site",
      summary: "Support research, documentation, and delivery operations for product teams.",
      description:
        "A structured three-month internship with hands-on exposure to customer discovery, delivery planning, and quality checks.",
      requirements: "Organized, clear writing, comfortable with spreadsheets, and eager to learn product work.",
      perks: "Monthly stipend, mentor check-ins, and reference letter for successful completion.",
      deadline: daysFromNow(25),
      startDate: daysFromNow(40),
      endDate: daysFromNow(130),
      capacity: 3
    },
    {
      title: "Women in Digital Scholarship",
      type: "SCHOLARSHIP" as OpportunityType,
      companyId: civicCompany.id,
      createdById: admin.id,
      location: "Namibia",
      remoteMode: "Hybrid",
      summary: "Scholarship support for women entering digital design, support, or analytics careers.",
      description:
        "Recipients receive course funding, mentorship, and guided career preparation through partner companies.",
      requirements: "Motivation statement, proof of Namibian residency, and availability for mentorship.",
      perks: "Course funding, mentor network, community showcase, and career coaching.",
      deadline: daysFromNow(32),
      startDate: daysFromNow(50),
      endDate: daysFromNow(170),
      capacity: 12
    },
    {
      title: "Founder Fireside: Building for Namibia",
      type: "EVENT" as OpportunityType,
      companyId: company.id,
      createdById: employer.id,
      location: "Windhoek",
      remoteMode: "Hybrid",
      summary: "A practical evening event with founders, operators, and early-career builders.",
      description:
        "Hear honest lessons about product-market fit, hiring, customer support, and sustainable growth.",
      requirements: "Open to students, founders, job seekers, and company teams.",
      perks: "Networking, Q&A, resource pack, and community invitations.",
      deadline: daysFromNow(8),
      startDate: daysFromNow(12),
      endDate: daysFromNow(12),
      capacity: 120
    }
  ];

  const opportunities = await Promise.all(
    opportunityInputs.map((item) =>
      prisma.opportunity.create({
        data: {
          ...item,
          slug: slugify(item.title),
          status: "PUBLISHED"
        }
      })
    )
  );

  const draft = await prisma.opportunity.create({
    data: {
      title: "AI Product Sprint",
      slug: "ai-product-sprint-draft",
      type: "TRAINING",
      status: "DRAFT",
      companyId: company.id,
      createdById: employer.id,
      location: "Windhoek",
      remoteMode: "Hybrid",
      summary: "Draft program for teams learning to prototype AI-assisted internal tools.",
      description: "A draft opportunity employers can finish and publish from the dashboard.",
      requirements: "Product curiosity and comfort with collaborative tools.",
      perks: "Prototype feedback and peer demos.",
      deadline: daysFromNow(20),
      startDate: daysFromNow(30),
      endDate: daysFromNow(37),
      capacity: 24
    }
  });

  const appOne = await prisma.application.create({
    data: {
      opportunityId: opportunities[1].id,
      userId: seeker.id,
      status: "SHORTLISTED",
      coverNote:
        "I want to apply design and frontend skills to climate problems that affect communities directly.",
      resumePath: "data/uploads/demo-resume.pdf"
    }
  });
  await prisma.application.create({
    data: {
      opportunityId: opportunities[0].id,
      userId: seeker.id,
      status: "SUBMITTED",
      coverNote: "I have been practicing React and would value a mentored junior role.",
      resumePath: "data/uploads/demo-resume.pdf"
    }
  });
  await prisma.application.create({
    data: {
      opportunityId: opportunities[2].id,
      userId: seekerTwo.id,
      status: "ACCEPTED",
      coverNote: "I want to sharpen my dashboard portfolio with a structured data program.",
      resumePath: "data/uploads/selma-resume.pdf"
    }
  });

  await prisma.savedOpportunity.createMany({
    data: [
      { opportunityId: opportunities[2].id, userId: seeker.id },
      { opportunityId: opportunities[4].id, userId: seeker.id },
      { opportunityId: opportunities[5].id, userId: seekerTwo.id }
    ]
  });

  await prisma.message.createMany({
    data: [
      {
        senderId: employer.id,
        recipientId: seeker.id,
        opportunityId: opportunities[1].id,
        body: "Thanks for applying to the hackathon. Your motivation note stood out."
      },
      {
        senderId: seeker.id,
        recipientId: employer.id,
        opportunityId: opportunities[1].id,
        body: "Thank you. I am excited to contribute UX research and prototype work."
      }
    ]
  });

  await prisma.notification.createMany({
    data: [
      {
        userId: seeker.id,
        title: "Application shortlisted",
        body: "NamTech Labs shortlisted you for Nami Climate Hackathon.",
        category: "application",
        link: "/seeker/applications"
      },
      {
        userId: seeker.id,
        title: "New training match",
        body: "Data Skills Bootcamp matches your saved interests.",
        category: "opportunity",
        link: "/opportunities/data-skills-bootcamp"
      },
      {
        userId: employer.id,
        title: "Draft needs review",
        body: `${draft.title} is still in draft status.`,
        category: "employer",
        link: "/employer/opportunities"
      }
    ]
  });

  await prisma.sessionEvent.create({
    data: {
      title: "Hackathon orientation call",
      companyId: company.id,
      applicantId: seeker.id,
      applicationId: appOne.id,
      opportunityId: opportunities[1].id,
      scheduledAt: daysFromNow(7),
      location: "Google Meet",
      notes: "Confirm availability, interests, and preferred challenge theme."
    }
  });

  await prisma.auditEvent.createMany({
    data: [
      {
        actorId: admin.id,
        action: "SEED_PLATFORM",
        entityType: "Platform",
        entityId: "namiconnect",
        metadata: "Initial local MVP seed"
      },
      {
        actorId: employer.id,
        action: "CREATE_OPPORTUNITY",
        entityType: "Opportunity",
        entityId: opportunities[1].id,
        metadata: "Hackathon"
      }
    ]
  });

  console.log("Seeded NamiConnect");
  console.log(`Demo password: ${demoPassword}`);
}

main()
  .catch((error) => {
    console.error(error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
