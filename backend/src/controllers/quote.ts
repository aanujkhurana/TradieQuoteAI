import { Request, Response } from 'express';
import { Quote } from '../models/Quote';
import { generateQuoteContent, generateEmailContent } from '../services/ai';
import { generateQuotePdf } from '../services/pdf';
import { uploadFile } from '../services/storage';

export async function list(req: Request, res: Response) {
  const quotes = await Quote.find().sort({ createdAt: -1 });
  res.json(quotes);
}

export async function create(req: Request, res: Response) {
  const quote = await Quote.create(req.body);
  res.status(201).json(quote);
}

export async function get(req: Request, res: Response) {
  const quote = await Quote.findById(req.params.id);

  if (!quote) {
    res.status(404).json({ error: 'Quote not found' });
    return;
  }

  res.json(quote);
}

export async function update(req: Request, res: Response) {
  const quote = await Quote.findByIdAndUpdate(req.params.id, req.body, {
    new: true,
    runValidators: true,
  });

  if (!quote) {
    res.status(404).json({ error: 'Quote not found' });
    return;
  }

  res.json(quote);
}

export async function remove(req: Request, res: Response) {
  const quote = await Quote.findByIdAndDelete(req.params.id);

  if (!quote) {
    res.status(404).json({ error: 'Quote not found' });
    return;
  }

  res.json({ message: 'Quote deleted' });
}

export async function generateAiContent(req: Request, res: Response) {
  const quote = await Quote.findById(req.params.id);

  if (!quote) {
    res.status(404).json({ error: 'Quote not found' });
    return;
  }

  const content = await generateQuoteContent({
    jobDescription: quote.jobDescription,
    tradeType: quote.tradeType,
  });

  quote.scope = content.scope;
  quote.exclusions = content.exclusions;
  quote.warranty = content.warranty;
  await quote.save();

  res.json(quote);
}

export async function exportPdf(req: Request, res: Response) {
  const quote = await Quote.findById(req.params.id);

  if (!quote) {
    res.status(404).json({ error: 'Quote not found' });
    return;
  }

  const pdf = await generateQuotePdf({
    customerName: quote.customerName,
    customerAddress: quote.customerAddress,
    scope: quote.scope,
    exclusions: quote.exclusions,
    warranty: quote.warranty,
    pricing: quote.pricing,
    companyName: quote.companyName,
  });

  const key = `quotes/${quote._id}.pdf`;
  const url = await uploadFile(key, pdf, 'application/pdf');

  res.json({ url });
}
