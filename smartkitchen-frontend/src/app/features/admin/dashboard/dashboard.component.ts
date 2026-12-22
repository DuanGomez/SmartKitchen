import { Component, inject, OnInit, signal } from '@angular/core';
import { CommonModule, CurrencyPipe, DatePipe } from '@angular/common';
import { RouterModule } from '@angular/router';
import { ApiService } from '../../../core/services/api.service';
import { AuthService } from '../../../core/services/auth.service';
import { SidebarComponent } from '../../../shared/components/sidebar/sidebar.component';
import { TopbarComponent } from '../../../shared/components/topbar/topbar.component';
import { ToastComponent } from '../../../shared/components/toast/toast.component';
import { IconComponent } from '../../../shared/components/icon.component';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule, RouterModule, CurrencyPipe, DatePipe, SidebarComponent, TopbarComponent, ToastComponent, IconComponent],
  template: `
    <sk-toast></sk-toast>
    <div class="sk-layout">
      <sk-sidebar></sk-sidebar>
      <div class="sk-main">
        <sk-topbar title="Dashboard" subtitle="Resumen del día"></sk-topbar>
        <div class="sk-content">

          <!-- Banner -->
          <section class="hero">
            <img class="hero__bg" src="photos/salon.webp" alt="" />
            <div class="hero__copy">
              <p class="hero__kicker"><i class="live"></i>Servicio abierto · {{ hoy }}</p>
              <h1>Buen servicio, <em>{{ nombre }}.</em></h1>
              <p class="hero__lead">Así va el restaurante en este momento.</p>
            </div>
            <dl class="hero__stats">
              <div><dt>Ventas de hoy</dt><dd class="price">{{ totalDia() | currency:'COP':'$':'1.0-0' }}</dd></div>
              <div><dt>Mesas atendiéndose</dt><dd>{{ pedidosAbiertos().length }}</dd></div>
              <div><dt>Mesas libres</dt><dd>{{ mesasDisponibles() }}</dd></div>
            </dl>
          </section>

          <!-- Métricas -->
          <div class="grid-4 mb-3">
            <div class="sk-stat-card">
              <div class="stat-icon" style="background:var(--primary-soft);color:var(--primary)"><sk-icon name="flame" /></div>
              <div class="stat-value">{{ enPreparacion() }}</div>
              <div class="stat-label">Platos en preparación</div>
            </div>
            <div class="sk-stat-card">
              <div class="stat-icon" style="background:var(--success-bg);color:var(--success)"><sk-icon name="table" /></div>
              <div class="stat-value">{{ pedidosAbiertos().length }}</div>
              <div class="stat-label">Mesas activas · {{ mesasDisponibles() }} libres</div>
            </div>
            <div class="sk-stat-card">
              <div class="stat-icon" style="background:var(--warning-bg);color:var(--warning)"><sk-icon name="box" /></div>
              <div class="stat-value">{{ totalProductos() }}</div>
              <div class="stat-label">Productos en carta</div>
            </div>
            <div class="sk-stat-card">
              <div class="stat-icon" style="background:var(--bg-soft-2);color:var(--ink)"><sk-icon name="users" /></div>
              <div class="stat-value">{{ totalUsuarios() }}</div>
              <div class="stat-label">Usuarios activos</div>
            </div>
          </div>

          <div class="cols">
            <!-- Pedidos abiertos -->
            <section class="sk-card sk-ticket orders">
              <div class="card-head">
                <div><p class="eyebrow">Comandas</p><h3>Pedidos abiertos</h3></div>
                <span class="sk-badge badge-muted">{{ pedidosAbiertos().length }}</span>
              </div>
              @if (loading()) {
                <div class="flex justify-center" style="padding:2rem"><div class="sk-spinner"></div></div>
              } @else if (pedidosAbiertos().length === 0) {
                <div class="empty-state"><div class="empty-icon"><sk-icon name="utensils" /></div><p>Sin pedidos activos</p></div>
              } @else {
                <div class="pedidos-list">
                  @for (p of pedidosAbiertos(); track p.id) {
                    <div class="pedido-row">
                      <div class="mesa-num">{{ p.mesaNumero }}</div>
                      <div>
                        <div class="fw-600 text-sm">Mesa {{ p.mesaNumero }}</div>
                        <div class="text-xs text-muted">{{ p.meseroNombre }} · {{ p.items.length }} ítems</div>
                      </div>
                      <div class="ml-auto text-right">
                        <div class="fw-600 price">{{ p.total | currency:'COP':'$':'1.0-0' }}</div>
                        <div class="text-xs text-muted mono">{{ p.fechaCreacion | date:'HH:mm' }}</div>
                      </div>
                    </div>
                  }
                </div>
              }
            </section>

            <!-- Estaciones -->
            <section>
              <h3 class="section-title">Estaciones</h3>
              <div class="stations">
                @for (s of estaciones; track s.route) {
                  <a class="station" [routerLink]="s.route">
                    <img [src]="s.foto" alt="" loading="lazy" />
                    <span class="station__label"><strong>{{ s.label }}</strong><small>{{ s.hint }}</small></span>
                    <span class="station__go"><sk-icon name="arrow-right" [size]="16" /></span>
                  </a>
                }
              </div>
            </section>
          </div>

          <!-- Accesos rápidos -->
          <h3 class="section-title">Administrar</h3>
          <div class="shortcuts">
            @for (a of quickAccess; track a.label) {
              <a [routerLink]="a.route" class="shortcut">
                <span class="shortcut__icon"><sk-icon [name]="a.icon" /></span>
                <span class="shortcut__text"><strong>{{ a.label }}</strong><small>{{ a.hint }}</small></span>
                <sk-icon class="shortcut__arrow" name="chevron-right" [size]="18" />
              </a>
            }
          </div>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .hero {
      position: relative; isolation: isolate; overflow: hidden;
      display: grid; grid-template-columns: 1fr; gap: 2.2rem;
      padding: clamp(1.5rem, 3vw, 2.75rem); margin-bottom: 1.25rem;
      border-radius: 28px; background: var(--ink); color: #f6efe5;
    }
    .hero__bg { position: absolute; inset: 0; z-index: -2; width: 100%; height: 100%; object-fit: cover; object-position: 70% center; }
    .hero::before {
      content: ''; position: absolute; inset: 0; z-index: -1;
      background: linear-gradient(90deg, var(--ink) 30%, rgba(29,23,20,.7) 52%, rgba(29,23,20,.12) 100%);
    }
    .live { display: inline-block; width: 8px; height: 8px; margin-right: .55rem; border-radius: 50%; background: #5fd38d; box-shadow: 0 0 0 4px rgba(95,211,141,.18); vertical-align: 1px; }
    .hero__kicker { font-family: var(--mono); font-size: .72rem; letter-spacing: .1em; text-transform: uppercase; color: #c9b8a6; margin-bottom: .9rem; }
    .hero h1 { color: #fffaf2; font-size: clamp(2.4rem, 5vw, 4rem); font-weight: 500; letter-spacing: -.025em; line-height: 1; max-width: 12ch; }
    .hero h1 em { font-style: italic; color: #ff8a6b; }
    .hero__lead { margin-top: .8rem; color: #d8c9b8; font-size: 1.02rem; }
    .hero__stats {
      display: grid; grid-template-columns: repeat(3, max-content); gap: 0; margin: 0;
      border-top: 1.5px dashed rgba(255,255,255,.22); padding-top: 1.4rem; width: fit-content;
    }
    .hero__stats div { padding-right: 2.25rem; }
    .hero__stats div + div { padding-left: 2.25rem; border-left: 1.5px dashed rgba(255,255,255,.18); }
    .hero__stats dt { font-family: var(--mono); font-size: .68rem; letter-spacing: .1em; text-transform: uppercase; color: #b8a796; }
    .hero__stats dd { margin: .35rem 0 0; font-family: var(--display); font-size: 2.2rem; font-weight: 500; line-height: 1; color: #fffaf2; }
    .hero__stats dd.price { font-family: var(--mono); font-size: 1.9rem; font-weight: 600; letter-spacing: -.015em; }
    .eyebrow { font-family: var(--mono); font-size: .68rem; letter-spacing: .1em; text-transform: uppercase; color: var(--primary); margin-bottom: .25rem; }
    .orders .pedido-row { border-bottom: 1.5px dashed var(--border); }
    .orders .mesa-num { border-radius: 50%; background: var(--primary); color: #fff; font-style: italic; }

    .cols { display: grid; grid-template-columns: 1.1fr 1fr; gap: 1rem; align-items: start; margin-bottom: 2rem; }
    .card-head { display: flex; align-items: flex-start; justify-content: space-between; margin-bottom: 1rem; p { font-size: .82rem; color: var(--text-muted); margin-top: .2rem; } }
    .pedidos-list { display: flex; flex-direction: column; max-height: 380px; overflow-y: auto; }
    .pedido-row { display: flex; align-items: center; gap: .85rem; padding: .8rem .25rem; border-bottom: 1px solid var(--bg-soft); &:last-child { border-bottom: none; } }
    .mesa-num { width: 40px; height: 40px; border-radius: 12px; background: var(--bg-soft); display: flex; align-items: center; justify-content: center; font-family: var(--display); font-weight: 700; flex-shrink: 0; }
    .ml-auto { margin-left: auto; }
    .text-right { text-align: right; }

    .section-title { font-size: 1.15rem; margin-bottom: .85rem; }
    .stations { display: grid; gap: .75rem; }
    .station { position: relative; display: block; height: 112px; border-radius: 20px; overflow: hidden; color: #fff; background: var(--bg-soft-2); }
    .station img { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; transition: transform .8s var(--dc-ease-out); }
    .station::after { content: ''; position: absolute; inset: 0; background: linear-gradient(90deg, rgba(29,23,20,.72) 0%, rgba(29,23,20,.1) 75%); }
    .station:hover img { transform: scale(1.05); }
    .station__label { position: absolute; z-index: 1; left: 1.25rem; bottom: 1rem; display: flex; flex-direction: column; strong { font-family: var(--display); font-style: italic; font-weight: 500; font-size: 1.6rem; letter-spacing: -.02em; } small { font-size: .8rem; opacity: .8; } }
    .station__go { position: absolute; z-index: 1; right: 1rem; bottom: 1rem; width: 34px; height: 34px; border-radius: 50%; background: var(--primary); backdrop-filter: blur(8px); display: grid; place-items: center; }

    .shortcuts { display: grid; grid-template-columns: repeat(auto-fit, minmax(230px, 1fr)); gap: .75rem; }
    .shortcut { display: flex; align-items: center; gap: .9rem; padding: 1rem 1.1rem; border-radius: 18px; background: var(--bg-card); border: 1px solid var(--border); transition: transform .3s var(--dc-ease), box-shadow .3s ease; }
    .shortcut:hover { transform: translateY(-2px); box-shadow: var(--shadow-md); }
    .shortcut__icon { width: 44px; height: 44px; border-radius: 50%; background: var(--primary-soft); color: var(--primary); display: grid; place-items: center; flex-shrink: 0; }
    .shortcut__text { display: flex; flex-direction: column; flex: 1; min-width: 0; strong { font-size: .95rem; font-weight: 600; } small { font-size: .8rem; color: var(--text-muted); } }
    .shortcut__arrow { color: var(--text-muted); }

    @media (max-width: 1100px) { .cols { grid-template-columns: 1fr; } }
    @media (max-width: 800px) {
      .hero__bg { inset: 0; width: 100%; opacity: .35; }
      .hero::before { background: linear-gradient(0deg, var(--ink) 30%, rgba(29,23,20,.6)); }
      .hero__stats { width: 100%; grid-template-columns: repeat(3, 1fr); }
      .hero__stats div { padding-right: .6rem; }
      .hero__stats div + div { padding-left: .8rem; }
      .hero__stats dd { font-size: 1.5rem; }
      .hero__stats dd.price { font-size: 1.1rem; }
      .hero__stats dt { font-size: .58rem; }
    }
  `]
})
export class DashboardComponent implements OnInit {
  private api = inject(ApiService);
  private auth = inject(AuthService);

  loading         = signal(true);
  pedidosAbiertos = signal<any[]>([]);
  mesasDisponibles= signal(0);
  totalDia        = signal(0);
  totalProductos  = signal(0);
  totalUsuarios   = signal(0);
  enPreparacion   = () => this.pedidosAbiertos().reduce((n, p) => n + p.items.filter((i: any) => i.estado === 'ENVIADO').length, 0);

  nombre = (this.auth.user()?.nombre ?? '').split(' ')[0];
  hoy = ((d: string) => d.charAt(0).toUpperCase() + d.slice(1))(
    new Date().toLocaleDateString('es-CO', { weekday: 'long', day: 'numeric', month: 'long' }),
  );

  estaciones = [
    { label: 'Cocina',  hint: 'Parrilla y fritos',     foto: 'photos/cocina.webp', route: '/estacion/cocina' },
    { label: 'Barra',   hint: 'Bebidas y cocteles',    foto: 'photos/barra.webp',  route: '/estacion/barra' },
    { label: 'México',  hint: 'Tacos, burritos, nachos', foto: 'photos/mexico.webp', route: '/estacion/mexico' },
  ];

  quickAccess = [
    { label: 'Productos',  hint: 'Carta, precios y fotos', icon: 'box',     route: '/admin/productos' },
    { label: 'Categorías', hint: 'Secciones y estaciones', icon: 'folder',  route: '/admin/categorias' },
    { label: 'Usuarios',   hint: 'Roles del equipo',       icon: 'users',   route: '/admin/usuarios' },
    { label: 'Mesas',      hint: 'Tomar pedidos',          icon: 'table',   route: '/mesero/mesas' },
    { label: 'Caja',       hint: 'Cobros y facturas',      icon: 'receipt', route: '/caja' },
  ];

  ngOnInit() {
    Promise.all([
      this.api.getPedidosAbiertos().toPromise(),
      this.api.getMesas().toPromise(),
      this.api.getTodosProductos().toPromise(),
      this.api.getUsuarios().toPromise(),
      this.api.getFacturasHoy().toPromise(),
    ]).then(([pedidos, mesas, productos, usuarios, ventas]) => {
      this.pedidosAbiertos.set(pedidos ?? []);
      this.mesasDisponibles.set((mesas ?? []).filter((m: any) => m.estado === 'DISPONIBLE').length);
      this.totalProductos.set((productos ?? []).filter((p: any) => p.activo).length);
      this.totalUsuarios.set((usuarios ?? []).filter((u: any) => u.activo).length);
      this.totalDia.set((ventas as any)?.total ?? 0);
      this.loading.set(false);
    }).catch(() => this.loading.set(false));
  }
}
