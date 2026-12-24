/** Build-time only: questions with the subjects and topics their objectives belong to. */
import type { PoolItem } from '../engines/test';
import type { Question } from './content/questions';

interface Topic {
  id: string;
  title: string;
  subjectIds: string[];
  objectives: { id: string }[];
}

export function poolOf(questions: Question[], topics: Topic[], subjectNames: Record<string, string>): PoolItem[] {
  return questions.map((question) => {
    const found = topics.filter((t) => t.objectives.some((o) => question.objectiveIds.includes(o.id)));
    return {
      question,
      topics: found.map((t) => t.title),
      subjects: [...new Set(found.flatMap((t) => t.subjectIds.map((id) => subjectNames[id] ?? id)))],
    };
  });
}
