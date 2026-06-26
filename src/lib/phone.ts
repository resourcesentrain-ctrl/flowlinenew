import { parsePhoneNumber, CountryCode, isValidPhoneNumber } from 'libphonenumber-js';

export interface PhoneNormalizationResult {
  phoneRaw: string;
  phoneE164: string | null;
  phoneCountry: string | null;
  phoneNational: string | null;
  phoneDigits: string | null;
}

/**
 * Extract only digits from a string
 */
export function digitsOnly(input: string): string {
  return input.replace(/\D/g, '');
}

/**
 * Guess default country from number based on simple heuristics
 */
export function guessDefaultCountryFromNumber(input: string): CountryCode | undefined {
  const cleaned = input.trim();
  
  // Check for common country codes
  if (cleaned.startsWith('+91') || cleaned.startsWith('91')) {
    return 'IN';
  }
  if (cleaned.startsWith('+965') || cleaned.startsWith('965')) {
    return 'KW';
  }
  if (cleaned.startsWith('+49') || cleaned.startsWith('49')) {
    return 'DE';
  }
  if (cleaned.startsWith('+1')) {
    return 'US';
  }
  if (cleaned.startsWith('+44')) {
    return 'GB';
  }
  if (cleaned.startsWith('+971')) {
    return 'AE';
  }
  if (cleaned.startsWith('+966')) {
    return 'SA';
  }
  
  return undefined;
}

/**
 * Convert phone number to E.164 format
 */
export function toE164(
  input: string,
  defaultCountry?: CountryCode
): {
  e164: string | null;
  country?: string;
  national?: string | null;
  digits?: string | null;
} {
  if (!input || typeof input !== 'string') {
    return { e164: null, country: undefined, national: null, digits: null };
  }

  const cleaned = input.trim();
  if (!cleaned) {
    return { e164: null, country: undefined, national: null, digits: null };
  }

  try {
    // First try to guess country from the number itself
    const countryToUse = guessDefaultCountryFromNumber(cleaned) || defaultCountry;

    // Try parsing with guessed country
    if (countryToUse) {
      try {
        const phoneNumber = parsePhoneNumber(cleaned, countryToUse);
        if (phoneNumber && phoneNumber.isValid()) {
          return {
            e164: phoneNumber.number,
            country: phoneNumber.country,
            national: phoneNumber.nationalNumber,
            digits: digitsOnly(phoneNumber.number),
          };
        }
      } catch {
        // Continue to fallback logic
      }
    }

    // Try parsing without country (works for international format)
    try {
      const phoneNumber = parsePhoneNumber(cleaned);
      if (phoneNumber && phoneNumber.isValid()) {
        return {
          e164: phoneNumber.number,
          country: phoneNumber.country,
          national: phoneNumber.nationalNumber,
          digits: digitsOnly(phoneNumber.number),
        };
      }
    } catch {
      // Continue to fallback logic
    }

    // Special handling for Indian numbers without country code
    if (defaultCountry === 'IN' || !cleaned.startsWith('+')) {
      const onlyDigits = digitsOnly(cleaned);
      
      // If it's a 10-digit number, assume Indian mobile
      if (onlyDigits.length === 10 && /^[6-9]/.test(onlyDigits)) {
        const withCountryCode = '+91' + onlyDigits;
        if (isValidPhoneNumber(withCountryCode, 'IN')) {
          const phoneNumber = parsePhoneNumber(withCountryCode, 'IN');
          return {
            e164: phoneNumber.number,
            country: phoneNumber.country,
            national: phoneNumber.nationalNumber,
            digits: digitsOnly(phoneNumber.number),
          };
        }
      }

      // If starts with 91 and has 12 digits total (91 + 10)
      if (onlyDigits.length === 12 && onlyDigits.startsWith('91')) {
        const withPlus = '+' + onlyDigits;
        if (isValidPhoneNumber(withPlus, 'IN')) {
          const phoneNumber = parsePhoneNumber(withPlus, 'IN');
          return {
            e164: phoneNumber.number,
            country: phoneNumber.country,
            national: phoneNumber.nationalNumber,
            digits: digitsOnly(phoneNumber.number),
          };
        }
      }
    }

    // Return partial result with digits only if we couldn't parse
    const onlyDigits = digitsOnly(cleaned);
    return {
      e164: null,
      country: undefined,
      national: onlyDigits || null,
      digits: onlyDigits || null,
    };
  } catch (error) {
    console.warn('Phone parsing error:', error, 'for input:', input);
    const onlyDigits = digitsOnly(cleaned);
    return {
      e164: null,
      country: undefined,
      national: onlyDigits || null,
      digits: onlyDigits || null,
    };
  }
}

/**
 * Normalize phone number for storage with all required fields
 */
export function normalizeForStorage(
  input: string,
  assumedCountry: CountryCode = 'IN'
): PhoneNormalizationResult {
  const raw = input?.trim() || '';
  
  if (!raw) {
    return {
      phoneRaw: '',
      phoneE164: null,
      phoneCountry: null,
      phoneNational: null,
      phoneDigits: null,
    };
  }

  const result = toE164(raw, assumedCountry);

  return {
    phoneRaw: raw,
    phoneE164: result.e164,
    phoneCountry: result.country || null,
    phoneNational: result.national || null,
    phoneDigits: result.digits || null,
  };
}

/**
 * Compare two phone numbers for equality
 */
export function equalPhones(a: string, b: string, defaultCountry: CountryCode = 'IN'): boolean {
  if (!a || !b) return false;
  
  const resultA = toE164(a, defaultCountry);
  const resultB = toE164(b, defaultCountry);

  // If both have E164, compare those
  if (resultA.e164 && resultB.e164) {
    return resultA.e164 === resultB.e164;
  }

  // Fallback to digits comparison
  if (resultA.digits && resultB.digits) {
    return resultA.digits === resultB.digits;
  }

  return false;
}

/**
 * Format phone number for display
 */
export function formatForDisplay(input: string, defaultCountry: CountryCode = 'IN'): string {
  if (!input) return '';
  
  try {
    const result = toE164(input, defaultCountry);
    if (result.e164) {
      const phoneNumber = parsePhoneNumber(result.e164);
      return phoneNumber.formatInternational();
    }
  } catch {
    // Fallback to original
  }
  
  return input;
}

