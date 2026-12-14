export interface NavItem {
  segment: string;
  to: string;
  label: string;
  icon: string;
  description: string;
}

export const NAV_ITEMS: NavItem[] = [
  {
    segment: "",
    to: "/",
    label: "Inicio",
    icon: "ri-dashboard-line",
    description: "Resumen financiero y operativo",
  },
  {
    segment: "clientes",
    to: "/clientes",
    label: "Clientes",
    icon: "ri-building-2-line",
    description: "Fichas, contactos e historial",
  },
  {
    segment: "suscripciones",
    to: "/suscripciones",
    label: "Suscripciones",
    icon: "ri-repeat-2-line",
    description: "Soporte y plataformas",
  },
  {
    segment: "cotizaciones",
    to: "/cotizaciones",
    label: "Cotizaciones",
    icon: "ri-file-list-3-line",
    description: "Crear, ver y administrar cotizaciones",
  },
  {
    segment: "pagos",
    to: "/pagos",
    label: "Pagos",
    icon: "ri-bank-card-line",
    description: "Cobros, períodos y referencias",
  },
  {
    segment: "proyectos",
    to: "/proyectos",
    label: "Gastos",
    icon: "ri-stack-line",
    description: "Tareas, gastos y reparto",
  },
  {
    segment: "soporte",
    to: "/soporte",
    label: "Soporte",
    icon: "ri-customer-service-2-line",
    description: "Tickets, prioridades y responsables",
  },
  {
    segment: "configuracion",
    to: "/configuracion",
    label: "Mi empresa",
    icon: "ri-building-4-line",
    description: "Datos de Nexora en documentos y correos",
  },
  {
    segment: "usuarios",
    to: "/usuarios",
    label: "Usuarios",
    icon: "ri-team-line",
    description: "Cuentas del panel y permisos",
  },
];