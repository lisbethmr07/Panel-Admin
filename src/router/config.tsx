import type { RouteObject } from "react-router-dom";
import NotFound from "@/pages/NotFound";
import AdminLayout from "@/pages/admin/layout";
import DashboardPage from "@/pages/admin/dashboard/page";
import CustomersPage from "@/pages/admin/customers/page";
import CustomerDetailPage from "@/pages/admin/customers/detail/page";
import SubscriptionsPage from "@/pages/admin/subscriptions/page";
import PaymentsPage from "@/pages/admin/payments/page";
import QuotesPage from "@/pages/admin/quotes/page";
import ProjectsPage from "@/pages/admin/projects/page";
import SupportPage from "@/pages/admin/support/page";
import UsersPage from "@/pages/admin/users/page";
import CompanySettingsPage from "@/pages/admin/settings/page";

const routes: RouteObject[] = [
  {
    path: "/",
    element: <AdminLayout />,
    children: [
      { index: true, element: <DashboardPage /> },
      { path: "clientes", element: <CustomersPage /> },
      { path: "clientes/:id", element: <CustomerDetailPage /> },
      { path: "suscripciones", element: <SubscriptionsPage /> },
      { path: "cotizaciones", element: <QuotesPage /> },
      { path: "pagos", element: <PaymentsPage /> },
      { path: "proyectos", element: <ProjectsPage /> },
      { path: "soporte", element: <SupportPage /> },
      { path: "configuracion", element: <CompanySettingsPage /> },
      { path: "usuarios", element: <UsersPage /> },
    ],
  },
  {
    path: "*",
    element: <NotFound />,
  },
];

export default routes;