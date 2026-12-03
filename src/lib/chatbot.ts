import {
  canDonateBlood,
  formatBloodGroupLabel,
  getCompatibleDonorGroups,
  getCompatibleRecipientGroups,
  parseBloodGroupInput,
  type BloodGroupCode,
} from '@/lib/blood';

export interface UrgentRequestSummary {
  id: string;
  bloodGroup: BloodGroupCode;
  city: string;
  hospitalName: string;
  urgency: string;
  unitsNeeded: number;
}

export interface ChatbotLiveSnapshot {
  openRequestCount: number;
  availableDonorCount: number;
  urgentRequests: UrgentRequestSummary[];
}

export interface ChatLink {
  label: string;
  href: string;
}

export interface ChatReplyPayload {
  reply: string;
  links: ChatLink[];
  disclaimer: string;
  mode: 'deterministic' | 'llm';
}

const MEDICAL_DISCLAIMER =
  'Guidance only — Connect Through Blood provides general donor and platform assistance, not clinical medical advice. For life-threatening emergencies, call local emergency services immediately.';

const ROUTE_STARTER_PROMPTS: Record<string, string[]> = {
  '/': [
    'Show urgent blood requests right now',
    'How does Connect Through Blood save fees?',
    'Can O- donate to A+?',
    'Am I eligible to donate blood?',
  ],
  '/find-blood': [
    'Who can donate to B-?',
    'Show critical requests right now',
    'How do I contact a donor safely?',
    'How do I post an urgent request?',
  ],
  '/become-donor': [
    'Am I eligible to donate blood?',
    'What is the 90-day donation cooldown?',
    'How should I prepare before donating?',
    'Who can O+ donate to?',
  ],
  '/post-request': [
    'How quickly will compatible donors see my request?',
    'Who can donate to AB-?',
    'How does zero-fee direct matching work?',
    'What details should I include for the hospital?',
  ],
  '/compatibility': [
    'Can O- donate to A+?',
    'Can A+ donate to O-?',
    'Who can donate to AB+?',
    'Who is the universal red-cell donor?',
  ],
  '/about': [
    'How does Connect Through Blood eliminate blood bank fees?',
    'What safety steps should we follow at the hospital?',
    'How is my contact phone number protected?',
    'Show urgent blood requests right now',
  ],
};

/** Returns route-specific quick prompts for the floating Help Chatbot drawer. */
export function getStarterPromptsForPath(currentPath: string): string[] {
  return ROUTE_STARTER_PROMPTS[currentPath] ?? ROUTE_STARTER_PROMPTS['/'] ?? [];
}

function extractMentionedBloodGroups(text: string): BloodGroupCode[] {
  const matches = text.match(/(?:AB|A|B|O)\s*[+-]|(?:AB|A|B|O)_(?:POS|NEG)/gi) ?? [];
  const parsed: BloodGroupCode[] = [];
  for (const token of matches) {
    const code = parseBloodGroupInput(token);
    if (code && !parsed.includes(code)) {
      parsed.push(code);
    }
  }
  return parsed;
}

function formatGroupList(groups: BloodGroupCode[]): string {
  return groups.map(formatBloodGroupLabel).join(', ');
}

/**
 * Generates an accurate, offline-capable reply covering compatibility, eligibility,
 * zero-fee matching, live urgent requests, and page navigation.
 */
export function generateDeterministicChatReply(params: {
  message: string;
  currentPath: string;
  snapshot: ChatbotLiveSnapshot;
}): ChatReplyPayload {
  const text = params.message.trim();
  const lower = text.toLowerCase();
  const mentionedGroups = extractMentionedBloodGroups(text);

  if (
    lower.includes('bleeding heavily') ||
    lower.includes('unconscious') ||
    lower.includes('ambulance') ||
    lower.includes('life-threatening') ||
    lower.includes('chest pain')
  ) {
    return {
      reply:
        'If someone is experiencing a life-threatening medical emergency, please contact local emergency medical services (such as 112 / 108 / 911) or go to the nearest hospital emergency ward immediately. Once medical staff stabilize the patient, you can post an urgent request so nearby voluntary donors can respond directly.',
      links: [
        {label: 'Post Urgent Request', href: '/post-request'},
        {label: 'Browse Available Donors', href: '/find-blood'},
      ],
      disclaimer: MEDICAL_DISCLAIMER,
      mode: 'deterministic',
    };
  }

  if (mentionedGroups.length >= 2) {
    const donor = mentionedGroups[0]!;
    const recipient = mentionedGroups[1]!;
    const compatible = canDonateBlood(donor, recipient);
    const donorLabel = formatBloodGroupLabel(donor);
    const recipientLabel = formatBloodGroupLabel(recipient);
    const validDonors = formatGroupList(getCompatibleDonorGroups(recipient));

    return {
      reply: compatible
        ? `Yes — ${donorLabel} red blood cells can safely be donated to a ${recipientLabel} recipient. Compatible donor groups for ${recipientLabel} are: ${validDonors}.`
        : `No — ${donorLabel} red blood cells cannot be transfused to a ${recipientLabel} recipient due to ABO/Rh antigen incompatibility. Compatible donor groups for ${recipientLabel} are: ${validDonors}.`,
      links: [
        {label: 'Interactive Compatibility Hub', href: '/compatibility'},
        {label: `Find ${recipientLabel} Matches`, href: '/find-blood'},
      ],
      disclaimer: MEDICAL_DISCLAIMER,
      mode: 'deterministic',
    };
  }

  if (mentionedGroups.length === 1 && (lower.includes('donate') || lower.includes('receive') || lower.includes('compatib') || lower.includes('match') || lower.includes('who can'))) {
    const group = mentionedGroups[0]!;
    const label = formatBloodGroupLabel(group);
    const askingForDonorTargets =
      lower.includes(`${label.toLowerCase()} donate`) ||
      lower.includes('can i donate') ||
      lower.includes('who can i help');

    if (askingForDonorTargets) {
      const recipients = formatGroupList(getCompatibleRecipientGroups(group));
      return {
        reply: `${label} donors can donate red blood cells to recipients with blood groups: ${recipients}.`,
        links: [
          {label: 'View Compatibility Matrix', href: '/compatibility'},
          {label: 'Find Matching Requests', href: '/find-blood'},
        ],
        disclaimer: MEDICAL_DISCLAIMER,
        mode: 'deterministic',
      };
    }

    const compatibleDonors = formatGroupList(getCompatibleDonorGroups(group));
    const compatibleRecipients = formatGroupList(getCompatibleRecipientGroups(group));
    return {
      reply: `For blood group ${label}: compatible donors are ${compatibleDonors}, and ${label} can donate to ${compatibleRecipients}.`,
      links: [
        {label: 'Interactive Compatibility Hub', href: '/compatibility'},
        {label: 'Search Compatible Donors', href: '/find-blood'},
      ],
      disclaimer: MEDICAL_DISCLAIMER,
      mode: 'deterministic',
    };
  }

  if (lower.includes('universal')) {
    return {
      reply:
        'O- is the universal red blood cell donor (compatible with all 8 blood groups), while AB+ is the universal red blood cell recipient (can receive from all 8 groups). For plasma, AB is the universal donor.',
      links: [{label: 'Explore Compatibility Matrix', href: '/compatibility'}],
      disclaimer: MEDICAL_DISCLAIMER,
      mode: 'deterministic',
    };
  }

  if (
    lower.includes('eligib') ||
    lower.includes('cooldown') ||
    lower.includes('90 day') ||
    lower.includes('how often') ||
    lower.includes('prepare') ||
    lower.includes('weight') ||
    lower.includes('age')
  ) {
    return {
      reply:
        'Standard voluntary whole-blood eligibility requires being 18–65 years old, weighing at least 50 kg, feeling well on donation day, and waiting at least 90 days since your last whole-blood donation. Hydrate well and eat an iron-rich meal before arriving at the hospital.',
      links: [
        {label: 'Check Eligibility & Register', href: '/become-donor'},
        {label: 'Donation Prep Timeline', href: '/compatibility'},
      ],
      disclaimer: MEDICAL_DISCLAIMER,
      mode: 'deterministic',
    };
  }

  if (
    lower.includes('urgent') ||
    lower.includes('critical') ||
    lower.includes('request') ||
    lower.includes('need blood') ||
    lower.includes('shortage') ||
    lower.includes('city')
  ) {
    const cityMatches = params.snapshot.urgentRequests.filter((req) =>
      lower.includes(req.city.toLowerCase()),
    );
    const highlighted =
      cityMatches.length > 0 ? cityMatches : params.snapshot.urgentRequests.slice(0, 3);

    const summaryLines =
      highlighted.length > 0
        ? highlighted
            .map(
              (req) =>
                `• ${formatBloodGroupLabel(req.bloodGroup)} (${req.unitsNeeded} unit${req.unitsNeeded > 1 ? 's' : ''}) — ${req.hospitalName}, ${req.city} [${req.urgency}]`,
            )
            .join('\n')
        : 'No open urgent requests are listed right now.';

    return {
      reply: `Currently there are ${params.snapshot.openRequestCount} open blood requests and ${params.snapshot.availableDonorCount} available voluntary donors.\n\nTop active needs:\n${summaryLines}`,
      links: [
        {label: 'Open Find Blood Directory', href: '/find-blood'},
        {label: 'Post an Urgent Request', href: '/post-request'},
      ],
      disclaimer: MEDICAL_DISCLAIMER,
      mode: 'deterministic',
    };
  }

  if (
    lower.includes('fee') ||
    lower.includes('cost') ||
    lower.includes('free') ||
    lower.includes('buy') ||
    lower.includes('charge') ||
    lower.includes('bank') ||
    lower.includes('safe') ||
    lower.includes('privacy') ||
    lower.includes('contact')
  ) {
    return {
      reply:
        'Connect Through Blood operates on a strict zero-fee charter: families connect directly with voluntary donors so you avoid commercial blood markups and intermediary charges. Contact numbers stay consent-gated until a responder confirms, and all transfusions must occur inside licensed hospital blood-collection facilities with proper cross-matching.',
      links: [
        {label: 'Read Safety & Zero-Fee Charter', href: '/about'},
        {label: 'Browse Requests & Donors', href: '/find-blood'},
      ],
      disclaimer: MEDICAL_DISCLAIMER,
      mode: 'deterministic',
    };
  }

  if (lower.includes('post') || lower.includes('register') || lower.includes('become')) {
    return {
      reply:
        'To request blood for a patient, submit the hospital, city, blood group, and units needed on Post Request—we immediately show how many compatible donors are available. To volunteer, complete the quick eligibility check on Become a Donor.',
      links: [
        {label: 'Post Urgent Request', href: '/post-request'},
        {label: 'Become a Voluntary Donor', href: '/become-donor'},
      ],
      disclaimer: MEDICAL_DISCLAIMER,
      mode: 'deterministic',
    };
  }

  return {
    reply: `I can help you with blood compatibility (e.g., "Can O- donate to A+?"), donor eligibility & 90-day cooldown rules, live urgent requests (${params.snapshot.openRequestCount} currently open), or zero-fee matching steps. You are currently viewing ${params.currentPath || '/'}.`,
    links: [
      {label: 'Find Blood & Requests', href: '/find-blood'},
      {label: 'Become a Donor', href: '/become-donor'},
      {label: 'Compatibility Matrix', href: '/compatibility'},
    ],
    disclaimer: MEDICAL_DISCLAIMER,
    mode: 'deterministic',
  };
}

async function tryOptionalLlmReply(params: {
  message: string;
  currentPath: string;
  snapshot: ChatbotLiveSnapshot;
}): Promise<string | null> {
  const openaiKey = process.env.OPENAI_API_KEY;
  const geminiKey = process.env.GEMINI_API_KEY;
  if (!openaiKey && !geminiKey) {
    return null;
  }

  const systemPrompt = `You are the helpful, calm assistant for Connect Through Blood, a zero-fee voluntary blood donation platform. Current route: ${params.currentPath}. Live status: ${params.snapshot.openRequestCount} open requests, ${params.snapshot.availableDonorCount} available donors. Keep replies concise (under 90 words), medically accurate for ABO/Rh rules, and never give clinical diagnoses.`;

  try {
    if (openaiKey) {
      const response = await fetch('https://api.openai.com/v1/chat/completions', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${openaiKey}`,
        },
        body: JSON.stringify({
          model: 'gpt-4o-mini',
          messages: [
            {role: 'system', content: systemPrompt},
            {role: 'user', content: params.message},
          ],
          max_tokens: 180,
          temperature: 0.3,
        }),
        signal: AbortSignal.timeout(6000),
      });

      if (!response.ok) {
        return null;
      }
      const data = (await response.json()) as {
        choices?: Array<{message?: {content?: string}}>;
      };
      return data.choices?.[0]?.message?.content?.trim() || null;
    }

    if (geminiKey) {
      const response = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${encodeURIComponent(geminiKey)}`,
        {
          method: 'POST',
          headers: {'Content-Type': 'application/json'},
          body: JSON.stringify({
            contents: [
              {
                role: 'user',
                parts: [{text: `${systemPrompt}\n\nUser question: ${params.message}`}],
              },
            ],
          }),
          signal: AbortSignal.timeout(6000),
        },
      );

      if (!response.ok) {
        return null;
      }
      const data = (await response.json()) as {
        candidates?: Array<{content?: {parts?: Array<{text?: string}>}}>;
      };
      return data.candidates?.[0]?.content?.parts?.[0]?.text?.trim() || null;
    }
  } catch {
    return null;
  }

  return null;
}

/** Generates a hybrid chatbot response, upgrading to an LLM if configured or falling back cleanly. */
export async function generateHybridChatReply(params: {
  message: string;
  currentPath: string;
  snapshot: ChatbotLiveSnapshot;
}): Promise<ChatReplyPayload> {
  const deterministic = generateDeterministicChatReply(params);
  const llmReply = await tryOptionalLlmReply(params);

  if (!llmReply) {
    return deterministic;
  }

  return {
    reply: llmReply,
    links: deterministic.links,
    disclaimer: MEDICAL_DISCLAIMER,
    mode: 'llm',
  };
}
