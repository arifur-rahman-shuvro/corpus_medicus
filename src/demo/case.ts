/** An invented, non-medical fault-finding case for trying out the Clinical Lab. */
import type { CaseRecord } from '../core/content/cases';

export const stiffBicycle: CaseRecord = {
  id: 'case.demo-bicycle',
  schemaVersion: 1,
  version: 1,
  status: 'draft',
  updated: '2026-12-24',
  title: 'Demo case: a bicycle that is hard to pedal',
  summary: 'A rider says the ride to work has become tiring. Find out why, one step at a time.',
  fictional: true,
  difficulty: 'beginner',
  subjectIds: ['subject.demo'],
  conceptIds: ['concept.demo'],
  objectiveIds: ['objective.demo-1'],
  referenceIds: [],
  uncertainty: 'A slow leak and a tyre that was never pumped up can look the same on one visit. Checking again the next day tells them apart.',
  steps: [
    { id: 'presentation', kind: 'presentation', information: ['Sam, an invented rider, says pedalling has felt heavy for a week.'] },
    {
      id: 'history', kind: 'history', information: ['The bicycle was fine last month. There has been no crash.'],
      decision: {
        question: 'What would you ask first?', multiple: false,
        options: [
          { id: 'change', text: 'What changed about a week ago?', correct: true, feedback: 'Linking the start of a problem to a change narrows the search quickly.' },
          { id: 'colour', text: 'What colour is the frame?', correct: false, feedback: 'Easy to ask, but it cannot separate one cause from another.' },
          { id: 'replace', text: 'Would you like a new bicycle?', correct: false, feedback: 'This jumps to a solution before the problem is known.' },
        ],
      },
    },
    {
      id: 'examination', kind: 'examination',
      information: ['Sam rode over broken glass eight days ago.', 'The back tyre gives way easily when pressed. The wheel spins freely when lifted and the brakes do not touch it.'],
      decision: {
        question: 'Which checks would help now?', multiple: true,
        options: [
          { id: 'pressure', text: 'Measure the tyre pressure', correct: true, feedback: 'It turns “feels soft” into a number you can compare.' },
          { id: 'soap', text: 'Brush soapy water on the tyre and valve', correct: true, feedback: 'Bubbles show where air is escaping.' },
          { id: 'chain', text: 'Replace the chain', correct: false, feedback: 'That is a repair, not a check, and nothing points to the chain yet.' },
        ],
      },
    },
    {
      id: 'investigations', kind: 'investigations',
      information: ['Pressure: 20 psi. The tyre wall says 50 to 80 psi.', 'Soapy water bubbles slowly at one spot on the tread. The valve shows no bubbles.'],
      decision: {
        question: 'What is the most likely cause?', multiple: false,
        options: [
          { id: 'puncture', text: 'A slow puncture in the tube', correct: true, feedback: 'Low pressure, glass on the road and bubbles on the tread all fit.' },
          { id: 'valve', text: 'A leaking valve', correct: false, feedback: 'Worth thinking of, but the valve made no bubbles.' },
          { id: 'brake', text: 'A rubbing brake', correct: false, feedback: 'It would make pedalling heavy, but the wheel spins freely.' },
        ],
      },
    },
    {
      id: 'management', kind: 'management', jurisdiction: 'Demo workshop', guidanceDate: '2026-12-24',
      information: ['The glass is a small splinter still stuck in the tread.'],
      decision: {
        question: 'What should be done?', multiple: false,
        options: [
          { id: 'repair', text: 'Remove the splinter, then patch or replace the tube', correct: true, feedback: 'It deals with the leak and with what caused it.' },
          { id: 'pump', text: 'Pump the tyre up and send Sam off', correct: false, feedback: 'The pressure will fall again while the hole and splinter remain.' },
        ],
      },
    },
  ],
};
