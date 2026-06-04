import { openai } from '../config/openai';

interface GenerateScopeParams {
  jobDescription: string;
  tradeType: string;
}

function buildPrompt(tradeType: string, jobDescription: string): string {
  return `You are a professional ${tradeType} generating a quote for a customer.

Job Description:
${jobDescription}

Generate the following sections in Australian English:

1. Scope of Work - Describe the work to be completed, materials supplied, and installation process. Be specific and professional.

2. Exclusions - Clearly state what is not included. Cover hidden defects, additional works required if unforeseen conditions are found, and site conditions not assessed.

3. Warranty - Generate trade-appropriate warranty wording. Do not make guarantees or legal promises.

Format the output with clear headings for each section.`;
}

export async function generateQuoteContent(params: GenerateScopeParams) {
  const prompt = buildPrompt(params.tradeType, params.jobDescription);

  const completion = await openai.chat.completions.create({
    model: 'gpt-4o-mini',
    messages: [{ role: 'user', content: prompt }],
    temperature: 0.7,
  });

  const content = completion.choices[0]?.message?.content || '';

  const scopeMatch = content.match(/Scope of Work([\s\S]*?)(?=Exclusions|$)/i);
  const exclusionsMatch = content.match(/Exclusions([\s\S]*?)(?=Warranty|$)/i);
  const warrantyMatch = content.match(/Warranty([\s\S]*?)$/i);

  return {
    scope: scopeMatch?.[1]?.trim() || content,
    exclusions: exclusionsMatch?.[1]?.trim() || '',
    warranty: warrantyMatch?.[1]?.trim() || '',
  };
}

export async function generateEmailContent(quote: {
  customerName: string;
  scope: string;
  pricing: string;
  companyName?: string;
}) {
  const prompt = `Write a professional email in Australian English from ${
    quote.companyName || 'a tradie'
  } to ${quote.customerName} regarding their quote.

Quote Details:
${quote.scope}

Pricing:
${quote.pricing}

The email should be polite, professional, and customer-friendly. Include a clear call to action.`;

  const completion = await openai.chat.completions.create({
    model: 'gpt-4o-mini',
    messages: [{ role: 'user', content: prompt }],
    temperature: 0.7,
  });

  return completion.choices[0]?.message?.content || '';
}
