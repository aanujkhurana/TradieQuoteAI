import { Request, Response, NextFunction } from 'express';
import { OpenAIError } from 'openai';
import { Quote } from '../models/Quote';
import { generateQuoteContent, generateEmailContent } from '../services/ai';
import { generateQuotePdf } from '../services/pdf';
import { uploadFile } from '../services/storage';

export async function list(req: Request, res: Response, next: NextFunction) {
  try {
    const quotes = await Quote.find().sort({ createdAt: -1 });
    res.json(quotes);
  } catch (err) {
    next(err);
  }
}

export async function create(req: Request, res: Response, next: NextFunction) {
  try {
    const quote = await Quote.create(req.body);
    res.status(201).json(quote);
  } catch (err) {
    next(err);
  }
}

export async function get(req: Request, res: Response, next: NextFunction) {
  try {
    const quote = await Quote.findById(req.params.id);

    if (!quote) {
      res.status(404).json({ error: 'Quote not found' });
      return;
    }

    res.json(quote);
  } catch (err) {
    next(err);
  }
}

export async function update(req: Request, res: Response, next: NextFunction) {
  try {
    const quote = await Quote.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    });

    if (!quote) {
      res.status(404).json({ error: 'Quote not found' });
      return;
    }

    res.json(quote);
  } catch (err) {
    next(err);
  }
}

export async function remove(req: Request, res: Response, next: NextFunction) {
  try {
    const quote = await Quote.findByIdAndDelete(req.params.id);

    if (!quote) {
      res.status(404).json({ error: 'Quote not found' });
      return;
    }

    res.json({ message: 'Quote deleted' });
  } catch (err) {
    next(err);
  }
}

export async function generateAiContent(req: Request, res: Response, next: NextFunction) {
  try {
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
  } catch (err) {
    next(err);
  }
}

export async function exportPdf(req: Request, res: Response, next: NextFunction) {
  try {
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

    try {
      const url = await uploadFile(key, pdf, 'application/pdf');
      res.json({ url });
    } catch (_awsErr) {
      res.status(502).json({ error: 'PDF storage failed' });
    }
  } catch (err) {
    next(err);
  }
}

// Task 4.1 — generateEmail
export async function generateEmail(req: Request, res: Response, next: NextFunction) {
  try {
    const quote = await Quote.findById(req.params.id);

    if (!quote) {
      res.status(404).json({ error: 'Quote not found' });
      return;
    }

    const email = await generateEmailContent(quote);
    res.json({ email });
  } catch (err) {
    if (err instanceof OpenAIError) {
      res.status(502).json({ error: 'AI generation failed' });
      return;
    }
    next(err);
  }
}

// Task 5.1 — duplicate
export async function duplicate(req: Request, res: Response, next: NextFunction) {
  try {
    const source = await Quote.findById(req.params.id);

    if (!source) {
      res.status(404).json({ error: 'Quote not found' });
      return;
    }

    const newQuote = new Quote({
      customerName: source.customerName,
      customerEmail: source.customerEmail,
      customerPhone: source.customerPhone,
      customerAddress: source.customerAddress,
      tradeType: source.tradeType,
      jobDescription: source.jobDescription,
      scope: source.scope,
      exclusions: source.exclusions,
      warranty: source.warranty,
      pricing: source.pricing,
      companyName: source.companyName,
      status: 'draft',
    });

    await newQuote.save();
    res.status(201).json(newQuote);
  } catch (err) {
    next(err);
  }
}
