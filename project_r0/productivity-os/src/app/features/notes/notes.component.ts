import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { HttpParams } from '@angular/common/http';
import { FormsModule } from '@angular/forms';
import { finalize } from 'rxjs';
import { NotesService } from './notes.service';
import { RichTextEditorComponent } from '../../shared/components/rich-text-editor/rich-text-editor.component';
import { taskService } from '../tasks/tasks.service';
import { TaskModel } from '../../core/models/task.model';
import {formatDate,formatDateKey,dateKeyToDate,getTodayKey,getWeekRangeKeys,getMonthRangeKeys,getLast30RangeKeys } from '../../core/shared/timezone';
interface NoteApiItem {
  id: number;
  task_id: number;
  title: string;
  content: string;
  created_at: string | Date;
  updated_at: string | Date;
  plainContent?: string;
}

@Component({
  selector: 'app-notes',
  standalone: true,
  imports: [CommonModule, FormsModule, RichTextEditorComponent],
  templateUrl: './notes.component.html',
  styleUrl: './notes.component.scss',
  providers: [],
})
export class NotesComponent implements OnInit {
  private readonly notesService = inject(NotesService);
  private readonly taskService = inject(taskService);

  notes: NoteApiItem[] = [];
  availableTasks: TaskModel[] = [];
  selectedNote: NoteApiItem | null = null;
  noteDraftContent = '';
  isLoading = false;
  currentPage = 1;
  pageSize = 10;
  totalItems = 0;
  totalPages = 0;
  taskId = 1;
  showDatePicker = false;
  dateRangeDisplay = 'All Dates';
  fromDate = '';
  toDate = '';
  isSaving = false;
  isCreating = false;
  isDeleting = false;
  isDirty = false;
  isRenaming = false;
  renameValue = '';
  searchQuery = '';
  activeMenuNoteId: number | null = null;
  showCreateModal = false;
  showDeleteConfirm = false;
  noteToDelete: NoteApiItem | null = null;
  newNoteTitle = '';
  newNoteContent = '<p></p>';
  // Replace/add these properties and methods
  taskSearchQuery = '';
  showTaskDropdown = false;
  filteredTasks: TaskModel[] = [];

  // Date range for task dropdown filter
  taskFromDate = '';
  taskToDate = '';
  showTaskDatePicker = false;
  taskDateRangeDisplay = 'All Dates';

  // Title editing
  isTitleEditing = false;
  titleEditValue = '';
  isTitleSaving = false;
  private searchTimer: any


  readonly quickRanges = [
    { label: 'Today', fn: () => this.setToday() },
    { label: 'This week', fn: () => this.setThisWeek() },
    { label: 'This month', fn: () => this.setThisMonth() },
    { label: 'Last 30 days', fn: () => this.setLast30() },
  ];

  ngOnInit(): void {
    this.loadAvailableTasks();
  }

  loadAvailableTasks(): void {
    let params = new HttpParams()
      .set('page', '1')
      .set('limit', '50');
    
    if (this.taskFromDate) {
      params = params.set('fromDate', this.taskFromDate);
    }
    
    if (this.taskToDate) {
      params = params.set('toDate', this.taskToDate);
    }
    this.taskService.getTasks(params).subscribe({
      next: (res: any) => {
        const tasks = Array.isArray(res?.data) ? res.data : [];
        this.availableTasks = tasks;
        this.filteredTasks = tasks; // ✅ init filtered list
        if (!this.taskId && tasks.length) this.taskId = tasks[0].task_id;
        this.loadNotes();
      },
      error: () => {
        this.availableTasks = [];
        this.filteredTasks = [];
        this.loadNotes();
      }
    });
  }

  changeTask(taskId: number): void {
    if (!taskId) return;
    this.taskId = taskId;
    this.selectedNote = null;
    this.noteDraftContent = '';
    this.loadNotes();
  }

  loadNotes(page: number = this.currentPage): void {
    if (!this.taskId) return;

    this.isLoading = true;
    this.notesService.getNotes(this.taskId, page, this.pageSize, {
      fromDate: this.fromDate || undefined,
      toDate: this.toDate || undefined,
    })
      .pipe(finalize(() => (this.isLoading = false)))
      .subscribe({
        next: (res: any) => {
          const list = Array.isArray(res?.data) ? res.data : Array.isArray(res?.notes) ? res.notes : [];
          this.notes = list.map((note: NoteApiItem) => ({
            ...note,
            plainContent: this.stripHtml(note.content || note.title || ''),
          }));

          this.totalItems = Number(res?.pagination?.totalItems ?? res?.count ?? list.length ?? 0);
          const fallbackPages = Math.ceil(this.totalItems / this.pageSize) || 1;
          this.totalPages = Number(res?.pagination?.totalPages ?? fallbackPages);
          this.currentPage = Number(res?.pagination?.page ?? page ?? 1);

          if (!this.selectedNote && this.notes.length) {
            this.selectedNote = this.notes[0];
            this.noteDraftContent = this.selectedNote.content || '';
          }

          if (this.selectedNote && !this.notes.some(note => note.id === this.selectedNote?.id)) {
            this.selectedNote = this.notes[0] ?? null;
            this.noteDraftContent = this.selectedNote?.content || '';
          }
        },
        error: () => {
          this.notes = [];
          this.selectedNote = null;
          this.noteDraftContent = '';
          this.totalItems = 0;
          this.totalPages = 0;
        },
      });
  }


  get selectedNoteTitle(): string {
    return this.selectedNote?.title || 'Untitled Note';
  }

  get selectedNoteContent(): string {
    return this.noteDraftContent || this.selectedNote?.content || '<p>No content available.</p>';
  }

  get selectedNoteDate(): string {
    if (!this.selectedNote?.created_at) return 'No date';
  
    return formatDate(this.selectedNote.created_at, {
      month: 'short',
      day: 'numeric',
      year: 'numeric'
    }) || 'No date';
  }

  get previewText(): string {
    return this.stripHtml(this.selectedNote?.content || '');
  }

  updateNoteContent(content: string): void {
    this.noteDraftContent = content;
    if (this.selectedNote) {
      this.selectedNote.content = content;
    }
  }

  goToPage(page: number): void {
    if (page < 1 || page > this.totalPages || page === this.currentPage) return;
    this.loadNotes(page);
  }

  stripHtml(html: string): string {
    const doc = new DOMParser().parseFromString(html || '', 'text/html');
    return (doc.body.textContent || '').replace(/\s+/g, ' ').trim();
  }


  private applyDateRange(from: Date, to: Date): void {
    this.fromDate = formatDateKey(from);
    this.toDate = formatDateKey(to);
    this.updateDateRangeDisplay(from, to);
    this.showDatePicker = false;
    this.currentPage = 1;
    this.loadNotes(1);
  }

  private updateDateRangeDisplay(from: Date, to: Date): void {
    const fmt = (date: Date) => formatDate(date,{day: 'numeric',month: 'short',year: 'numeric'});
    this.dateRangeDisplay = `${fmt(from)} - ${fmt(to)}`;
  }

  setToday(): void {
    const key = getTodayKey();
    const today = dateKeyToDate(key);
    this.applyDateRange(today, today);
  }
  
  setThisWeek(): void {
    const range = getWeekRangeKeys();
    this.applyDateRange(
      dateKeyToDate(range.from),
      dateKeyToDate(range.to)
    );
  }
  
  setThisMonth(): void {
    const range = getMonthRangeKeys();
    this.applyDateRange(
      dateKeyToDate(range.from),
      dateKeyToDate(range.to)
    );
  }
  
  setLast30(): void {
    const range = getLast30RangeKeys();
    this.applyDateRange(
      dateKeyToDate(range.from),
      dateKeyToDate(range.to)
    );
  }
  onCustomDateChange(): void {
    if (!this.fromDate && !this.toDate) {
      this.clearDateRange();
      return;
    }

    // ✅ only one branch runs
    if (this.fromDate && this.toDate) {
      this.updateDateRangeDisplay(
        dateKeyToDate(this.fromDate),
        dateKeyToDate(this.toDate)
      );
      this.currentPage = 1;
      this.loadNotes(1);
      return;
    }

    if (this.fromDate) {
      this.dateRangeDisplay = `From ${formatDate(dateKeyToDate(this.fromDate), {
        day: 'numeric', month: 'short', year: 'numeric'
      })}`;
      return;
    }

    if (this.toDate) {
      this.dateRangeDisplay = `To ${formatDate(dateKeyToDate(this.toDate), {
        day: 'numeric', month: 'short', year: 'numeric'
      })}`;
    }
  }
  clearDateRange(): void {
    this.fromDate = '';
    this.toDate = '';
    this.dateRangeDisplay = 'All Dates';
    this.showDatePicker = false;
    this.currentPage = 1;
    this.loadNotes(1);
  }


  get currentTaskTitle(): string {
    return this.availableTasks.find(t => t.task_id === this.taskId)?.title ?? '—';
  }

  get linkedTaskTitle(): string {
    const id = this.selectedNote?.task_id;
    return this.availableTasks.find(t => t.task_id === id)?.title ?? `Task #${id}`;
  }

  // ── Content change tracking ─────────────────────────────────────

  onContentChange(content: string): void {
    this.noteDraftContent = content;
    this.isDirty = true;
    this.saveState = 'unsaved';
  }

  discardChanges(): void {
    this.noteDraftContent = this.selectedNote?.content || '';
    this.isDirty = false;
    this.saveState = 'saved';
  }

  // ── Save ────────────────────────────────────────────────────────

  saveNote(): void {
    if (!this.selectedNote || !this.isDirty) return;
    this.isSaving = true;
    this.saveState = 'saving'; 
    this.notesService.updateNote(this.selectedNote.task_id, this.selectedNote.id, {
      title: this.selectedNote.title,
      content: this.noteDraftContent,
    }).pipe(finalize(() => this.isSaving = false))
      .subscribe({
        next: () => {
          this.selectedNote!.content = this.noteDraftContent;
          this.isDirty = false;
          this.saveState = 'saved';
        },
        error: () => {
          alert("Failed to save note."); 
          this.saveState = 'failed';
        }
      });
  }

  // ── Create ──────────────────────────────────────────────────────

  openCreateModal(): void {
    this.newNoteTitle = '';
    this.newNoteContent = '<p></p>';
    this.showCreateModal = true;
  }

  closeCreateModal(): void {
    this.showCreateModal = false;
  }

  createNote(): void {
    if(!this.taskId){
      window.alert('Kindly select the task. before creating new note.'); 
      return; 
    }
    const content = this.newNoteContent || '<p></p>';
    const plainText = this.stripHtml(content).trim();
    const generatedTitle = plainText
      ? plainText.replace(/\s+/g, ' ').slice(0, 45).trim() || 'Untitled note'
      : 'Untitled note';

    if (!plainText) return;

    this.isCreating = true;

    this.notesService.addNote(this.taskId, {
      title: generatedTitle,
      content,
    }).pipe(finalize(() => this.isCreating = false))
      .subscribe({
        next: () => {
          this.showCreateModal = false;
          this.loadNotes(1);
          this.saveState = 'saved';
        },
        error: () => alert('Failed to create note.')
      });
  }

  // ── Delete ──────────────────────────────────────────────────────

  deleteNote(note: NoteApiItem): void {
    this.noteToDelete = note;
    this.showDeleteConfirm = true;
    this.activeMenuNoteId = null;
  }

  confirmDelete(): void {
    if (!this.noteToDelete) return;
    this.isDeleting = true;

    this.notesService.deleteNote(this.noteToDelete.id)
      .pipe(finalize(() => this.isDeleting = false))
      .subscribe({
        next: () => {
          this.showDeleteConfirm = false;
          if (this.selectedNote?.id === this.noteToDelete?.id) {
            this.selectedNote = null;
            this.noteDraftContent = '';
            this.isDirty = false;
          }
          this.noteToDelete = null;
          this.loadNotes(this.currentPage);
        },
        error: () => alert('Failed to delete note.')
      });
  }

  // ── Rename ──────────────────────────────────────────────────────

  startRename(note: NoteApiItem): void {
    this.isRenaming = true;
    this.renameValue = note.title;
    this.activeMenuNoteId = null;
    setTimeout(() => (document.querySelector('.title-input.editing') as HTMLElement)?.focus(), 0);
  }

  confirmRename(): void {
    if (!this.renameValue.trim() || !this.selectedNote) return;
    const oldTitle = this.selectedNote.title;
    const nextTitle = this.renameValue.trim();
    this.selectedNote.title = nextTitle;
    this.isRenaming = false;

    this.notesService.updateNote(this.selectedNote.task_id, this.selectedNote.id, { title: nextTitle })
      .subscribe({
        error: () => {
          this.selectedNote!.title = oldTitle;
        }
      });
  }

  cancelRename(): void {
    this.isRenaming = false;
    this.renameValue = '';
  }

  // ── Note menu (⋮) ───────────────────────────────────────────────

  toggleNoteMenu(note: NoteApiItem): void {
    this.activeMenuNoteId = this.activeMenuNoteId === note.id ? null : note.id;
  }

  // ── Search ──────────────────────────────────────────────────────

  onSearch(): void {
    clearTimeout(this.searchTimer);
    this.searchTimer = setTimeout(() => {
      this.currentPage = 1;
      this.loadNotes(1);        // ✅ always go to API
    }, 350);
  }

  clearSearch(): void {
    this.searchQuery = '';
    this.currentPage = 1;
    this.loadNotes(1);          // ✅ reload without query
  }
  // ── selectNote override (reset dirty state) ─────────────────────

  selectNote(note: NoteApiItem): void {
    if (this.isDirty) {
      const ok = confirm('You have unsaved changes. Discard them?');
      if (!ok) return;
    }
    this.selectedNote = note;
    this.noteDraftContent = note.content || '';
    this.isDirty = false;
    this.saveState = 'saved';
    this.isRenaming = false;
    this.activeMenuNoteId = null;
  }
  getTaskTitle(taskId: number): string {
    return this.availableTasks.find(t => t.task_id === taskId)?.title ?? 'General';
  }

  get listHeading(): string {
    if (!this.taskId) return 'All Notes';
    return this.availableTasks.find(t => t.task_id === this.taskId)?.title ?? 'All Notes';
  }

  saveState: 'saved' | 'unsaved' | 'saving' | 'failed' = 'saved';
  get saveStateLabel(): string {
    const map = {
      saved:   '● Saved',
      unsaved: '● Unsaved',
      saving:  '● Saving…',
      failed:  '● Save failed',
    };
    return map[this.saveState];
  }

  get saveStateClass(): string {
    const map = {
      saved:   'state-saved',
      unsaved: 'state-unsaved',
      saving:  'state-saving',
      failed:  'state-failed',
    };
    return map[this.saveState];
  }

  duplicateNote(note: NoteApiItem): void {
    this.activeMenuNoteId = null;
    this.notesService.addNote(note.task_id,{
      title: `${note.title} (copy)`,
      content: note.content,
    }).subscribe({
      next: () => {
        this.loadNotes(this.currentPage); 
        this.saveState = 'saved'; 
      },
      error: () => alert('Failed to duplicate note.')
    });
  }

  // Filter tasks by search + date range
filterTasks(): void {
  let filtered = [...this.availableTasks];

  if (this.taskSearchQuery.trim()) {
    const q = this.taskSearchQuery.toLowerCase();
    filtered = filtered.filter(t => t.title.toLowerCase().includes(q));
  }

  if (this.taskFromDate) {
    filtered = filtered.filter(t => {
      if (!t.duedate) return false;
      const dueDateKey = formatDateKey(t.duedate);
      if (!dueDateKey) return false;
      return dueDateKey >= this.taskFromDate;
    });
  }

  if (this.taskToDate) {
    filtered = filtered.filter(t => {
      if (!t.duedate) return false;
      const dueDateKey = formatDateKey(t.duedate);
      if (!dueDateKey) return false;
      return dueDateKey <= this.taskToDate;
    });
  }

  this.filteredTasks = filtered;
}

selectTask(task: TaskModel): void {
  this.taskId = task.task_id;
  this.showTaskDropdown = false;
  this.taskSearchQuery = '';
  this.selectedNote = null;
  this.noteDraftContent = '';
  this.isDirty = false;
  this.saveState = 'saved';
  this.loadNotes(1);
}

clearTaskFilter(): void {
  this.taskId = 0;
  this.showTaskDropdown = false;
  this.taskSearchQuery = '';
  this.selectedNote = null;
  this.noteDraftContent = '';
  this.loadNotes(1);
}

// Task dropdown date range
applyTaskDateRange(from: Date, to: Date): void {
  this.taskFromDate        = formatDateKey(from);
  this.taskToDate          = formatDateKey(to);
  this.taskDateRangeDisplay = this.buildRangeLabel(from, to);
  this.showTaskDatePicker  = false;
  this.loadAvailableTasks();  // ✅ was just filterTasks() — needs fresh API call with date params
}

clearTaskDateRange(): void {
  this.taskFromDate        = '';
  this.taskToDate          = '';
  this.taskDateRangeDisplay = 'All Dates';
  this.showTaskDatePicker  = false;
  this.loadAvailableTasks();  // ✅ reload without date filter
}

onTaskDateChange(): void {
  if (this.taskFromDate && this.taskToDate) {
    this.taskDateRangeDisplay = this.buildRangeLabel(
      dateKeyToDate(this.taskFromDate),  // ✅ convert to Date first
      dateKeyToDate(this.taskToDate)
    );
    this.filterTasks();
  }
}

setTaskToday(): void {
  const key = getTodayKey();
  const today = dateKeyToDate(key);
  this.applyTaskDateRange(today, today);
}

setTaskThisWeek(): void {
  const range = getWeekRangeKeys();
  this.applyTaskDateRange(
    dateKeyToDate(range.from),
    dateKeyToDate(range.to)
  );
}

setTaskThisMonth(): void {
  const range = getMonthRangeKeys();
  this.applyTaskDateRange(
    dateKeyToDate(range.from),
    dateKeyToDate(range.to)
  );
}

setTaskLast30(): void {
  const range = getLast30RangeKeys();
  this.applyTaskDateRange(
    dateKeyToDate(range.from),
    dateKeyToDate(range.to)
  );
}
readonly taskQuickRanges = [
  { label: 'Today',       fn: () => this.setTaskToday() },
  { label: 'This week',   fn: () => this.setTaskThisWeek() },
  { label: 'This month',  fn: () => this.setTaskThisMonth() },
  { label: 'Last 30 days',fn: () => this.setTaskLast30() },
];

private buildRangeLabel(from: Date, to: Date): string {
  const fmt = (value: Date | string) =>
    formatDate(value, {
      day: 'numeric',
      month: 'short',
      year: 'numeric'
    });

  return `${fmt(from)} - ${fmt(to)}`;
}

get currentTaskLabel(): string {
  if (!this.taskId) return 'All Notes';
  return this.availableTasks.find(t => t.task_id === this.taskId)?.title ?? 'All Notes';
}

// ── Title editing ───────────────────────────────────────────────

startTitleEdit(): void {
  if (!this.selectedNote) return;
  this.isTitleEditing = true;
  this.titleEditValue = this.selectedNote.title;
  setTimeout(() => {
    (document.querySelector('.note-title-edit-input') as HTMLElement)?.focus();
  }, 0);
}

async confirmTitleEdit(): Promise<void> {
  if (!this.selectedNote || !this.titleEditValue.trim()) {
    this.cancelTitleEdit();
    return;
  }

  if (this.titleEditValue.trim() === this.selectedNote.title) {
    this.isTitleEditing = false;
    return;
  }

  const oldTitle = this.selectedNote.title;
  this.isTitleSaving = true;
  this.selectedNote.title = this.titleEditValue.trim();
  this.isTitleEditing = false;

  this.notesService.updateNote(this.taskId, this.selectedNote.id, {
    title: this.titleEditValue.trim(),
    content: this.selectedNote.content || ''
  }).pipe(finalize(() => this.isTitleSaving = false))
    .subscribe({
      next: () => {
        // also update in the notes list
        const listNote = this.notes.find(n => n.id === this.selectedNote?.id);
        if (listNote) listNote.title = this.titleEditValue.trim();
        this.saveState = 'saved'; 
      },
      error: () => {
        this.selectedNote!.title = oldTitle; // revert
        this.saveState = 'failed';
      }
    });
}

cancelTitleEdit(): void {
  this.isTitleEditing = false;
  this.titleEditValue = '';
}

fmtDate(value: string | Date, opts: Intl.DateTimeFormatOptions = {}): string {
  return formatDate(value, {
    day: 'numeric', month: 'short', year: 'numeric',
    ...opts,
  });
}

fmtDateShort(value: string | Date): string {
  return formatDate(value, { month: 'short', day: 'numeric' });
}
}
