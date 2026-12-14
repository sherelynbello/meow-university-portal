function buildNumberSeriesQuestions(startIdx, count) {
  const list = [];
  for (let i = 0; i < count; i++) {
    const base = (i % 5) + 2;
    const step = ((i % 4) + 2) * 3;
    const a = base;
    const b = a + step;
    const c = b + step;
    const d = c + step;
    const ansVal = d + step;
    list.push({
      q: `${startIdx + i}. Number Series: What comes next in ${a}, ${b}, ${c}, ${d}, ___?`,
      opts: [String(ansVal - 2), String(ansVal), String(ansVal + 3), String(ansVal + 6)],
      ans: 1
    });
  }
  return list;
}

function buildMathQuestions(startIdx, count) {
  const list = [];
  for (let i = 0; i < count; i++) {
    const x = (i % 9) + 2;
    const m = (i % 4) + 3;
    const c = (i % 7) + 4;
    const rhs = m * x + c;
    list.push({
      q: `${startIdx + i}. Algebra: If ${m}x + ${c} = ${rhs}, what is the value of x?`,
      opts: [String(x - 1), String(x + 1), String(x), String(x + 2)],
      ans: 2
    });
  }
  return list;
}

const VERBAL_CORE = [
  { q: 'Verbal Analogy: BOOK is to READING as FORK is to ___?', opts: ['DRAWING', 'WRITING', 'EATING', 'SLEEPING'], ans: 2 },
  { q: 'Syllogism: All cats are mammals. Whiskers is a cat. Therefore:', opts: ['Whiskers is not a mammal', 'Whiskers is a mammal', 'All mammals are cats', 'Cannot be determined'], ans: 1 },
  { q: 'Synonym: Which word is closest in meaning to DILIGENT?', opts: ['Lazy', 'Hardworking', 'Careless', 'Timid'], ans: 1 },
  { q: 'Antonym: Which word is the opposite of ABUNDANT?', opts: ['Plentiful', 'Scarce', 'Generous', 'Vast'], ans: 1 },
  { q: 'Verbal Analogy: DOCTOR is to HOSPITAL as TEACHER is to ___?', opts: ['COURT', 'SCHOOL', 'BANK', 'STUDIO'], ans: 1 },
  { q: 'Logic: If all A are B, and all B are C, then all A are definitely:', opts: ['C', 'D', 'Not C', 'Unknown'], ans: 0 },
  { q: 'Synonym: Which word is closest in meaning to CONCISE?', opts: ['Lengthy', 'Brief', 'Confusing', 'Loud'], ans: 1 },
  { q: 'Antonym: Which word is the opposite of TRANSPARENT?', opts: ['Clear', 'Opaque', 'Bright', 'Smooth'], ans: 1 },
  { q: 'Pattern: If MEOW is coded as NFPX (+1 per letter), how is CAT coded?', opts: ['DBU', 'BZS', 'DCV', 'EBU'], ans: 0 },
  { q: 'Grammar: Choose the correct sentence:', opts: ['She don’t like apples.', 'She doesn’t likes apples.', 'She doesn’t like apples.', 'She not like apples.'], ans: 2 },
  { q: 'Verbal Analogy: BIRD is to FLY as FISH is to ___?', opts: ['RUN', 'SWIM', 'CLIMB', 'HOP'], ans: 1 },
  { q: 'Synonym: Which word means the same as RESILIENT?', opts: ['Fragile', 'Adaptable', 'Rigid', 'Weak'], ans: 1 },
  { q: 'Antonym: Which word is the opposite of OPTIMISTIC?', opts: ['Hopeful', 'Pessimistic', 'Cheerful', 'Confident'], ans: 1 },
  { q: 'Reading Logic: "No reptiles have fur. Snakes are reptiles." Therefore:', opts: ['Snakes have fur', 'No snakes have fur', 'Some snakes have fur', 'All fur is on snakes'], ans: 1 },
  { q: 'Verbal Analogy: PAINTER is to BRUSH as WRITER is to ___?', opts: ['HAMMER', 'PEN', 'CHISEL', 'CAMERA'], ans: 1 },
  { q: 'Synonym: Which word is closest in meaning to INNOVATIVE?', opts: ['Traditional', 'Creative', 'Outdated', 'Ordinary'], ans: 1 },
  { q: 'Antonym: Which word is the opposite of EXPAND?', opts: ['Grow', 'Contract', 'Spread', 'Enlarge'], ans: 1 },
  { q: 'Word Puzzle: Which word does NOT belong to the group?', opts: ['Triangle', 'Square', 'Circle', 'Red'], ans: 3 },
  { q: 'Logic: Today is Monday. What day will it be in 10 days?', opts: ['Wednesday', 'Thursday', 'Friday', 'Saturday'], ans: 1 },
  { q: 'Science Fact: Which gas do plants primarily absorb for photosynthesis?', opts: ['Oxygen', 'Nitrogen', 'Carbon Dioxide', 'Helium'], ans: 2 }
];

export const ADMISSION_QUESTIONS_50 = [
  ...VERBAL_CORE.map((item, idx) => ({ q: `${idx + 1}. ${item.q}`, opts: item.opts, ans: item.ans })),
  ...buildNumberSeriesQuestions(21, 15),
  ...buildMathQuestions(36, 15)
];

const COURSE_SEEDS = {
  COE: [
    { q: 'What is the SI unit of Force?', opts: ['Joule', 'Watt', 'Newton', 'Pascal'], ans: 2 },
    { q: 'What is the derivative of x² with respect to x?', opts: ['x', '2x', 'x²', '2'], ans: 1 },
    { q: 'What is the sum of interior angles of a triangle?', opts: ['90°', '180°', '270°', '360°'], ans: 1 },
    { q: 'Which instrument measures horizontal and vertical angles in surveying?', opts: ['Theodolite', 'Barometer', 'Ammeter', 'Calipers'], ans: 0 },
    { q: 'Concrete is strongest under which type of stress?', opts: ['Tension', 'Compression', 'Torsion', 'Shear'], ans: 1 },
    { q: 'What is the SI unit of Pressure?', opts: ['Newton', 'Pascal', 'Joule', 'Kelvin'], ans: 1 },
    { q: 'Which steel component resists tensile stress in reinforced concrete?', opts: ['Aggregate', 'Rebar', 'Gravel', 'Lime'], ans: 1 },
    { q: 'A beam supported only at one end is called a:', opts: ['Simply supported beam', 'Cantilever beam', 'Continuous beam', 'Fixed arch'], ans: 1 },
    { q: 'What is the approximate acceleration due to gravity on Earth?', opts: ['9.81 m/s²', '6.67 m/s²', '3.14 m/s²', '12.5 m/s²'], ans: 0 },
    { q: 'Ohm’s Law states that Voltage equals:', opts: ['Current × Resistance', 'Power ÷ Current', 'Resistance ÷ Current', 'Work × Time'], ans: 0 }
  ],
  COED: [
    { q: 'Which learning theory emphasizes observable behavior and reinforcement?', opts: ['Constructivism', 'Behaviorism', 'Cognitivism', 'Humanism'], ans: 1 },
    { q: 'Who developed the Zone of Proximal Development (ZPD)?', opts: ['Jean Piaget', 'Lev Vygotsky', 'B.F. Skinner', 'John Dewey'], ans: 1 },
    { q: 'Formative assessment is primarily conducted:', opts: ['At the end of the school year', 'During instruction to guide learning', 'Only for college entrance', 'After graduation'], ans: 1 },
    { q: 'Bloom’s Taxonomy places which cognitive skill at the highest level (revised)?', opts: ['Remembering', 'Understanding', 'Creating', 'Applying'], ans: 2 },
    { q: 'Which teaching approach centers on students actively constructing knowledge?', opts: ['Constructivism', 'Rote Memorization', 'Lecture-only', 'Dictation'], ans: 0 },
    { q: 'A rubric is primarily used to:', opts: ['Take attendance', 'Provide clear grading criteria', 'Schedule classes', 'Record library books'], ans: 1 },
    { q: 'Howard Gardner is best known for the theory of:', opts: ['Multiple Intelligences', 'Operant Conditioning', 'Hierarchy of Needs', 'Classical Conditioning'], ans: 0 },
    { q: 'Inclusive education aims to:', opts: ['Separate learners by ability', 'Educate all learners together with needed support', 'Focus only on top scorers', 'Eliminate group work'], ans: 1 },
    { q: 'Summative assessment is typically given:', opts: ['Before a lesson starts', 'At the end of a unit or term', 'Every 5 minutes', 'Only orally'], ans: 1 },
    { q: 'Scaffolding in teaching refers to:', opts: ['Building physical desks', 'Temporary support adjusted as learners gain independence', 'Giving final grades early', 'Assigning extra homework'], ans: 1 }
  ],
  CBMA: [
    { q: 'What is the fundamental accounting equation?', opts: ['Assets = Liabilities + Equity', 'Assets = Revenue - Expenses', 'Equity = Assets + Liabilities', 'Profit = Assets - Cash'], ans: 0 },
    { q: 'Which statement reports revenues and expenses?', opts: ['Balance Sheet', 'Income Statement', 'Cash Flow Statement', 'Trial Balance'], ans: 1 },
    { q: 'Increasing an Asset account is recorded as a:', opts: ['Credit', 'Debit', 'Liability', 'Expense'], ans: 1 },
    { q: 'Cash received in advance from a customer is recorded as:', opts: ['Prepaid Expense', 'Unearned Revenue', 'Accounts Receivable', 'Capital'], ans: 1 },
    { q: 'Which management function involves setting goals and deciding how to achieve them?', opts: ['Controlling', 'Planning', 'Staffing', 'Auditing'], ans: 1 },
    { q: 'SWOT analysis evaluates Strengths, Weaknesses, Opportunities, and:', opts: ['Targets', 'Threats', 'Taxes', 'Trends'], ans: 1 },
    { q: 'Net Income equals:', opts: ['Revenues − Expenses', 'Assets − Liabilities', 'Cash In − Cash Out', 'Equity + Drawings'], ans: 0 },
    { q: 'Which principle requires recording expenses in the same period as related revenues?', opts: ['Cost Principle', 'Matching Principle', 'Monetary Unit', 'Conservatism'], ans: 1 },
    { q: 'A trial balance verifies that:', opts: ['Total debits equal total credits', 'Profit is positive', 'Taxes are paid', 'Cash is reconciled'], ans: 0 },
    { q: 'Which financial statement shows financial position at a specific date?', opts: ['Income Statement', 'Balance Sheet', 'Statement of Cash Flows', 'Retained Earnings'], ans: 1 }
  ],
  CCS: [
    { q: 'Which data structure uses Last-In, First-Out (LIFO)?', opts: ['Queue', 'Stack', 'Linked List', 'Tree'], ans: 1 },
    { q: 'What is the binary representation of decimal 10?', opts: ['1010', '1100', '1001', '0110'], ans: 0 },
    { q: 'Which keyword defines a function in Python?', opts: ['func', 'function', 'def', 'define'], ans: 2 },
    { q: 'What does HTML stand for?', opts: ['Hyper Text Markup Language', 'High Tech Modern Language', 'Home Tool Markup', 'Hyperlink Text Mode'], ans: 0 },
    { q: 'Which sorting algorithm has average time complexity O(n log n)?', opts: ['Bubble Sort', 'Merge Sort', 'Selection Sort', 'Insertion Sort'], ans: 1 },
    { q: 'What does SQL stand for?', opts: ['Structured Query Language', 'Simple Queue Logic', 'System Query Link', 'Standard Quick Load'], ans: 0 },
    { q: 'Which protocol is used for secure web traffic?', opts: ['HTTP', 'FTP', 'HTTPS', 'SMTP'], ans: 2 },
    { q: 'In JavaScript, which keyword declares a block-scoped constant?', opts: ['var', 'let', 'const', 'static'], ans: 2 },
    { q: 'Which data structure uses First-In, First-Out (FIFO)?', opts: ['Stack', 'Queue', 'Graph', 'Heap'], ans: 1 },
    { q: 'What is 1111 in binary equal to in decimal?', opts: ['14', '15', '16', '13'], ans: 1 }
  ],
  CAS: [
    { q: 'Which organelle is known as the powerhouse of the cell?', opts: ['Nucleus', 'Mitochondria', 'Ribosome', 'Golgi body'], ans: 1 },
    { q: 'What is the chemical symbol for Gold?', opts: ['Ag', 'Au', 'Fe', 'Gd'], ans: 1 },
    { q: 'Which branch of philosophy studies the nature of knowledge?', opts: ['Ethics', 'Epistemology', 'Aesthetics', 'Metaphysics'], ans: 1 },
    { q: 'In statistics, the middle value of an ordered dataset is the:', opts: ['Mean', 'Median', 'Mode', 'Range'], ans: 1 },
    { q: 'Which planet in our solar system has the most prominent ring system?', opts: ['Mars', 'Jupiter', 'Saturn', 'Venus'], ans: 2 },
    { q: 'Who wrote the classic novel "Noli Me Tángere"?', opts: ['Andrés Bonifacio', 'José Rizal', 'Apolinario Mabini', 'Marcelo H. del Pilar'], ans: 1 },
    { q: 'What is the pH value of pure neutral water at 25°C?', opts: ['0', '5', '7', '14'], ans: 2 },
    { q: 'Which scientific method step involves a testable prediction?', opts: ['Conclusion', 'Hypothesis', 'Publication', 'Observation'], ans: 1 },
    { q: 'Which part of speech describes a noun or pronoun?', opts: ['Verb', 'Adjective', 'Adverb', 'Preposition'], ans: 1 },
    { q: 'The study of human societies and cultures is:', opts: ['Anthropology', 'Geology', 'Astronomy', 'Botany'], ans: 0 }
  ],
  CIT: [
    { q: 'Which tool is used to measure electrical current, voltage, and resistance?', opts: ['Multimeter', 'Caliper', 'Tachometer', 'Lathe'], ans: 0 },
    { q: 'What does CAD stand for in industrial drafting?', opts: ['Computer-Aided Design', 'Central Automated Drive', 'Circuit Assembly Diagram', 'Control Access Device'], ans: 0 },
    { q: 'In workshop safety, PPE stands for:', opts: ['Personal Protective Equipment', 'Power Plant Engineering', 'Primary Production Engine', 'Process Planning Estimate'], ans: 0 },
    { q: 'Which machine tool rotates a workpiece against a cutting tool for cylindrical shaping?', opts: ['Milling machine', 'Lathe', 'Drill press', 'Planer'], ans: 1 },
    { q: 'Alternating Current (AC) differs from Direct Current (DC) because AC:', opts: ['Flows in one direction only', 'Periodically reverses direction', 'Has zero voltage', 'Cannot be transformed'], ans: 1 },
    { q: 'Which welding process uses a consumable wire electrode and shielding gas?', opts: ['MIG Welding', 'Soldering', 'Brazing', 'Riveting'], ans: 0 },
    { q: 'A vernier caliper is used to measure:', opts: ['Temperature', 'Precision linear dimensions', 'Sound level', 'Humidity'], ans: 1 },
    { q: 'Preventive maintenance is performed to:', opts: ['Repair broken machines only after failure', 'Reduce unexpected equipment breakdowns', 'Increase power waste', 'Skip inspections'], ans: 1 },
    { q: 'Which component stores electrical energy in an electric field?', opts: ['Resistor', 'Capacitor', 'Inductor', 'Diode'], ans: 1 },
    { q: '5S in workplace organization stands for Sort, Set in order, Shine, Standardize, and:', opts: ['Speed', 'Sustain', 'Supply', 'Save'], ans: 1 }
  ]
};

export function getCourseQuestions50(code) {
  const seeds = COURSE_SEEDS[code] || COURSE_SEEDS.COE;
  const out = [];
  for (let i = 0; i < 50; i++) {
    const base = seeds[i % seeds.length];
    const setNum = Math.floor(i / seeds.length) + 1;
    out.push({
      q: `${i + 1}. ${base.q}${setNum > 1 ? ` (Set ${setNum})` : ''}`,
      opts: [...base.opts],
      ans: base.ans
    });
  }
  return out;
}
