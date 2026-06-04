export interface QuoteFormState {
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  customerAddress: string;
  jobDescription: string;
  tradeType: string;
}

/**
 * Validates a CreateQuote form state.
 *
 * Rules:
 * - All six fields must be non-empty.
 * - customerEmail must contain '@' followed by a domain segment (at minimum x@y.z).
 *
 * @returns A record of { fieldName: errorMessage } for every invalid field.
 *          An empty record means the form is valid.
 */
export function validateQuoteForm(form: QuoteFormState): Record<string, string> {
  const errors: Record<string, string> = {};

  if (!form.customerName.trim()) {
    errors.customerName = 'Full name is required.';
  }

  if (!form.customerEmail.trim()) {
    errors.customerEmail = 'Email is required.';
  } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.customerEmail.trim())) {
    errors.customerEmail = 'Enter a valid email address (e.g. name@domain.com).';
  }

  if (!form.customerPhone.trim()) {
    errors.customerPhone = 'Phone is required.';
  }

  if (!form.customerAddress.trim()) {
    errors.customerAddress = 'Address is required.';
  }

  if (!form.jobDescription.trim()) {
    errors.jobDescription = 'Job description is required.';
  }

  if (!form.tradeType.trim()) {
    errors.tradeType = 'Please select a trade type.';
  }

  return errors;
}
