import { Component, inject, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule, FormBuilder, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { GmudService } from '../gmud.service';
import { ComponentCatalogService } from '../../../core/services/component-catalog.service';
import { Change, CreateScheduledRequest } from '../../../shared/models/gmud.model';

@Component({
  selector: 'app-gmud-detail',
  standalone: true,
  imports: [CommonModule, FormsModule, ReactiveFormsModule],
  templateUrl: './gmud-detail.component.html',
  styleUrls: ['./gmud-detail.component.css'],
})
export class GmudDetailComponent implements OnInit {
  private route          = inject(ActivatedRoute);
  private router         = inject(Router);
  private gmudService    = inject(GmudService);
  private catalogService = inject(ComponentCatalogService);
  private fb             = inject(FormBuilder);

  change            = signal<Change | null>(null);
  status            = this.gmudService.selectedChangeStatus;
  changeTimeline    = this.gmudService.changeTimeline;
  catalogComponents = this.catalogService.components;

  timelineOpen = signal(true);
  logsOpen     = signal(true);

  isSavingSchedule = signal(false);
  scheduleError    = signal<string | null>(null);

  scheduleForm = this.fb.group({
    responsible: ['', Validators.required],
    start:       ['', Validators.required],
    end:         ['', Validators.required],
  });

  ngOnInit() {
    const id = this.route.snapshot.paramMap.get('id');
    if (!id) { this.router.navigate(['/chg']); return; }

    const found = this.gmudService.changes().find(c => c.id === id);
    if (found) this.change.set(found);

    this.gmudService.selectChange(id);
  }

  goBack() {
    this.router.navigate(['/chg']);
  }

  componentName(id: string): string {
    const comp = this.catalogComponents().find(c => c.id === id);
    return comp ? `${comp.name} — v${comp.version}` : id;
  }

  submitSchedule(changeId: string) {
    if (this.scheduleForm.invalid) {
      Object.values(this.scheduleForm.controls).forEach(c => c.markAsTouched());
      return;
    }
    this.isSavingSchedule.set(true);
    this.scheduleError.set(null);
    const val = this.scheduleForm.value;
    const payload: CreateScheduledRequest = {
      responsible: val.responsible ?? '',
      start:       new Date(val.start!).toISOString(),
      end:         new Date(val.end!).toISOString(),
      changeId,
    };
    this.gmudService.createSchedule(payload).subscribe({
      next: () => {
        this.isSavingSchedule.set(false);
        this.scheduleForm.reset();
        this.gmudService.selectChange(changeId);
        const updated = this.gmudService.changes().find(c => c.id === changeId);
        if (updated) this.change.set({ ...updated });
      },
      error: () => {
        this.isSavingSchedule.set(false);
        this.scheduleError.set('Erro ao criar agendamento. Tente novamente.');
      },
    });
  }
}
