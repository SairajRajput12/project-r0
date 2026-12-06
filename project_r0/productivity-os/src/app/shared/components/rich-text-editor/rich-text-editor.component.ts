import { Component, ElementRef, OnDestroy,ChangeDetectorRef, AfterViewInit, ViewChild, Input, SimpleChanges, Output, EventEmitter, HostListener, inject, } from '@angular/core';
import { Editor } from '@tiptap/core';
import StarterKit from '@tiptap/starter-kit';
import CodeBlock from '@tiptap/extension-code-block';
import { Color, TextStyle } from '@tiptap/extension-text-style'; 
import TextAlign from '@tiptap/extension-text-align';
import { Table } from '@tiptap/extension-table';
import { TableRow } from '@tiptap/extension-table';
import { TableHeader } from '@tiptap/extension-table';
import { TableCell } from '@tiptap/extension-table';
import { FontSize } from './font-size.extension';

@Component({
  standalone: true, 
  selector: 'app-rich-text-editor',
  imports: [],
  templateUrl: './rich-text-editor.component.html',
  styleUrl: './rich-text-editor.component.scss'
})
export class RichTextEditorComponent {
  @ViewChild('editorElement')
  editorElement!: ElementRef<HTMLDivElement>;
  private editor!: Editor;
  colors = ['#ffffff', '#9ca3af', '#ef4444', '#f97316', '#eab308', '#22c55e',
          '#06b6d4', '#3b82f6', '#8b5cf6', '#ec4899', '#000000', '#6b7280'];
  showColorPanel = false;
  @Input() content: string | null = '';
  @Input() editable = false;
  @Output() contentChange = new EventEmitter<string>();


  fontSizes = ['12px', '14px', '16px', '18px', '24px', '32px'];
  private cdr = inject(ChangeDetectorRef);


  ngAfterViewInit(): void {
    this.editor = new Editor({
      element: this.editorElement.nativeElement,

      extensions: [
        StarterKit.configure({ codeBlock: false }),
        CodeBlock,
        TextStyle,
        FontSize,
        Table.configure({ resizable: true }),
        TableRow,
        TableHeader,
        TableCell,
        Color,
        TextAlign.configure({ types: ['heading', 'paragraph'] }),
      ],
      editable: this.editable,
      content: this.content ?? '',
      onUpdate: ({ editor }) => this.contentChange.emit(editor.getHTML())
    });
    this.cdr.detectChanges();
  }


  ngOnChanges(ch: SimpleChanges) {
    if (!this.editor) return;
    if (ch['content'] && (this.content ?? '') !== this.editor.getHTML()) {
      this.editor.commands.setContent(this.content ?? '', { emitUpdate: false });
    }
    if (ch['editable']) this.editor.setEditable(this.editable);
  }

  ngOnDestroy(): void {
    this.editor?.destroy();
  }

  toggleBulletList()  { this.editor?.chain().focus().toggleBulletList().run(); }
  toggleOrderedList() { this.editor?.chain().focus().toggleOrderedList().run(); }

  insertTable()    { this.editor?.chain().focus().insertTable({ rows: 3, cols: 3, withHeaderRow: true }).run(); }
  addRow()         { this.editor?.chain().focus().addRowAfter().run(); }
  addColumn()      { this.editor?.chain().focus().addColumnAfter().run(); }
  deleteRow()      { this.editor?.chain().focus().deleteRow().run(); }
  deleteColumn()   { this.editor?.chain().focus().deleteColumn().run(); }
  deleteTable()    { this.editor?.chain().focus().deleteTable().run(); }

  undo() { this.editor?.chain().focus().undo().run(); }
  redo() { this.editor?.chain().focus().redo().run(); }
  canUndo() { return this.editor?.can().undo() ?? false; }
  canRedo() { return this.editor?.can().redo() ?? false; }

  get currentFontSize(): string {
    return this.editor?.getAttributes('textStyle')['fontSize'] ?? '';
  }
  onFontSize(e: Event) {
    const v = (e.target as HTMLSelectElement).value;
    const chain = this.editor?.chain().focus();
    v ? chain?.setFontSize(v).run() : chain?.unsetFontSize().run();
  }

  toggleBold(): void {
    this.editor.chain().focus().toggleBold().run();
  }

  toggleItalic(): void {
    this.editor.chain().focus().toggleItalic().run();
  }

  toggleUnderline(): void {
    this.editor.chain().focus().toggleUnderline().run();
  }

  setHeading(level: 1 | 2 | 3): void {
    this.editor.chain().focus().toggleHeading({ level }).run();
  }

  setParagraph(): void {
    this.editor.chain().focus().setParagraph().run();
  }

  isActive(name: string, attrs?: Record<string, unknown>): boolean {
    return this.editor?.isActive(name, attrs) ?? false;
  }

  toggleCodeBlock() {
    this.editor?.chain().focus().toggleCodeBlock().run();
  }


  // Color
  get currentColor(): string {
    return this.editor?.getAttributes('textStyle')['color'] ?? '';
  }
  setColor(c: string) { this.editor?.chain().focus().setColor(c).run(); }
  clearColor() {
    this.editor?.chain().focus().unsetColor().run();
    this.showColorPanel = false;
  }
  onCustomColor(e: Event) { this.setColor((e.target as HTMLInputElement).value); }

  setAlign(a: 'left' | 'center' | 'right' | 'justify') {
    this.editor?.chain().focus().setTextAlign(a).run();
  }
  isAlign(a: string): boolean {
    return this.editor?.isActive({ textAlign: a }) ?? false;
  }

  @HostListener('document:click', ['$event'])
  onDocClick(e: MouseEvent) {
      if (this.showColorPanel && !(e.target as HTMLElement).closest('.color-picker')) {
        this.showColorPanel = false;
      }
  }
  
}
