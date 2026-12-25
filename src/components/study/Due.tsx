import { useState } from 'react';
import type { Question as Model } from '../../core/content/questions';
import * as store from '../../core/store/records';
import Question from '../assessment/Question';

export interface DueProps {
  due: store.Card[];
  questions: Model[];
  image: { src: string; alt: string };
  onSaved: () => void;
}
const pictured = ['image-identification', 'anatomy-labelling'];

/** One revision session over the due cards. */
export default function Due({ due, questions, image, onSaved }: DueProps) {
  const [reviewing, setReviewing] = useState<string[]>([]);
  // The list is fixed when a session starts, so answered cards stay on screen with their feedback.
  const session = reviewing.map((id) => questions.find((q) => q.id === id)).filter((q): q is Model => q !== undefined);
  if (!session.length) {
    return due.length > 0 ? (
      <button type="button" className="primary" onClick={() => setReviewing(due.map((c) => c.cardId))}>Start revision</button>
    ) : null;
  }
  return (
    <>
      {session.map((q) => (
        <Question key={q.id} question={q} mode="review" image={pictured.includes(q.format) ? image : undefined} onSaved={onSaved} />
      ))}
      <button type="button" onClick={() => setReviewing([])}>Finish revision</button>
    </>
  );
}
