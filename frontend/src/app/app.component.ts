import { Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { UploaderComponent } from './pages/uploader/uploader.component';
import { HttpClientModule } from '@angular/common/http'; // ✅ Importa esto

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [
    RouterOutlet,
    HttpClientModule,       // ✅ Añade aquí
    UploaderComponent
  ],
  templateUrl: './app.component.html',
  styleUrls: ['./app.component.css']
})
export class AppComponent {
  title = 'frontend';
}
