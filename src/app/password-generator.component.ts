import { Component, Inject, PLATFORM_ID, ViewEncapsulation, signal, computed, OnInit, effect } from '@angular/core';
import { CommonModule, isPlatformBrowser } from '@angular/common';
import { ReactiveFormsModule } from '@angular/forms';
import { form } from './form.util';
import { PasswordGeneratorService } from './password-generator.service';

const STORAGE_KEY = 'password-generator-settings';

interface PasswordOptions {
  length: number;
  useLetters: boolean;
  useNumbers: boolean;
  useSymbols: boolean;
}
interface BoolOption {
  key: keyof PasswordOptions;
  label: string;
}

@Component({
  selector: 'app-password-generator',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './password-generator.component.html',
  styleUrls: ['./password-generator.component.css'],
  host: {
    class: 'block w-full',
  },
})
export class PasswordGeneratorComponent implements OnInit {
  readonly form = form<PasswordOptions>({
    length: 12,
    useLetters: true,
    useNumbers: true,
    useSymbols: true,
  });

  readonly boolOptions: readonly BoolOption[] = [
    {key: 'useLetters', label: 'Use Letters' },
    {key: 'useNumbers', label: 'Use Numbers' },
    {key: 'useSymbols', label: 'Use Symbols' },
  ];

  readonly generatedPassword = signal('');
  readonly isBrowser = signal(false);
  readonly copied = signal(false);

  constructor(
    private passwordService: PasswordGeneratorService,
    @Inject(PLATFORM_ID) platformId: Object,
  ) {
    this.isBrowser.set(isPlatformBrowser(platformId));

    effect(() => {
      if (this.isBrowser()) {
        const settings = this.form.value();
        localStorage.setItem(STORAGE_KEY, JSON.stringify(settings));
        this.generate();
      }
    });

    effect(() => {
      // Ensure that deselecting the last option reselects all options
      const boolValues = this.boolOptions.map(option => this.form.value()[option.key]);
      if (boolValues.every(value => !value)) {
        this.form.patchValue({
          useLetters: true,
          useNumbers: true,
          useSymbols: true,
        });
      } 
    });
  }

  ngOnInit(): void {
    if (this.isBrowser()) {
      const savedSettings = localStorage.getItem(STORAGE_KEY);
      if (savedSettings) {
        try {
          const settings = JSON.parse(savedSettings);
          if (settings) {
            this.form.patchValue(settings);
          }
        } catch (e) {
          console.error('Failed to parse password generator settings', e);
        }
      }

    }
  }

  generate(): void {
    if (this.isBrowser()) {
      const { length, ...options } = this.form.value();
      this.generatedPassword.set(
        this.passwordService.generatePassword(+length, options)
      );
    }
  }

  async copyToClipboard(): Promise<void> {
    if (this.isBrowser() && this.generatedPassword()) {
      await navigator.clipboard.writeText(this.generatedPassword());
      this.copied.set(true);
      setTimeout(() => {
        this.copied.set(false);
      }, 3000);
    }
  }
}
