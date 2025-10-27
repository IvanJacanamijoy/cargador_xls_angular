import { Component, OnInit, AfterViewInit, ChangeDetectorRef } from '@angular/core';
import { Chart, ChartConfiguration } from 'chart.js/auto';
import { HttpClient } from '@angular/common/http';
import { CommonModule } from '@angular/common';

interface StatisticsData {
  totalRecords: number;
  groupStatistics: { group: string; count: number }[];
  yearJoinedStatistics: { year: string; count: number }[];
  birthYearStatistics: { year: string; count: number }[];
}

@Component({
  selector: 'app-statistics',
  imports: [CommonModule],
  standalone: true,
  templateUrl: './statistics.component.html',
  styleUrls: ['./statistics.component.css']
})
export class StatisticsComponent implements OnInit, AfterViewInit {
  statisticsData: StatisticsData | null = null;
  groupChart: Chart | null = null;
  yearJoinedChart: Chart | null = null;
  birthYearChart: Chart | null = null;

  constructor(private http: HttpClient, private cdr: ChangeDetectorRef) {}

  ngOnInit() {
    this.fetchStatistics();
  }

  ngAfterViewInit() {
    // No necesitamos hacer nada aquí por ahora
  }

  fetchStatistics() {
    this.http.get<StatisticsData>('http://localhost:8000/api/statistics').subscribe({
      next: (data) => {
        this.statisticsData = data;
        this.cdr.detectChanges(); // Forzar la detección de cambios
        setTimeout(() => this.createCharts(), 0); // Crear gráficos en el siguiente ciclo de eventos
      },
      error: (error) => console.error('Error fetching statistics:', error)
    });
  }

  createCharts() {
    if (this.statisticsData) {
      this.createGroupChart();
      this.createYearJoinedChart();
      this.createBirthYearChart();
    }
  }

  createGroupChart() {
    if (!this.statisticsData) return;
    const canvas = document.getElementById('groupChart') as HTMLCanvasElement | null;
    if (!canvas) {
      console.error('Canvas element not found for group chart');
      return;
    }
    const ctx = canvas.getContext('2d');
    if (!ctx) {
      console.error('Unable to get 2D context for group chart');
      return;
    }
    if (this.groupChart) {
      this.groupChart.destroy();
    }
    this.groupChart = new Chart(ctx, {
      type: 'pie',
      data: {
        labels: this.statisticsData.groupStatistics.map(item => item.group),
        datasets: [{
          data: this.statisticsData.groupStatistics.map(item => item.count),
          backgroundColor: [
            'rgba(255, 99, 132, 0.8)',
            'rgba(54, 162, 235, 0.8)',
            'rgba(255, 206, 86, 0.8)',
            'rgba(75, 192, 192, 0.8)',
            'rgba(153, 102, 255, 0.8)',
            'rgba(255, 159, 64, 0.8)',
          ],
        }]
      },
      options: {
        responsive: true,
        plugins: {
          legend: {
            position: 'top',
          },
          title: {
            display: true,
            text: 'Distribución por Grupo de Clientes'
          }
        }
      }
    });
  }

  createYearJoinedChart() {
    if (!this.statisticsData) return;
    const canvas = document.getElementById('yearJoinedChart') as HTMLCanvasElement | null;
    if (!canvas) {
      console.error('Canvas element not found for year joined chart');
      return;
    }
    const ctx = canvas.getContext('2d');
    if (!ctx) {
      console.error('Unable to get 2D context for year joined chart');
      return;
    }
    if (this.yearJoinedChart) {
      this.yearJoinedChart.destroy();
    }
    
    // Ordenar los datos por año (excluyendo "Desconocido")
    const sortedData = this.statisticsData.yearJoinedStatistics
      .filter(item => item.year !== "Desconocido")
      .sort((a, b) => parseInt(a.year) - parseInt(b.year));
    
    // Añadir "Desconocido" al final si existe
    const unknownData = this.statisticsData.yearJoinedStatistics.find(item => item.year === "Desconocido");
    if (unknownData) {
      sortedData.push(unknownData);
    }

    this.yearJoinedChart = new Chart(ctx, {
      type: 'bar',
      data: {
        labels: sortedData.map(item => item.year),
        datasets: [{
          label: 'Clientes por Año de Alta',
          data: sortedData.map(item => item.count),
          backgroundColor: 'rgba(75, 192, 192, 0.8)',
        }]
      },
      options: {
        responsive: true,
        scales: {
          y: {
            beginAtZero: true
          }
        },
        plugins: {
          legend: {
            display: false
          },
          title: {
            display: true,
            text: 'Clientes por Año de Alta'
          }
        }
      }
    });
  }

  createBirthYearChart() {
    if (!this.statisticsData) return;
    const canvas = document.getElementById('birthYearChart') as HTMLCanvasElement | null;
    if (!canvas) {
      console.error('Canvas element not found for birth year chart');
      return;
    }
    const ctx = canvas.getContext('2d');
    if (!ctx) {
      console.error('Unable to get 2D context for birth year chart');
      return;
    }
    if (this.birthYearChart) {
      this.birthYearChart.destroy();
    }

    // Ordenar los datos por año (excluyendo "Desconocido")
    const sortedData = this.statisticsData.birthYearStatistics
      .filter(item => item.year !== "Desconocido")
      .sort((a, b) => parseInt(a.year) - parseInt(b.year));
    
    // Añadir "Desconocido" al final si existe
    const unknownData = this.statisticsData.birthYearStatistics.find(item => item.year === "Desconocido");
    if (unknownData) {
      sortedData.push(unknownData);
    }

    this.birthYearChart = new Chart(ctx, {
      type: 'line',
      data: {
        labels: sortedData.map(item => item.year),
        datasets: [{
          label: 'Clientes por Año de Nacimiento',
          data: sortedData.map(item => item.count),
          fill: false,
          borderColor: 'rgb(75, 192, 192)',
          tension: 0.1
        }]
      },
      options: {
        responsive: true,
        scales: {
          y: {
            beginAtZero: true
          }
        },
        plugins: {
          legend: {
            display: false
          },
          title: {
            display: true,
            text: 'Clientes por Año de Nacimiento'
          }
        }
      }
    });
  }
}
