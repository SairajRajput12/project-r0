import { Component, Input, OnInit } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { AppErrorStateService } from '../../../core/services/app-error-state.service';

@Component({
  selector: 'app-global-error',
  standalone: true,
  imports: [RouterLink],
  templateUrl: './global-error.component.html',
  styleUrl: './global-error.component.scss'
})
export class GlobalErrorComponent implements OnInit {
  @Input() code = '404';
  @Input() title = 'Page not found';
  @Input() message = "The page you're looking for doesn't exist or may have been moved.";
  @Input() homeLink = '/panel';

  constructor(private route: ActivatedRoute,private appError: AppErrorStateService) {}

  ngOnInit(): void {
    const error = this.appError.error;

    if (error) {
      this.code = error.code;
      this.title = error.title;
      this.message = error.message;
      this.homeLink = error.homeLink ?? this.homeLink;
    }
  }

  reload(): void {
    window.location.reload();
  }
}