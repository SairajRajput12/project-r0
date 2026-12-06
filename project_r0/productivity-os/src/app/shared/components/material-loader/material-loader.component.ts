import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-material-loader',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './material-loader.component.html',
  styleUrl: './material-loader.component.scss',
})
export class MaterialLoaderComponent {
  /** Diameter in pixels. 40 for a standalone/centered loader, 18–22 for inline use. */
  @Input() size = 40;

  // SVG <linearGradient> ids must be unique per page — if two loaders both used
  // id="loaderGradient", the second one would silently reuse the first's gradient.
  readonly gradientId = `loader-gradient-${Math.random().toString(36).slice(2)}`;
}
