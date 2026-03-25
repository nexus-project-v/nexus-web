import { Component, inject, signal, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule, FormBuilder, Validators } from '@angular/forms';
import { animate, style, transition, trigger } from '@angular/animations';
import { ComponentCatalogService, ComponentItem } from '../../core/services/component-catalog.service';

type ModalMode = 'create' | 'edit';

@Component({
  selector: 'app-catalog',
  standalone: true,
  imports: [CommonModule, FormsModule, ReactiveFormsModule],
  animations: [
    trigger('backdrop', [
      transition(':enter', [style({ opacity: 0 }), animate('180ms ease', style({ opacity: 1 }))]),
      transition(':leave', [animate('150ms ease', style({ opacity: 0 }))]),
    ]),
    trigger('modal', [
      transition(':enter', [
        style({ opacity: 0, transform: 'scale(0.96) translateY(12px)' }),
        animate('220ms cubic-bezier(0.175,0.885,0.32,1.2)', style({ opacity: 1, transform: 'scale(1) translateY(0)' })),
      ]),
      transition(':leave', [animate('160ms ease', style({ opacity: 0, transform: 'scale(0.96) translateY(8px)' }))]),
    ]),
  ],
  templateUrl: './catalog.component.html',
  styleUrls: ['./catalog.component.css'],
})
export class CatalogComponent implements OnInit {
  service = inject(ComponentCatalogService);
  private fb = inject(FormBuilder);

  modalOpen    = signal(false);
  modalMode    = signal<ModalMode>('create');
  editingId    = signal<string | null>(null);
  deleteTarget = signal<ComponentItem | null>(null);
  saving       = signal(false);

  form = this.fb.group({
    name:    ['', Validators.required],
    version: ['', Validators.required],
  });

  ngOnInit() {}

  openCreate() {
    this.form.reset();
    this.editingId.set(null);
    this.modalMode.set('create');
    this.modalOpen.set(true);
  }

  openEdit(comp: ComponentItem) {
    this.form.patchValue({ name: comp.name, version: comp.version });
    this.editingId.set(comp.id);
    this.modalMode.set('edit');
    this.modalOpen.set(true);
  }

  closeModal() {
    this.modalOpen.set(false);
    this.saving.set(false);
  }

  save() {
    if (this.form.invalid) { this.form.markAllAsTouched(); return; }
    this.saving.set(true);
    const val = this.form.getRawValue() as { name: string; version: string };
    const req$ = this.modalMode() === 'create'
      ? this.service.add(val)
      : this.service.update(this.editingId()!, val);

    req$.subscribe({
      next: () => this.closeModal(),
      error: () => this.saving.set(false),
    });
  }

  confirmDelete(comp: ComponentItem) {
    this.deleteTarget.set(comp);
  }

  doDelete() {
    const target = this.deleteTarget();
    if (!target) return;
    this.service.remove(target.id).subscribe({
      next: () => this.deleteTarget.set(null),
      error: () => this.deleteTarget.set(null),
    });
  }
}
