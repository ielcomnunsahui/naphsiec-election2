// Placeholder NAPHS content. Replaced by Executive Admin-managed data in a later phase.

export const NAPHS = {
  name: "Nigerian Association of Public Health Students",
  chapter: "Al-Hikmah University Chapter, Ilorin",
  short: "NAPHS",
  tagline: "Advancing public health through knowledge, service and leadership.",
  founded: "2014",
  email: "naphs@alhikmah.edu.ng",
  phone: "+234 800 000 0000",
};

export const MISSION =
  "To develop competent, ethical and socially responsible public health professionals through academic excellence, advocacy and community service.";

export const VISION =
  "To be the most influential student public health body in Nigeria — driving measurable health impact in our communities.";

export const CORE_VALUES = [
  { title: "Integrity", body: "We hold ourselves to transparent, accountable conduct in every office we hold." },
  { title: "Service", body: "Community health outreach is the heartbeat of our association." },
  { title: "Excellence", body: "Academic rigour and professional competence guide our programmes." },
  { title: "Equity", body: "Health is a right. We advocate for the underserved without exception." },
  { title: "Collaboration", body: "We build with faculty, alumni, partners and sister associations." },
  { title: "Innovation", body: "We use digital tools to make governance and learning accessible." },
];

export const OBJECTIVES = [
  "Promote the academic and professional interests of public health students.",
  "Foster unity and cooperation among members of the association.",
  "Organise health education, screening and outreach programmes.",
  "Represent students before the department, faculty and university authorities.",
  "Maintain a credible, constitutionally guided electoral process.",
  "Preserve institutional memory through documentation and archives.",
];

export const HISTORY = [
  {
    year: "2014",
    title: "Association inaugurated",
    body: "NAPHS Al-Hikmah Chapter is formed by the pioneer set of Public Health students.",
  },
  {
    year: "2017",
    title: "First Public Health Week",
    body: "A week of screenings, lectures and community outreach becomes an annual tradition.",
  },
  {
    year: "2019",
    title: "Constitution ratified",
    body: "The chapter adopts a written constitution defining executive, legislative and electoral arms.",
  },
  {
    year: "2022",
    title: "Research culture",
    body: "Student seminar and project archive established to preserve academic output.",
  },
  {
    year: "2025",
    title: "NAPHSIEC digital elections",
    body: "The chapter moves to a fully electronic, auditable voting platform.",
  },
  {
    year: "2026",
    title: "NAPHS Digital Ecosystem",
    body: "Library, research repository, media and governance modules go online.",
  },
];

export const ACHIEVEMENTS = [
  "Over 10,000 community members reached through free health screenings.",
  "Consistent representation at national NAPHS conventions.",
  "Best Student Association award, Faculty of Basic Medical Sciences.",
  "First chapter in the university to run fully electronic elections.",
  "Annual health newsletter published without interruption since 2019.",
];

export const DEPARTMENT_OVERVIEW =
  "The Department of Public Health trains professionals in epidemiology, health promotion, environmental health, biostatistics and health policy. Students combine classroom learning with field practicum, community diagnosis and a final-year research project.";

export const ACCREDITATION = [
  { year: "2013", body: "Programme approved by the National Universities Commission." },
  { year: "2016", body: "First full accreditation visit passed." },
  { year: "2021", body: "Accreditation renewed with commendation on facilities." },
  { year: "2024", body: "Curriculum reviewed to align with CCMAS standards." },
];

export type Person = {
  name: string;
  role: string;
  bio?: string;
  session?: string;
};

export const UNIVERSITY_LEADERSHIP: Person[] = [
  { name: "Placeholder Name", role: "Founder / Chancellor" },
  { name: "Placeholder Name", role: "Vice Chancellor" },
  { name: "Placeholder Name", role: "Registrar" },
  { name: "Placeholder Name", role: "Provost, College of Health Sciences" },
  { name: "Placeholder Name", role: "Dean, Faculty of Basic Medical Sciences" },
  { name: "Placeholder Name", role: "Dean, Faculty of Nursing Sciences" },
  { name: "Placeholder Name", role: "Faculty Officer" },
];

export const DEPARTMENT_STAFF: Person[] = [
  { name: "Placeholder Name", role: "Head of Department" },
  { name: "Placeholder Name", role: "Senior Lecturer — Epidemiology" },
  { name: "Placeholder Name", role: "Lecturer I — Health Promotion" },
  { name: "Placeholder Name", role: "Lecturer II — Environmental Health" },
  { name: "Placeholder Name", role: "Assistant Lecturer — Biostatistics" },
];

export const NON_ACADEMIC_STAFF: Person[] = [
  { name: "Placeholder Name", role: "Departmental Secretary" },
  { name: "Placeholder Name", role: "Laboratory Technologist" },
  { name: "Placeholder Name", role: "Administrative Officer" },
];

/**
 * Academic session label, rolling over automatically on 30 October each year.
 * Before 30 October the session is (year-1)/year; from 30 October it is year/(year+1).
 */
export function academicSessionLabel(now: Date = new Date()) {
  const year = now.getFullYear();
  const rollover = new Date(year, 9, 30); // 30 October
  const start = now >= rollover ? year : year - 1;
  return `${start}/${start + 1}`;
}

export const CURRENT_SESSION = academicSessionLabel();


export const EXECUTIVE_COUNCIL: Person[] = [
  { name: "Placeholder Name", role: "President", session: CURRENT_SESSION },
  { name: "Placeholder Name", role: "Vice President", session: CURRENT_SESSION },
  { name: "Placeholder Name", role: "General Secretary", session: CURRENT_SESSION },
  { name: "Placeholder Name", role: "Assistant General Secretary", session: CURRENT_SESSION },
  { name: "Placeholder Name", role: "Financial Secretary", session: CURRENT_SESSION },
  { name: "Placeholder Name", role: "Treasurer", session: CURRENT_SESSION },
  { name: "Placeholder Name", role: "Director of Socials", session: CURRENT_SESSION },
  { name: "Placeholder Name", role: "Public Relations Officer", session: CURRENT_SESSION },
  { name: "Placeholder Name", role: "Director of Health & Welfare", session: CURRENT_SESSION },
  { name: "Placeholder Name", role: "Sports Director", session: CURRENT_SESSION },
];

export const LEGISLATIVE_COUNCIL: Person[] = [
  { name: "Placeholder Name", role: "Senate President", session: CURRENT_SESSION },
  { name: "Placeholder Name", role: "Deputy Senate President", session: CURRENT_SESSION },
  { name: "Placeholder Name", role: "Clerk of the House", session: CURRENT_SESSION },
  { name: "Placeholder Name", role: "Senator — 100 Level", session: CURRENT_SESSION },
  { name: "Placeholder Name", role: "Senator — 200 Level", session: CURRENT_SESSION },
  { name: "Placeholder Name", role: "Senator — 300 Level", session: CURRENT_SESSION },
  { name: "Placeholder Name", role: "Senator — 400 Level", session: CURRENT_SESSION },
];

export const ELECTORAL_COMMITTEE: Person[] = [
  { name: "Placeholder Name", role: "Chairman, NAPHSIEC", session: CURRENT_SESSION },
  { name: "Placeholder Name", role: "Secretary, NAPHSIEC", session: CURRENT_SESSION },
  { name: "Placeholder Name", role: "Returning Officer", session: CURRENT_SESSION },
  { name: "Placeholder Name", role: "ICT Officer", session: CURRENT_SESSION },
  { name: "Placeholder Name", role: "Member", session: CURRENT_SESSION },
];

export const PAST_PRESIDENTS: Person[] = [
  { name: "Placeholder Name", role: "President", session: "2024/2025" },
  { name: "Placeholder Name", role: "President", session: "2023/2024" },
  { name: "Placeholder Name", role: "President", session: "2022/2023" },
  { name: "Placeholder Name", role: "President", session: "2021/2022" },
];

export const PAST_SENATE_PRESIDENTS: Person[] = [
  { name: "Placeholder Name", role: "Senate President", session: "2024/2025" },
  { name: "Placeholder Name", role: "Senate President", session: "2023/2024" },
  { name: "Placeholder Name", role: "Senate President", session: "2022/2023" },
];

export const NEWS = [
  {
    slug: "public-health-week-2026",
    title: "Public Health Week 2026 dates announced",
    date: "2026-07-12",
    excerpt:
      "The association will host a week of free screenings, lectures and a community outreach in Adewole community.",
    category: "Events",
  },
  {
    slug: "research-day",
    title: "Departmental Research Day records highest submissions yet",
    date: "2026-06-28",
    excerpt:
      "Final-year students presented 42 projects spanning maternal health, nutrition and environmental exposure.",
    category: "Research",
  },
  {
    slug: "library-launch",
    title: "Digital Library opens to all registered students",
    date: "2026-06-04",
    excerpt:
      "Course materials for 100 through 500 level are now searchable by course code, lecturer and session.",
    category: "Announcement",
  },
];

export const RESEARCH_SPOTLIGHT = [
  {
    title: "Determinants of Antenatal Care Uptake in Peri-Urban Ilorin",
    author: "Placeholder Author",
    supervisor: "Placeholder Supervisor",
    session: "2025/2026",
    abstract:
      "A cross-sectional study of 384 women examining distance, cost and spousal support as predictors of antenatal attendance.",
  },
  {
    title: "Household Water Quality and Diarrhoeal Disease in Asa LGA",
    author: "Placeholder Author",
    supervisor: "Placeholder Supervisor",
    session: "2024/2025",
    abstract:
      "Bacteriological assessment of 120 household water samples alongside a two-week symptom diary.",
  },
  {
    title: "Knowledge of Cervical Cancer Screening Among Undergraduates",
    author: "Placeholder Author",
    supervisor: "Placeholder Supervisor",
    session: "2024/2025",
    abstract:
      "Assessment of awareness, attitude and uptake of Pap smear services among 300 female students.",
  },
];

export const LIBRARY_PREVIEW = [
  { level: "100 Level", code: "PHS 101", title: "Introduction to Public Health", type: "PDF" },
  { level: "200 Level", code: "PHS 204", title: "Principles of Epidemiology", type: "PPT" },
  { level: "300 Level", code: "PHS 312", title: "Biostatistics II", type: "PDF" },
  { level: "400 Level", code: "PHS 408", title: "Health Policy & Management", type: "DOCX" },
  { level: "500 Level", code: "PHS 502", title: "Research Methods & Project", type: "Link" },
];

export const ALUMNI_SPOTLIGHT = [
  {
    name: "Placeholder Alumnus",
    year: "2019",
    position: "Monitoring & Evaluation Officer",
    organization: "State Primary Health Care Board",
  },
  {
    name: "Placeholder Alumnus",
    year: "2020",
    position: "Programme Associate",
    organization: "International Health NGO",
  },
  {
    name: "Placeholder Alumnus",
    year: "2021",
    position: "Public Health Analyst",
    organization: "Federal Ministry of Health",
  },
];

export const PHW_HIGHLIGHTS = [
  { title: "Free BP & glucose screening", body: "Over 600 community members screened in three days." },
  { title: "Health talk series", body: "Sessions on nutrition, mental health and sanitation." },
  { title: "School outreach", body: "Hand hygiene demonstrations across four primary schools." },
  { title: "Blood donation drive", body: "Partnership with the state blood transfusion service." },
];

export const CONSTITUTION = [
  {
    article: "Article I",
    title: "Name and Chapter",
    clauses: [
      "The association shall be known as the Nigerian Association of Public Health Students (NAPHS), Al-Hikmah University Chapter.",
      "The association is a recognised departmental student body of the Department of Public Health, operating under the authority of the university and the national body of NAPHS.",
    ],
  },
  {
    article: "Article II",
    title: "Aims and Objectives",
    clauses: [
      "To promote the academic, professional and social welfare of all public health students of the chapter.",
      "To foster unity, discipline and mutual respect among members.",
      "To advance community health education, advocacy and service within and beyond the university.",
      "To represent the collective interest of members before the department, faculty and university authorities.",
    ],
  },
  {
    article: "Article III",
    title: "Membership",
    clauses: [
      "Membership shall be open to all bona fide students duly registered in the Department of Public Health.",
      "Every member in good standing shall have the right to vote and to be voted for, subject to the provisions of this constitution.",
      "Membership ceases upon graduation, withdrawal or expulsion from the university.",
    ],
  },
  {
    article: "Article IV",
    title: "Organs of the Association",
    clauses: [
      "The organs of the association shall be the General Assembly, the Executive Council, the Legislative Council and the Independent Electoral Committee (NAPHSIEC).",
      "The General Assembly, comprising all members, shall be the highest decision-making organ.",
      "The Executive Council shall be responsible for the day-to-day administration of the association.",
      "The Legislative Council shall make bye-laws, approve budgets and exercise oversight over the Executive Council.",
    ],
  },
  {
    article: "Article V",
    title: "Elections",
    clauses: [
      "All elections shall be conducted by the Independent Electoral Committee (NAPHSIEC) in a free, fair, transparent and credible manner.",
      "Voting shall be by secret ballot on the principle of one student, one vote.",
      "Only members whose eligibility has been verified by NAPHSIEC may register as voters.",
      "Results shall be published by NAPHSIEC and shall be auditable by the General Assembly.",
    ],
  },
  {
    article: "Article VI",
    title: "Tenure and Removal from Office",
    clauses: [
      "Officers shall hold office for one academic session and may not serve more than two consecutive terms in the same office.",
      "An officer may be removed for gross misconduct, financial impropriety or persistent absenteeism by a two-thirds majority of the Legislative Council.",
    ],
  },
  {
    article: "Article VII",
    title: "Finance",
    clauses: [
      "The funds of the association shall be derived from dues, levies approved by the General Assembly, donations and grants.",
      "The Financial Secretary and Treasurer shall keep proper books of account which shall be open to audit at any time.",
      "The Executive Council shall present an audited statement of account to the General Assembly at the end of each session.",
    ],
  },
  {
    article: "Article VIII",
    title: "Amendment of the Constitution",
    clauses: [
      "Any proposal to amend this constitution shall be submitted in writing to the Legislative Council.",
      "An amendment shall be effective only when passed by a two-thirds majority of the General Assembly and ratified by the departmental authority.",
    ],
  },
];
