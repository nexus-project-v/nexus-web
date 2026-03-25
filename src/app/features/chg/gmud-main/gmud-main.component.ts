import { Component, inject, signal, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule, FormBuilder, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { GmudService } from '../gmud.service';
import { Change, CreateChangeRequest } from '../../../shared/models/gmud.model';
import { animate, style, transition, trigger } from '@angular/animations';
import { ComponentCatalogService } from '../../../core/services/component-catalog.service';

@Component({
  selector: 'app-gmud-main',
  standalone: true,
  imports: [CommonModule, FormsModule, ReactiveFormsModule],
  animations: [
    trigger('confirm', [
      transition(':enter', [style({ opacity: 0, transform: 'scale(0.95)' }), animate('160ms ease', style({ opacity: 1, transform: 'scale(1)' }))]),
      transition(':leave', [animate('120ms ease', style({ opacity: 0, transform: 'scale(0.95)' }))]),
    ]),
  ],
  templateUrl: './gmud-main.component.html',
  styleUrls: ['./gmud-main.component.css'],
})
export class GmudMainComponent implements OnInit, OnDestroy {
  private fb             = inject(FormBuilder);
  private gmudService    = inject(GmudService);
  private catalogService = inject(ComponentCatalogService);
  private router         = inject(Router);

  changes           = this.gmudService.changes;
  catalogComponents = this.catalogService.components;
  confirmChange     = signal<Change | null>(null);

  countdown    = signal(5);
  isSubmitting = signal(false);

  private timerId: any;

  gmudForm = this.fb.group({
    title: [''],
    description: ['', [Validators.required, Validators.minLength(10)]],
    componentId: ['', Validators.required],
    environment: ['DEV'],
    changeType: ['NORMAL'],
    requestBy: ['devops-team']
  });

  ngOnInit() {
    this.timerId = setInterval(() => {
      this.countdown.update(val => {
        if (val <= 1) return 5;
        return val - 1;
      });
    }, 1000);
  }

  ngOnDestroy() {
    if (this.timerId) clearInterval(this.timerId);
  }

  onSubmit() {
    if (this.gmudForm.valid) {
      this.isSubmitting.set(true);
      const val = this.gmudForm.value;
      const payload: CreateChangeRequest = {
        title:       val.title       ?? '',
        description: val.description ?? '',
        componentId: val.componentId ?? '',
        environment: (val.environment ?? 'DEV') as CreateChangeRequest['environment'],
        changeType:  (val.changeType  ?? 'NORMAL') as CreateChangeRequest['changeType'],
        requestBy:   val.requestBy   ?? '',
      };

      this.gmudService.createChange(payload).subscribe({
        next: (res) => {
          this.isSubmitting.set(false);
          this.gmudForm.reset({ environment: 'DEV', changeType: 'NORMAL', requestBy: 'devops-team' });
          this.router.navigate(['/chg/detail', res.id]);
        },
        error: () => this.isSubmitting.set(false)
      });
    } else {
      Object.values(this.gmudForm.controls).forEach(c => c.markAsTouched());
    }
  }

  askDetail(item: Change) {
    this.confirmChange.set(item);
  }

  cancelConfirm() {
    this.confirmChange.set(null);
  }

  goToDetail(item: Change) {
    this.router.navigate(['/chg/detail', item.id]);
  }

  componentName(id: string): string {
    const comp = this.catalogComponents().find(c => c.id === id);
    return comp ? `${comp.name} — v${comp.version}` : id;
  }
}
