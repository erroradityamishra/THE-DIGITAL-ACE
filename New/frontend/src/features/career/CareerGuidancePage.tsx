import { Card, CardHeader, CardTitle, CardContent } from '../../components/ui/Card';
import { Badge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';
import { Checkbox } from '../../components/ui/Checkbox';

interface Skill {
  name: string;
}

interface Prerequisite {
  name: string;
}

interface PortfolioProject {
  title: string;
  techStack: string;
  difficulty: 'Beginner' | 'Intermediate' | 'Advanced';
}

interface ChecklistItem {
  id: string;
  title: string;
  description: string;
  completed: boolean;
}

interface VerifiedOpportunity {
  id: string;
  type: 'Campus Drive' | 'University Workshop';
  title: string;
  details: string;
  actionLabel: string;
  actionVariant: 'primary' | 'outline';
}

const mockSkills: Skill[] = [
  { name: 'SQL (Joins, CTEs, Window Functions)' },
  { name: 'Excel / Google Sheets (Pivot Tables)' },
  { name: 'Python (Pandas, NumPy, Matplotlib)' },
  { name: 'Power BI or Tableau Dashboards' },
];

const mockPrerequisites: Prerequisite[] = [
  { name: 'Descriptive statistics & probability' },
  { name: 'Relational database concepts' },
  { name: 'Basic programming logic' },
];

const mockPortfolioProjects: PortfolioProject[] = [
  {
    title: 'E-Commerce Sales Cohort Analysis',
    techStack: 'SQL + Power BI',
    difficulty: 'Intermediate',
  },
  {
    title: 'Campus Placement Trend Explorer',
    techStack: 'Python Pandas + Seaborn',
    difficulty: 'Beginner',
  },
];

const mockChecklistItems: ChecklistItem[] = [
  {
    id: 'quantify-outcomes',
    title: 'Quantify project outcomes',
    description: 'State dataset size, tools used, and key insight discovered.',
    completed: true,
  },
  {
    id: 'github-readmes',
    title: 'Publish 2 GitHub READMEs with charts',
    description: 'Include problem statement, SQL queries, and dashboard screenshots.',
    completed: false,
  },
  {
    id: 'sql-practice',
    title: 'Practice 15 SQL case-study questions',
    description: 'Focus on cohort retention, funnel drop-off, and top-N queries.',
    completed: false,
  },
];

const mockVerifiedOpportunities: VerifiedOpportunity[] = [
  {
    id: 'finedge-internship',
    type: 'Campus Drive',
    title: 'Summer Data Analyst Intern — FinEdge',
    details: 'Closes Jan 18 · Requires SQL & Excel',
    actionLabel: 'View details',
    actionVariant: 'primary',
  },
  {
    id: 'resume-clinic',
    type: 'University Workshop',
    title: 'Resume Clinic with Alumni Analysts',
    details: 'Jan 10 · 4:00 PM · Online',
    actionLabel: 'Register',
    actionVariant: 'outline',
  },
];

export function CareerGuidancePage() {
  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <header className="space-y-2">
        <h1 className="text-3xl font-bold sm:text-4xl">Career Guidance</h1>
        <p className="max-w-2xl text-sm text-muted">
          Explore role pathways, portfolio projects, and internship preparation tailored to your target track.
        </p>
      </header>

      {/* Role Pathway Overview & Suggested Projects + Internship Checklist */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left column - Role Pathway & Portfolio Projects */}
        <article className="lg:col-span-7 space-y-6">
          <Card variant="elevated" padding="lg">
            <CardHeader className="flex items-center justify-between gap-2 mb-6">
              <CardTitle size="lg">Data Analyst Pathway</CardTitle>
              <Badge variant="purple" size="sm">AI-Suggested Guide</Badge>
            </CardHeader>

            <CardContent className="space-y-6">
              {/* Required Skills & Prerequisites */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="p-4 rounded-md border border-border bg-surface">
                  <p className="font-semibold text-text mb-2">Required technical skills</p>
                  <ul className="list-disc pl-4 space-y-1 text-sm text-muted">
                    {mockSkills.map((skill, index) => (
                      <li key={index}>{skill.name}</li>
                    ))}
                  </ul>
                </div>
                <div className="p-4 rounded-md border border-border bg-surface">
                  <p className="font-semibold text-text mb-2">Learning prerequisites</p>
                  <ul className="list-disc pl-4 space-y-1 text-sm text-muted">
                    {mockPrerequisites.map((prereq, index) => (
                      <li key={index}>{prereq.name}</li>
                    ))}
                  </ul>
                </div>
              </div>

              {/* Suggested Portfolio Projects */}
              <div className="pt-2 space-y-3">
                <h3 className="text-title-md font-semibold text-text">Suggested portfolio projects</h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {mockPortfolioProjects.map((project, index) => (
                    <div
                      key={index}
                      className="p-4 rounded-md border border-border"
                    >
                      <p className="font-semibold text-text">{project.title}</p>
                      <p className="text-sm text-muted mt-1">
                        {project.techStack} · {project.difficulty}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            </CardContent>
          </Card>
        </article>

        {/* Right column - Internship & Resume Checklist */}
        <article className="lg:col-span-5 space-y-6">
          <Card variant="elevated" padding="lg">
            <CardHeader className="mb-4">
              <CardTitle size="lg">Internship & resume checklist</CardTitle>
            </CardHeader>
            <CardContent>
              <ul className="divide-y divide-border" role="list">
                {mockChecklistItems.map((item) => (
                  <li key={item.id} className="py-3">
                    <Checkbox
                      checked={item.completed}
                      onChange={() => {}}
                      label={item.title}
                      description={item.description}
                      fullWidth
                      disabled
                    />
                  </li>
                ))}
              </ul>
            </CardContent>
          </Card>
        </article>
      </section>

      {/* Verified Opportunities */}
      <section className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h2 className="text-2xl font-bold text-text">Verified student opportunities</h2>
            <p className="text-sm text-muted mt-1">
              Clearly separated from AI-suggested practice ideas — sourced via your university placement cell.
            </p>
          </div>
          <Badge variant="mint" size="sm">
            Verified
          </Badge>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {mockVerifiedOpportunities.map((opportunity) => (
            <Card
              key={opportunity.id}
              variant="elevated"
              padding="md"
              className="flex items-center justify-between gap-4"
            >
              <div className="flex flex-col gap-1">
                <Badge variant="success" size="sm" className="w-fit">
                  Verified {opportunity.type}
                </Badge>
                <h3 className="text-title-md font-semibold text-text">{opportunity.title}</h3>
                <p className="text-sm text-muted">{opportunity.details}</p>
              </div>
              <Button
                variant={opportunity.actionVariant}
                size="sm"
                className="shrink-0 rounded-full"
              >
                {opportunity.actionLabel}
              </Button>
            </Card>
          ))}
        </div>
      </section>
    </div>
  );
}