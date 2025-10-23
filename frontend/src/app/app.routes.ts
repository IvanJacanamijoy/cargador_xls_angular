import { Routes } from '@angular/router';
import { UploaderComponent } from './modules/uploader/uploader.component';

export const routes: Routes = [
  { path: '', redirectTo: '/uploader', pathMatch: 'full' },
  { path: 'uploader', component: UploaderComponent },
  // Añade la ruta para el componente de estadísticas cuando lo crees
  // { path: 'estadisticas', component: EstadisticasComponent },
];