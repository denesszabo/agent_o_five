export type Customer = { id: number; name: string; company: string; plan: 'basic' | 'standard' | 'premium' };

export type Category = 'billing' | 'technical' | 'complaint' | 'order_status' | 'general' | 'spam';
export type Priority = 'low' | 'normal' | 'high' | 'urgent';

export type Email = {
  id: number;
  customer_id: number;
  received_at: string;
  subject: string;
  body: string;
  category: Category;
  priority: Priority;
  status: 'new' | 'drafted' | 'escalated' | 'sent';
  handled_by: 'agent_draft' | 'human' | null;
  confidence: number;
  handling_minutes: number | null;
  answered_at: string | null;
};

// All names and companies are invented.
const CUSTOMERS: Customer[] = [
  { id: 1, name: 'Anna Kovacs', company: 'Northwind Bakery', plan: 'premium' },
  { id: 2, name: 'Bence Toth', company: 'Bluebird Logistics', plan: 'standard' },
  { id: 3, name: 'Clara Novak', company: 'Maple Dental', plan: 'basic' },
  { id: 4, name: 'David Varga', company: 'Orchard Studio', plan: 'standard' },
  { id: 5, name: 'Emma Horvat', company: 'Lighthouse Travel', plan: 'premium' },
  { id: 6, name: 'Ferenc Kiss', company: 'Copper Kettle Cafe', plan: 'basic' },
  { id: 7, name: 'Greta Weiss', company: 'Summit Accounting', plan: 'standard' },
  { id: 8, name: 'Hugo Martin', company: 'Riverbank Print', plan: 'premium' },
];

const TEMPLATES: { category: Category; priority: Priority; subject: string; body: string }[] = [
  { category: 'billing', priority: 'high', subject: 'Charged twice this month', body: 'I see two identical charges on my card. Please refund one.' },
  { category: 'technical', priority: 'urgent', subject: 'Cannot log in since this morning', body: 'Nobody in our office can log in. We cannot work.' },
  { category: 'order_status', priority: 'normal', subject: 'Where is my order?', body: 'I ordered last week and have not received a tracking number.' },
  { category: 'general', priority: 'low', subject: 'Opening hours during holidays', body: 'Are you open between the holidays?' },
  { category: 'complaint', priority: 'high', subject: 'Very disappointed with support', body: 'I have written three times and nobody has solved my problem.' },
  { category: 'billing', priority: 'normal', subject: 'Invoice with wrong company name', body: 'Please reissue the last invoice with our new company name.' },
  { category: 'technical', priority: 'normal', subject: 'Export to CSV fails', body: 'The export button shows an error for large date ranges.' },
  { category: 'spam', priority: 'low', subject: 'You won a prize', body: 'Click here to claim your reward.' },
  { category: 'technical', priority: 'high', subject: 'Payments page times out', body: 'Our customers cannot pay, the page loads forever.' },
  { category: 'general', priority: 'normal', subject: 'How do I add a new user?', body: 'A new colleague joins on Monday and needs access.' },
];

const EMAIL_COUNT = 80;
/** A new email arrives every this many hours, so the data covers about three weeks. */
const HOURS_BETWEEN_EMAILS = 6.5;

/** Deterministic pseudo random generator, so every run produces the same mix. */
function createRandom(seed: number): () => number {
  let state = seed;
  return () => {
    state = (state * 48271) % 2147483647;
    return state / 2147483647;
  };
}

function toSqlDateTime(date: Date): string {
  return date.toISOString().slice(0, 19).replace('T', ' ');
}

/** Builds the sample data. Timestamps are relative to `now`, so "this week" questions always work. */
export function buildSeedData(now: Date): { customers: Customer[]; emails: Email[] } {
  const random = createRandom(42);
  const emails: Email[] = [];

  for (let index = 0; index < EMAIL_COUNT; index++) {
    const template = TEMPLATES[index % TEMPLATES.length]!;
    const ageInHours = 1 + index * HOURS_BETWEEN_EMAILS;
    const receivedAt = new Date(now.getTime() - ageInHours * 3_600_000);
    const confidence = Number((0.55 + random() * 0.44).toFixed(2));

    // Recent emails are mostly open, older ones are mostly answered.
    const answered = ageInHours > 4 && random() < (ageInHours < 48 ? 0.4 : 0.95);
    // About 60% of answers start from an agent draft, as assumed in the business case.
    const fromDraft = confidence >= 0.7 && random() < 0.78;

    let status: Email['status'] = 'sent';
    if (!answered) {
      status = confidence < 0.7 ? 'escalated' : random() < 0.5 ? 'drafted' : 'new';
    }

    const handlingMinutes = answered ? Number((fromDraft ? 0.5 + random() * 1.5 : 4 + random() * 5).toFixed(1)) : null;
    const answeredAt = answered
      ? toSqlDateTime(new Date(receivedAt.getTime() + random() * Math.min(ageInHours, 30) * 3_600_000))
      : null;

    emails.push({
      id: index + 1,
      customer_id: CUSTOMERS[Math.floor(random() * CUSTOMERS.length)]!.id,
      received_at: toSqlDateTime(receivedAt),
      subject: template.subject,
      body: template.body,
      category: template.category,
      priority: template.priority,
      status,
      handled_by: answered ? (fromDraft ? 'agent_draft' : 'human') : null,
      confidence,
      handling_minutes: handlingMinutes,
      answered_at: answeredAt,
    });
  }

  return { customers: CUSTOMERS, emails };
}
