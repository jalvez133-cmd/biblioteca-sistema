import { Component, inject, signal } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { AvisosGlobalService } from './core/services/avisos-global.service';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet],
  templateUrl: './app.html',
  styleUrl: './app.css'
})
export class App {
  protected readonly title = signal('Biblioteca');
  protected readonly avisos = inject(AvisosGlobalService);
}

