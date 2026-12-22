import type { MentorResponse, MentorSource } from './mentor.types';

// Grounding rules from Context and doc/rules.md §5 and PRD.md §8.
export const MENTOR_RULES = [
  'Answer only from the approved resource catalogue and the student’s own learning path.',
  'Cite the title and link of every source you rely on; never invent URLs.',
  'Say when no good source exists and suggest a safe next step instead of guessing.',
  'Never promise grades, jobs, placements, certificates, salaries or institutional policies.',
  'Keep explanations short, student-level and tied to the current roadmap stage.',
] as const;

export const FALLBACK_SOURCES: MentorSource[] = [
  { title: 'SQLBolt Interactive Lessons', provider: 'SQLBolt', url: 'https://sqlbolt.com' },
  { title: 'Pandas User Guide — 10 Minutes', provider: 'Pandas', url: 'https://pandas.pydata.org/docs/user_guide/10min.html' },
  { title: 'GitHub Skills: Introduction to GitHub', provider: 'GitHub', url: 'https://skills.github.com/' },
];

const OUT_OF_SCOPE = /\b(placement|job guarantee|salary|package|marks|grade|cgpa|certificate|exam result|admission)\b/i;

export function localAnswer(question: string, pathStage?: string | null): MentorResponse {
  const lower = question.toLowerCase();

  if (OUT_OF_SCOPE.test(lower)) {
    return {
      answer: 'I can’t predict or promise placements, grades, salaries, certificates or institutional outcomes. What I can do is help you build the skills for your current path step and point you to approved study material.',
      sources: pathStage ? [FALLBACK_SOURCES[2]] : FALLBACK_SOURCES,
      confidence: 'abstained',
    };
  }

  const stageLine = pathStage ? `Your current learning path step is **${pathStage}**.\n\n` : '';

  if (lower.includes('sql') || lower.includes('join')) {
    return {
      answer: `${stageLine}A \`LEFT JOIN\` keeps every row from the left table and fills unmatched right-table columns with NULL. Use it when you need a complete list of students plus their optional project scores.\n\n\`\`\`sql\nSELECT s.name, p.score\nFROM students AS s\nLEFT JOIN projects AS p ON p.student_id = s.id;\n\`\`\`\n\nStart with SQLBolt lessons 10–12, then try the same query with \`GROUP BY\` to summarise by student.`,
      sources: [FALLBACK_SOURCES[0]],
      confidence: 'grounded',
    };
  }

  if (lower.includes('python') || lower.includes('function')) {
    return {
      answer: `${stageLine}A Python function packages a reusable step: \`def clean_column(values): ...\`. Keep one responsibility per function, return the cleaned list instead of mutating globals, and add a short docstring.\n\n\`\`\`python\ndef clean_column(values):\n    """Trim whitespace and drop empty values."""\n    return [v.strip() for v in values if v and v.strip()]\n\`\`\`\n\nPractice on a small CSV from the Pandas 10-minute guide before moving to DataFrames.`,
      sources: [FALLBACK_SOURCES[1]],
      confidence: 'grounded',
    };
  }

  return {
    answer: `${stageLine}Here is a practical way to work through "${question.trim()}": break it into one concept, one short exercise, and one check you can explain back in your own words. Use only approved sources so your notes stay reliable, and connect each exercise back to your roadmap.`,
    sources: FALLBACK_SOURCES,
    confidence: 'grounded',
  };
}
