import { Injectable } from '@angular/core';

export interface PasswordOptions {
  useLetters: boolean;
  useNumbers: boolean;
  useSymbols: boolean;
}

@Injectable({
  providedIn: 'root',
})
export class PasswordGeneratorService {
  constructor() {}

  generatePassword(length: number, options: PasswordOptions): string {
    const letters = 'abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ';
    const numbers = '0123456789';
    const symbols = '!@#$%^&*()_+-=[]{}|;:,.<>?';

    let validChars = '';
    if (options.useLetters) validChars += letters;
    if (options.useNumbers) validChars += numbers;
    if (options.useSymbols) validChars += symbols;

    if (!validChars) return '';

    const randomValues = new Uint32Array(length);
    // Use window.crypto if available (Browser)
    if (typeof window !== 'undefined' && window.crypto) {
      window.crypto.getRandomValues(randomValues);
    } else {
      // Fallback or SSR handling - generally we shouldn't generate passwords on server for this client-side requirement
      // But to prevent crashing if called roughly:
      return '';
    }

    let password = '';
    for (let i = 0; i < length; i++) {
      password += validChars[randomValues[i] % validChars.length];
    }

    return password;
  }
}
