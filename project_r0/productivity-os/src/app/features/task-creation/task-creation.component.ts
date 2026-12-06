import { CommonModule } from '@angular/common';
import { Component, inject } from '@angular/core';
import { AbstractControl, FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { TaskCreationRequest } from '../../core/models/task.model';
import { TaskCreationService } from './task-creation.service';
import { RichTextEditorComponent } from '../../shared/components/rich-text-editor/rich-text-editor.component';
import { ToasterService } from '../../shared/services/toaster.service';
import { formatDateKey } from '../../core/shared/timezone';

@Component({
  selector: 'app-task-creation',
  imports: [CommonModule, ReactiveFormsModule, RichTextEditorComponent],
  templateUrl: './task-creation.component.html',
  styleUrl: './task-creation.component.scss'
})
export class TaskCreationComponent {
  steps = ['Details', 'Time & Schedule', 'Description', 'Notes'];
  currentStep = 0;

  notes = [{ id: 1, title: 'New Update', text: 'Added more BFS problems.' }];
  private noteSeq = 1;
  userForm!: FormGroup;
  private fb = inject(FormBuilder);
  private taskCreationService = inject(TaskCreationService);
  private toaster = inject(ToasterService);

  ngOnInit() {
    this.initForm();
  }

  initForm(): void {
    this.userForm = this.fb.group({
      title: ['', [Validators.required, Validators.minLength(3)]],
      description: ['', [Validators.required, Validators.maxLength(5000)]],
      status: ['IN_PROGRESS', Validators.required],
      priority: [1, Validators.required],
      estimated_time: [0, [Validators.required, Validators.min(0)]],
      actual_time: [0, [Validators.required, Validators.min(0)]],
      duedate: [null, Validators.required],
      notes: [this.notes]
    });
  }

  getControl(name: string): AbstractControl | null {
    return this.userForm.get(name);
  }

  isInvalid(name: string): boolean {
    const control = this.getControl(name);
    return !!control && control.invalid && (control.touched || control.dirty);
  }

  hasError(name: string, errorName: string): boolean {
    const control = this.getControl(name);
    return !!control && control.hasError(errorName) && (control.touched || control.dirty);
  }

  onDescriptionChange(value: string): void {
    const control = this.userForm.get('description');
    control?.setValue(value);
    control?.markAsDirty();
    control?.updateValueAndValidity();
  }

  onNoteChange(note: { text: string }, value: string): void {
    note.text = value;
  }

  next() {
    if (this.currentStep === 0) {
      const titleControl = this.userForm.get('title');
      if (titleControl?.invalid) {
        titleControl.markAllAsTouched();
        return;
      }
    }

    if (this.currentStep === 1) {
      const dueDateControl = this.userForm.get('duedate');
      if (dueDateControl?.invalid) {
        dueDateControl.markAllAsTouched();
        return;
      }
    }

    if (this.currentStep === 2) {
      const descriptionControl = this.userForm.get('description');
      if (descriptionControl?.invalid) {
        descriptionControl.markAllAsTouched();
        return;
      }
    }

    if (this.currentStep < this.steps.length - 1) {
      this.currentStep++;
    } else {
      this.createTask();
    }
  }

  back() { if (this.currentStep > 0) this.currentStep--; }
  goTo(i: number) { if (i <= this.currentStep) this.currentStep = i; }

  addNote() {
    this.notes.push({ id: ++this.noteSeq, title: 'New Note', text: '' });
  }

  removeNote(i: number) { this.notes.splice(i, 1); }

  reset() {
    this.currentStep = 0;
    this.notes = [{ id: 1, title: 'New Update', text: 'Added more BFS problems.' }];
    this.noteSeq = 1;
    this.userForm.reset({
      title: '',
      description: '',
      status: 'IN_PROGRESS',
      priority: 1,
      estimated_time: 0,
      actual_time: 0,
      duedate: null,
      notes: this.notes
    });
  }

  createTask() {
    if (this.userForm.valid) {
      const payload: TaskCreationRequest = {
        title: this.userForm.value.title,
        description: this.userForm.value.description,
        status: this.userForm.value.status,
        priority: Number(this.userForm.value.priority ?? 1),
        estimated_minutes: Number(this.userForm.value.estimated_time ?? 0),
        actual_minutes: Number(this.userForm.value.actual_time ?? 0),
        duedate: this.userForm.value.duedate ? formatDateKey(this.userForm.value.duedate) : null,
        notes: {
          create: this.notes.map(note => ({
            title: note.title,
            content: note.text || ''
          }))
        }
      };

      this.taskCreationService.createTask(payload).subscribe({
        next: (response) => {
          this.toaster.success(response?.message || 'Task created successfully.');
          this.reset();
        },
        error: (error) => {
          this.toaster.error('Failed to create task.');
        }
      });
    } else {
      this.userForm.markAllAsTouched();
    }
  }
}
