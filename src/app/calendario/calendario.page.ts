import { Component, OnInit, ViewChild } from '@angular/core';
import { CalendarComponent, CalendarMode } from 'ionic7-calendar';
import { EventosService } from '../services/eventos.service';

@Component({
  selector: 'app-calendario',
  templateUrl: './calendario.page.html',
  styleUrls: ['./calendario.page.scss'],
})
export class CalendarioPage implements OnInit {

  eventSource: any[] = [];
  viewTitle = '';
  filteredEvents: any[] = [];
  allEvents: any[] = [];

  calendar = {
    mode: 'month' as CalendarMode,
    currentDate: new Date(),
    formatWeekTitle: "MMMM yyyy, 'Semana' w",
    allDayLabel: "Integral",
    noEventsLabel: "Sem evento neste dia."
  };

  @ViewChild('myCal') myCal!: CalendarComponent;

  constructor(private eventosService: EventosService) { }

  onCurrentDateChanged(newDate: Date) {

    const dataInicio = '2000-01-01';
    const dataFim = '2030-12-30';
    const modo = this.calendar.mode;
    this.carregarEventos(dataInicio, dataFim, modo);
  }
  async ngOnInit() {

    const dataInicio = '2000-01-01';
    const dataFim = '2030-12-30';

    try {
      await this.carregarEventos(dataInicio, dataFim, 'month');
      this.atualizarEventosFiltrados();
    } catch (error) {
      console.error('Erro ao carregar eventos:', error);
    }
  }

  ngAfterViewInit() {
    if (this.myCal) {
      this.myCal.loadEvents();
    } else {
      console.error('this.myCal is still undefined');
    }
  }

  onModeChange(event: any, modo: string) {

    const dataInicio = '2000-01-01';
    const dataFim = '2030-12-30';
    this.carregarEventos(dataInicio, dataFim, modo);


  }

  async carregarEventos(dataInicio: string, dataFim: string, modo: string): Promise<any[]> {
    try {

      const eventos = await this.eventosService.getEventosCalendario(dataInicio, dataFim).toPromise();
      const eventosFiltrados = this.filtrarEventosDuplicados(eventos!);
      this.eventSource = eventosFiltrados.map(evento => ({
        title: evento.nomeEvento,
        startTime: new Date(evento.dataInicio),
        endTime: new Date(evento.dataFim),
        allDay: true
      }));
      this.allEvents = this.eventSource;
      this.atualizarEventosFiltrados();
    } catch (error) {
      console.error('Erro ao carregar eventos:', error);
    }
    return this.eventSource;
  }

  filtrarEventosDuplicados(eventos: any[]): any[] {
    const eventosUnicos = eventos.filter((evento, index, self) =>
      index === self.findIndex(e =>
        e.nomeEvento === evento.nomeEvento &&
        e.dataInicio === evento.dataInicio &&
        e.dataFim === evento.dataFim
      )
    );

    return eventosUnicos;
  }

  atualizarEventosFiltrados() {
    let dataInicio: Date;
    let dataFim: Date;

    switch (this.calendar.mode) {
      case 'month':
        dataInicio = new Date(this.myCal.currentDate.getFullYear(), this.myCal.currentDate.getMonth(), 1);
        dataInicio.setHours(0, 0, 0, 0);
        dataFim = new Date(this.myCal.currentDate.getFullYear(), this.myCal.currentDate.getMonth() + 1, 0);
        dataFim.setHours(23, 59, 59, 999);
        break;

      case 'week':
        dataInicio = new Date(this.myCal.currentDate);
        dataInicio.setHours(0, 0, 0, 0);
        dataInicio.setDate(dataInicio.getDate() - dataInicio.getDay() + (dataInicio.getDay() === 0 ? -6 : 1));
        dataFim = new Date(dataInicio);
        dataFim.setDate(dataInicio.getDate() + 6);
        dataFim.setHours(23, 59, 59, 999);
        break;

      case 'day':
        dataInicio = new Date(this.myCal.currentDate);
        dataInicio.setHours(0, 0, 0, 0);

        dataFim = new Date(this.myCal.currentDate);
        dataFim.setHours(23, 59, 59, 999);
        break;

      default:
        console.error('Modo de calendário não reconhecido:', this.calendar.mode);
        return;


    }

    this.filteredEvents = this.allEvents.filter(event => {
      return (
        event.startTime >= dataInicio &&
        event.endTime <= dataFim
      );
    });

    if (this.myCal) {
      this.myCal.loadEvents();
    } else {
      console.error('this.myCal is still undefined');
    }
  }



  setToday() {
    this.myCal.currentDate = new Date();
    this.atualizarEventosFiltrados();
  }

  calendarBack() {
    this.myCal.slidePrev();
  }

  calendarForward() {
    this.myCal.slideNext();
  }
}
