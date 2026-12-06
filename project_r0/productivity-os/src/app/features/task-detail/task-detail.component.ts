import { Component, HostListener, inject } from '@angular/core';
import { ActivatedRoute, Router, RouterLink, RouterLinkActive } from '@angular/router';
import { taskDetailService } from './task-detail.service';
import { NoteModel, TaskAddition, taskDetail, taskDetailResponse } from '../../core/models/task.model';
import { CommonModule } from '@angular/common';
import { MatTabsModule } from '@angular/material/tabs';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators, AbstractControl, ValidationErrors, FormControl } from '@angular/forms';
import { RichTextEditorComponent } from '../../shared/components/rich-text-editor/rich-text-editor.component';
import { finalize } from 'rxjs';
import { ToasterService } from '../../shared/services/toaster.service';
import { formatDate, formatDateKey } from '../../core/shared/timezone';


@Component({
  selector: 'app-task-detail',
  imports: [CommonModule, MatTabsModule, ReactiveFormsModule, RichTextEditorComponent,RouterLink],
  providers: [taskDetailService],
  templateUrl: './task-detail.component.html',
  styleUrl: './task-detail.component.scss'
})
export class TaskDetailComponent {
    taskDetailObj: taskDetail | null = null;
    isEditing = false;
    private fb = inject(FormBuilder);
    private originalDescription = '';
    private originalContent = '';


    taskForm: FormGroup = this.fb.group({
      title: ['', [Validators.required, Validators.maxLength(150)]],
      status: ['', Validators.required],
      priority: [1, Validators.required],
      duedate: ['', Validators.required],
      description: ['', [Validators.required, Validators.maxLength(5000)]],
      estimated_minutes: [null, [Validators.required, Validators.min(1), Validators.max(10000), Validators.pattern(/^\d+$/)]],
      actual_minutes: [0, [Validators.required, Validators.min(0), Validators.max(10000), Validators.pattern(/^\d+$/)]],
    });
    isSaving: boolean = false;
    isDeleting = false;
    statusOptions = [
      { value: 'IN_PROGRESS', label: 'In Progress' },
      { value: 'COMPLETED', label: 'Completed' },
    ];
    priorityOptions = [
      { value: 1, label: 'Low' },
      { value: 2, label: 'Medium' },
      { value: 3, label: 'High' },
    ];

    editingNoteIndex: number | null = null;   // -1 = naya note add ho raha hai
    isSavingNote = false;

    noteForm = new FormGroup({
      title: new FormControl('', { nonNullable: true, validators: [Validators.required, Validators.maxLength(100)] }),
      content: new FormControl('', { nonNullable: true, validators: [Validators.required, Validators.maxLength(2000)] }),
    });



    constructor(private route: ActivatedRoute,private router: Router,private taskDetailService: taskDetailService,private toaster: ToasterService){} 

    ngOnInit(){
      this.fetchTaskDetail(); 
      this.initForm(); 
    }

    private patchTaskFormFromDetail(): void {
      if (!this.taskDetailObj) return;

      this.taskForm.patchValue({
        title: this.taskDetailObj.title ?? '',
        status: this.taskDetailObj.status ?? 'IN_PROGRESS',
        priority: this.taskDetailObj.priority ?? 1,
        duedate: formatDateKey(this.taskDetailObj?.duedate),
        description: this.taskDetailObj.description ?? '',
        estimated_minutes: this.taskDetailObj.estimated_minutes ?? 0,
        actual_minutes: this.taskDetailObj.actual_minutes ?? 0,
      });
      this.taskForm.markAsPristine();
    }

    fetchTaskDetail(): void {
      // console.log(history?.state?.taskId); 
      if(!history?.state?.taskId){
        this.router.navigate(['/panel/dashboard']);
        return; 
      }

      this.taskDetailService.getTaskDetail(history?.state?.taskId).subscribe({
        next: (data: taskDetailResponse) => {
          this.taskDetailObj = data?.data?.task; 
          this.patchTaskFormFromDetail();
          if(this.taskDetailObj.notes){
            this.taskDetailObj.notes = this.taskDetailObj?.notes?.map((value: NoteModel) => {
                const p = this.stripHtml(value?.title); 
                return {plainContent: p,...value}
            });
          }
        }, 
        error: () => {

        }
      })
    }

    @HostListener('window:beforeunload', ['$event'])
    onBeforeUnload(e: BeforeUnloadEvent) {
      if (this.isEditing && this.taskForm.dirty) e.preventDefault();
    }

    getStatus(status: string | undefined): string {
      switch(status){
        case 'IN_PROGRESS': 
          return 'In Progress'; 
        case 'COMPLETED': 
          return 'COMPLETED'; 
      }
      return ''; 
    }

    getPriority(priority: number | undefined): string {
      switch(priority){
        case 1: 
          return 'low'; 
        case 2: 
          return 'medium'; 
        case 3: 
          return 'High'; 
      }
      return ''; 
    }

    private initForm(): void {
      this.taskForm = this.fb.group({
        title: ['', [Validators.required, Validators.maxLength(150)]],
        status: ['', Validators.required],
        priority: [1, Validators.required],
        duedate: ['', Validators.required],
        description: ['', [Validators.required, Validators.maxLength(5000)]],
        estimated_minutes: [null, [Validators.required, Validators.min(1), Validators.max(10000), Validators.pattern(/^\d+$/)]],
        actual_minutes: [0, [Validators.required, Validators.min(0), Validators.max(10000), Validators.pattern(/^\d+$/)]],
      });
    }

    // call initForm() in ngOnInit, then patch after the task loads
    // private patchForm(): void {
    //   this.taskForm.patchValue({
    //     description: this.taskDetailObj?.description ?? '',
    //     estimated_minutes: this.taskDetailObj?.estimated_minutes,
    //     actual_minutes: this.taskDetailObj?.actual_minutes,
    //   });
    //   this.taskForm.markAsPristine();
    // }

    startEdit() {
      this.patchFromTask();
      this.taskForm.markAsPristine();
      this.isEditing = true;
    }

    addTime(): void {
      if (!this.taskDetailObj) {
        this.toaster.error('Task data is still loading.');
        return;
      }

      this.patchFromTask();
      this.taskForm.patchValue({
        status: this.taskDetailObj.status === 'COMPLETED' ? 'IN_PROGRESS' : (this.taskDetailObj.status ?? 'IN_PROGRESS'),
      });
      this.isEditing = true;
    }

    cancelEdit() {
      if (this.taskForm.dirty && !confirm('Discard unsaved changes?')) return;
      this.patchFromTask();
      this.isEditing = false;
    }


    hasError(name: string, err: string): boolean {
      const c = this.taskForm.get(name);
      return !!c && c.touched && c.hasError(err);
    }

    get utilization(): number {
      const { actual_minutes, estimated_minutes } = this.isEditing
        ? this.taskForm.value
        : (this.taskDetailObj ?? {});
      return ((actual_minutes || 0) / (estimated_minutes || 1)) * 100;
    }
    onDescriptionChange(html: string) {
      const value = html === '<p></p>' ? '' : html;
      const ctrl = this.taskForm.get('description');
      ctrl?.setValue(value);
      value === this.originalDescription ? ctrl?.markAsPristine() : ctrl?.markAsDirty();
    }


    private buildPayload(overrides: Partial<TaskAddition> = {}): TaskAddition {
      const t = this.taskDetailObj;
      if (!t) {
        throw new Error('Task detail is not loaded yet.');
      }

      return {
        userId: t.userId,
        task_id: t.task_id,
        title: t.title,
        description: t.description,
        status: t.status,
        priority: t.priority,
        estimated_minutes: t.estimated_minutes,
        actual_minutes: t.actual_minutes,
        duedate: t.duedate,
        ...overrides,
      };
    }

    private submit(payload: TaskAddition): void {
      this.isSaving = true;
      this.taskDetailService.addTask(payload)
        .pipe(finalize(() => (this.isSaving = false)))
        .subscribe({
          next: (res) => {
            const updatedTask = res?.data?.updatedTask ?? res?.data?.createdTask ?? payload;
            this.taskDetailObj = {
              ...this.taskDetailObj,
              ...updatedTask,
              description: payload.description,
              estimated_minutes: payload.estimated_minutes,
              actual_minutes: payload.actual_minutes,
              status: payload.status,
              priority: payload.priority,
              duedate: payload.duedate,
            } as taskDetail;
            this.taskForm.markAsPristine();
            this.isEditing = false;
            this.fetchTaskDetail(); 
          },
          error: err => this.toaster.error(err?.message || 'Not able to save'),
        });
    }

    // description Save button: only description changes, everything else is sent as stored
    saveDescription() {
      const ctrl = this.taskForm.get('description');
      if (!ctrl || ctrl.invalid) { ctrl?.markAsTouched(); return; }
      this.submit(this.buildPayload({ description: ctrl.value }));
    }

    // bottom form Save (replace your existing save())
    save() {
      if (this.taskForm.invalid) { this.taskForm.markAllAsTouched(); return; }
      const v = this.taskForm.getRawValue();
      this.submit(this.buildPayload({
        title: v.title.trim(),
        description: v.description,
        status: v.status,
        priority: Number(v.priority),
        duedate: new Date(formatDateKey(v.duedate)),
        estimated_minutes: Number(v.estimated_minutes),
        actual_minutes: Number(v.actual_minutes),
      }));
    }

    hasUnsavedChanges() { return this.isEditing && this.taskForm.dirty; }

    completeTask(): void {
      if (!this.taskDetailObj) {
        this.toaster.error('Task data is still loading.');
        return;
      }

      if (!this.taskForm.valid) {
        this.taskForm.patchValue({
          title: this.taskDetailObj.title,
          status: this.taskDetailObj.status,
          priority: this.taskDetailObj.priority,
          duedate: this.taskDetailObj.duedate ? formatDateKey(this.taskDetailObj.duedate) : '',
          description: this.taskDetailObj.description ?? '',
          estimated_minutes: this.taskDetailObj.estimated_minutes,
          actual_minutes: this.taskDetailObj.actual_minutes,
        });
      }

      if (this.taskForm.invalid) {
        this.taskForm.markAllAsTouched();
        this.toaster.error('Kindly fill the data correctly !');
        return;
      }

      const v = this.taskForm.getRawValue();
      this.submit(this.buildPayload({
        description: v.description,
        estimated_minutes: Number(v.estimated_minutes),
        actual_minutes: Number(v.actual_minutes),
        status: 'COMPLETED',
      }));
    }

    private patchFromTask() {
      const t = this.taskDetailObj;
      this.originalDescription = t?.description ?? '';
      this.taskForm.reset({
        title: t?.title ?? '',
        description: t?.description ?? '',
        status: t?.status ?? 'IN_PROGRESS',
        priority: t?.priority ?? 1,
        duedate: formatDateKey(t?.duedate as Date),
        estimated_minutes: t?.estimated_minutes ?? 0,
        actual_minutes: t?.actual_minutes ?? 0,
      });
    }


  startAddNote() { this.noteForm.reset({ title: '', content: '' }); this.editingNoteIndex = -1; }
  startNoteEdit(note: any, i: number) {
    this.originalContent = note.content; 
    this.noteForm.reset({ title: note.title, content: note.content });
    this.editingNoteIndex = i;
  }
  cancelNoteEdit() { this.noteForm.reset({ title: '', content: '' }); this.editingNoteIndex = null; }

  saveNote() {
    if (!this.taskDetailObj?.task_id) {
      this.toaster.error('Task is not loaded yet.');
      return;
    }
    const i = this.editingNoteIndex;
    if (i === null) return;
    if (this.noteForm.invalid) { this.noteForm.markAllAsTouched(); return; }

    const value = this.noteForm.getRawValue();
    const notes = [...(this.taskDetailObj?.notes ?? [])];
    const req$ = i === -1
      ? this.taskDetailService.addNote(this.taskDetailObj.task_id, value)
      : this.taskDetailService.updateNote(this.taskDetailObj.task_id, notes[i].id, value);

    this.isSavingNote = true;
    req$.pipe(finalize(() => (this.isSavingNote = false))).subscribe({
      next: (res: any) => {
        if (i === -1) {
          notes.unshift({ created_at: new Date().toISOString(), ...value, ...(res?.data ?? {}) });
        } else {
          notes[i] = { ...notes[i], ...value };
        }
        this.taskDetailObj = { ...this.taskDetailObj, notes } as any;
        this.editingNoteIndex = null;
        this.noteForm.reset({ title: '', content: '' });
        this.toaster.success(i === -1 ? 'Note added successfully' : 'Note updated successfully');
        this.fetchTaskDetail();
      },
      error: () => this.toaster.error('Note save failed')
    });
  }

  deleteNote(note: any, i: number) {
    if (!note?.id) {
      this.toaster.error('Note id is missing.');
      return;
    }

    if (!confirm('Delete this note?')) {
      return;
    }

    this.taskDetailService.deleteNote(note.id).subscribe({
      next: () => {
        const notes = [...(this.taskDetailObj?.notes ?? [])];
        notes.splice(i, 1);
        this.taskDetailObj = { ...this.taskDetailObj, notes } as any;
        this.toaster.success('Note deleted successfully');
        this.fetchTaskDetail();
      },
      error: () => this.toaster.error('Failed to delete note')
    });
  }

  onContentChange(html: string): void{
    const value = html === '<p></p>' ? '' : html;
    const ctrl = this.noteForm.get('content');
    ctrl?.setValue(value);
    value === this.originalContent ? ctrl?.markAsPristine() : ctrl?.markAsDirty();
  }

  private stripHtml(html: string): string {
    const doc = new DOMParser().parseFromString(html || '', 'text/html');
    return (doc.body.textContent || '').replace(/\s+/g, ' ').trim();
  }

  deleteTask(): void {
    if (!this.taskDetailObj?.task_id) {
      this.toaster.error('Task is not loaded yet.');
      return;
    }

    if (!confirm(`Delete task #${this.taskDetailObj.task_id}? This action cannot be undone.`)) {
      return;
    }

    this.isDeleting = true;
    this.taskDetailService.deleteTask(this.taskDetailObj.task_id)
      .pipe(finalize(() => (this.isDeleting = false)))
      .subscribe({
        next: () => {
          this.toaster.success('Task deleted successfully');
          this.router.navigate(['/panel/tasks']);
        },
        error: (err) => {
          this.toaster.error(err?.error?.message || 'Failed to delete task');
        }
      });
  }

  fmtDate(value: string | Date | null | undefined,
    opts: Intl.DateTimeFormatOptions = {}): string {
    if (!value) return '—';
    return formatDate(value, {
      day: '2-digit', month: 'short', year: 'numeric', ...opts
    });
  }

  fmtDateTime(value: string | Date | null | undefined): string {
    if (!value) return '—';
    return formatDate(value, {
      day: '2-digit', month: 'short', year: 'numeric',
      hour: '2-digit', minute: '2-digit'
    });
  }

  fmtTime(value: string | Date | null | undefined): string {
    if (!value) return '—';
    return formatDate(value, { hour: '2-digit', minute: '2-digit' });
  }

}
