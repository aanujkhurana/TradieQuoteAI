import puppeteer from 'puppeteer';

interface GeneratePdfParams {
  customerName: string;
  customerAddress: string;
  scope: string;
  exclusions: string;
  warranty: string;
  pricing: string;
  companyName?: string;
  companyLogo?: string;
}

export async function generateQuotePdf(params: GeneratePdfParams): Promise<Buffer> {
  const browser = await puppeteer.launch({ headless: true });
  const page = await browser.newPage();

  const html = buildQuoteHtml(params);
  await page.setContent(html, { waitUntil: 'load' });

  const pdf = await page.pdf({
    format: 'A4',
    margin: { top: '20mm', bottom: '20mm', left: '15mm', right: '15mm' },
  });

  await browser.close();
  return Buffer.from(pdf);
}

function buildQuoteHtml(params: GeneratePdfParams): string {
  const { customerName, customerAddress, scope, exclusions, warranty, pricing, companyName } = params;

  return `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="utf-8">
      <style>
        body { font-family: 'Inter', -apple-system, sans-serif; color: #111827; line-height: 1.6; }
        .header { margin-bottom: 32px; }
        .company-name { font-size: 24px; font-weight: 700; margin-bottom: 4px; }
        .section { margin-bottom: 24px; }
        .section-title { font-size: 18px; font-weight: 600; margin-bottom: 8px; color: #2563EB; }
        .divider { border: none; border-top: 1px solid #E5E7EB; margin: 24px 0; }
      </style>
    </head>
    <body>
      <div class="header">
        <div class="company-name">${companyName || 'Tradie Quote'}</div>
        <p>Quote for ${customerName}</p>
        <p>${customerAddress}</p>
      </div>

      <hr class="divider" />

      <div class="section">
        <div class="section-title">Scope of Work</div>
        <p>${scope}</p>
      </div>

      <div class="section">
        <div class="section-title">Exclusions</div>
        <p>${exclusions}</p>
      </div>

      <div class="section">
        <div class="section-title">Warranty</div>
        <p>${warranty}</p>
      </div>

      <hr class="divider" />

      <div class="section">
        <div class="section-title">Pricing</div>
        <p>${pricing}</p>
      </div>
    </body>
    </html>
  `;
}
