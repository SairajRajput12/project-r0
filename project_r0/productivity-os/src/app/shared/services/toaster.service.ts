import { inject, Injectable } from "@angular/core";
import { MatSnackBar } from "@angular/material/snack-bar";

@Injectable({
  providedIn: "root",
})
export class ToasterService {
  private snackBar = inject(MatSnackBar);

  success(message: string, action: string = "Close", duration: number = 3000): void {
    this.snackBar.open(message, action, {
      duration,
      panelClass: ["success-snackbar"],
    });
  }

  error(message: string, action: string = "Close", duration: number = 3000): void {
    this.snackBar.open(message, action, {
      duration,
      panelClass: ["error-snackbar"],
    });
  }

  info(message: string, action: string = "Close", duration: number = 3000): void {
    this.snackBar.open(message, action, {
      duration,
      panelClass: ["info-snackbar"],
    });
  }
}