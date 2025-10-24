import { Routes } from '@angular/router';
import { UploaderComponent } from './modules/uploader/uploader.component';
import { StatisticsComponent } from './modules/statistics/statistics.component';

export const routes: Routes = [
  { path: '', redirectTo: '/uploader', pathMatch: 'full' },
  { path: 'uploader', component: UploaderComponent },
  { path: 'estadisticas', component: StatisticsComponent },
];