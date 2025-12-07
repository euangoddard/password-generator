import { Component, ChangeDetectionStrategy } from '@angular/core';
import { PasswordGeneratorComponent } from './password-generator.component';

@Component({
  selector: 'pw-root',
  imports: [PasswordGeneratorComponent],
  templateUrl: './app.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class App {}
