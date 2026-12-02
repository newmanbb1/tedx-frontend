import React, { useEffect, useState } from 'react';
import {
  FileSpreadsheet,
  Printer,
  Download,
  Filter,
  Users,
  CheckCircle2,
  DollarSign,
  Ticket,
  Search,
  RefreshCw,
  Award,
  QrCode,
  Banknote,
  ShieldCheck,
  X,
  AlertCircle,
} from 'lucide-react';
import { RegistrationsReportResponse, ReportFilters } from '../../types/index.js';
import { api } from '../../services/api.js';
import { Button } from '../ui/Button.js';
import { Badge } from '../ui/Badge.js';

interface AdminReportsTabProps {
  onNotify?: (message: string, type: 'success' | 'error' | 'warning' | 'info', title?: string) => void;
}

export const AdminReportsTab: React.FC<AdminReportsTabProps> = ({ onNotify }) => {
  const [report, setReport] = useState<RegistrationsReportResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [exportingScope, setExportingScope] = useState<'all' | 'filtered' | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  // Filtros interactivos
  const [statusFilter, setStatusFilter] = useState<string>('APPROVED');
  const [ticketTypeFilter, setTicketTypeFilter] = useState<string>('ALL');
  const [checkinFilter, setCheckinFilter] = useState<string>('ALL');
  const [paymentMethodFilter, setPaymentMethodFilter] = useState<string>('ALL');
  const [searchTerm, setSearchTerm] = useState<string>('');
  const [debouncedSearch, setDebouncedSearch] = useState<string>('');

  // Modo de vista previa en pantalla y paginación ligera
  const [viewMode, setViewMode] = useState<'registrations' | 'orders'>('registrations');
  const [showAllRows, setShowAllRows] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(searchTerm.trim());
    }, 280);
    return () => clearTimeout(timer);
  }, [searchTerm]);

  const currentFilters: ReportFilters = {
    status: statusFilter,
    ticketTypeId: ticketTypeFilter,
    checkinStatus: checkinFilter,
    paymentMethod: paymentMethodFilter,
    search: debouncedSearch || undefined,
  };

  const hasActiveCustomFilter =
    statusFilter !== 'APPROVED' ||
    ticketTypeFilter !== 'ALL' ||
    checkinFilter !== 'ALL' ||
    paymentMethodFilter !== 'ALL' ||
    debouncedSearch.length > 0;

  const loadReport = async () => {
    setLoading(true);
    setErrorMsg(null);
    try {
      const data = await api.getAdminRegistrationsReport(currentFilters);
      setReport(data);
    } catch (err: any) {
      setErrorMsg(err.message || 'No se pudo cargar el reporte de registrados.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadReport();
  }, [statusFilter, ticketTypeFilter, checkinFilter, paymentMethodFilter, debouncedSearch]);

  const handleResetFilters = () => {
    setStatusFilter('APPROVED');
    setTicketTypeFilter('ALL');
    setCheckinFilter('ALL');
    setPaymentMethodFilter('ALL');
    setSearchTerm('');
    setDebouncedSearch('');
  };

  const handleExportExcel = async (scope: 'all' | 'filtered') => {
    setExportingScope(scope);
    try {
      const filename = await api.downloadAdminRegistrationsExcel(currentFilters, scope);
      onNotify?.(
        `Archivo Excel "${filename}" generado con 3 hojas (Asistentes, Órdenes y Resumen de Aforo).`,
        'success',
        'Excel Exportado'
      );
    } catch (err: any) {
      onNotify?.(err.message || 'Error al generar el archivo Excel.', 'error', 'Error de Exportación');
    } finally {
      setExportingScope(null);
    }
  };

  const handlePrintReport = () => {
    window.print();
  };

  const visibleRegistrations = report
    ? showAllRows
      ? report.registrations
      : report.registrations.slice(0, 100)
    : [];

  const visibleOrders = report
    ? showAllRows
      ? report.filteredOrders
      : report.filteredOrders.slice(0, 100)
    : [];

  return (
    <div className="space-y-6">
      {/* Cabecera de Acción en Pantalla (Se oculta al imprimir PDF) */}
      <div className="print:hidden bg-zinc-900/90 border border-zinc-800 rounded-3xl p-5 sm:p-6 shadow-xl space-y-5">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div>
            <h2 className="text-xl font-bold text-white flex items-center gap-2.5">
              <FileSpreadsheet className="w-5 h-5 text-emerald-400" />
              <span>Centro de Reportes Oficiales & Exportación Excel</span>
            </h2>
            <p className="text-xs text-zinc-400 mt-1">
              Genera el padrón oficial de inscritos, auditoría financiera de órdenes, control de asistencia en puerta y métricas por equipo en hora de Bolivia (GMT-4).
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <Button
              variant="primary"
              size="sm"
              isLoading={exportingScope === 'all'}
              disabled={exportingScope !== null}
              onClick={() => handleExportExcel('all')}
              leftIcon={<Download className="w-4 h-4" />}
              className="bg-emerald-600 hover:bg-emerald-500 text-white font-bold shadow-lg shadow-emerald-950/50"
            >
              Excel Completo (.xlsx)
            </Button>

            <Button
              variant="outline"
              size="sm"
              isLoading={exportingScope === 'filtered'}
              disabled={exportingScope !== null || !report}
              onClick={() => handleExportExcel('filtered')}
              leftIcon={<FileSpreadsheet className="w-4 h-4 text-sky-400" />}
              className="border-zinc-700 text-zinc-200 hover:bg-zinc-800 text-xs font-semibold"
            >
              Excel Filtrado ({report ? report.filteredCounts.registrationsCount : 0})
            </Button>

            <Button
              variant="outline"
              size="sm"
              disabled={!report}
              onClick={handlePrintReport}
              leftIcon={<Printer className="w-4 h-4 text-ted-red" />}
              className="border-zinc-700 text-zinc-200 hover:bg-zinc-800 text-xs font-semibold"
            >
              Imprimir / Guardar PDF
            </Button>

            <Button
              variant="ghost"
              size="sm"
              isLoading={loading}
              onClick={loadReport}
              leftIcon={<RefreshCw className="w-4 h-4" />}
              className="text-zinc-400 hover:text-white text-xs"
            >
              Actualizar
            </Button>
          </div>
        </div>

        {/* Barra de Filtros Interactivos */}
        <div className="pt-4 border-t border-zinc-800/80 space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold uppercase tracking-wider text-zinc-400 flex items-center gap-1.5">
              <Filter className="w-3.5 h-3.5 text-ted-red" />
              Filtros del Reporte (Aplican a la vista previa, PDF y Excel Filtrado)
            </span>
            {hasActiveCustomFilter && (
              <button
                type="button"
                onClick={handleResetFilters}
                className="text-[11px] text-rose-400 hover:text-rose-300 inline-flex items-center gap-1 font-semibold"
              >
                <X className="w-3.5 h-3.5" />
                Restablecer filtros
              </button>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
            {/* Búsqueda libre */}
            <div className="relative">
              <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-zinc-500" />
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Nombre, CI, boleto, orden..."
                className="w-full bg-zinc-950 border border-zinc-800 rounded-xl pl-9 pr-3 py-2 text-xs text-white placeholder-zinc-500 focus:outline-none focus:border-ted-red"
              />
            </div>

            {/* Estado de Orden */}
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-ted-red"
            >
              <option value="APPROVED">Solo Aprobadas (Confirmados)</option>
              <option value="ALL">Todas las Órdenes (Histórico)</option>
              <option value="PAYMENT_SUBMITTED">En Revisión (Por Validar)</option>
              <option value="PENDING_PAYMENT">Sin Comprobante</option>
              <option value="REJECTED">Rechazadas</option>
              <option value="CANCELLED">Canceladas / Expiradas</option>
            </select>

            {/* Categoría de Boleto */}
            <select
              value={ticketTypeFilter}
              onChange={(e) => setTicketTypeFilter(e.target.value)}
              className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-ted-red"
            >
              <option value="ALL">Todas las Categorías</option>
              {report?.ticketTypes.map((tt) => (
                <option key={tt.id} value={tt.id}>
                  {tt.name} (Bs {tt.price})
                </option>
              ))}
            </select>

            {/* Estado Puerta Check-in */}
            <select
              value={checkinFilter}
              onChange={(e) => setCheckinFilter(e.target.value)}
              className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-ted-red"
            >
              <option value="ALL">Asistencia Puerta: Todos</option>
              <option value="CHECKED_IN">Ya Ingresaron (1 a 4 checks)</option>
              <option value="NOT_CHECKED_IN">Pendientes de Ingreso (0 checks)</option>
              <option value="COMPLETED_4">Completaron 4/4 Checks</option>
            </select>

            {/* Método de Pago */}
            <select
              value={paymentMethodFilter}
              onChange={(e) => setPaymentMethodFilter(e.target.value)}
              className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-ted-red"
            >
              <option value="ALL">Método Pago: Todos</option>
              <option value="TRANSFER">Pago QR / Transferencia</option>
              <option value="CASH">Efectivo Presencial (Mesa)</option>
            </select>
          </div>
        </div>
      </div>

      {errorMsg && (
        <div className="p-4 rounded-2xl bg-red-950/60 border border-red-800 text-red-200 text-xs flex items-center gap-2">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{errorMsg}</span>
        </div>
      )}

      {loading && !report ? (
        <div className="bg-zinc-900/50 border border-zinc-800 rounded-3xl p-12 text-center space-y-3">
          <div className="w-8 h-8 border-2 border-ted-red border-t-transparent rounded-full animate-spin mx-auto" />
          <p className="text-xs text-zinc-400 font-mono">Consolidando padrón oficial y métricas del evento...</p>
        </div>
      ) : (
        report && (
          <>
            {/* Encabezado Exclusivo de Impresión PDF */}
            <div className="hidden print:block border-b-2 border-black pb-3 mb-4 text-black">
              <div className="flex items-center justify-between">
                <div>
                  <h1 className="text-2xl font-black tracking-tight text-black">
                    {report.eventName} — Reporte Oficial de Registrados
                  </h1>
                  <p className="text-xs text-gray-700 mt-0.5">
                    Generado el {report.generatedAt} (Hora Bolivia GMT-4) • Estado filtro: {statusFilter} • Total mostrados: {report.filteredCounts.registrationsCount} asistentes
                  </p>
                </div>
                <div className="text-right text-xs font-mono text-gray-800">
                  <div>Confirmados: {report.globalCounts.totalApprovedTickets}</div>
                  <div>Recaudado: Bs {report.globalCounts.totalConfirmedRevenue.toFixed(2)}</div>
                </div>
              </div>
            </div>

            {/* Tarjetas KPI de Resumen */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-5 print:grid-cols-4 print:gap-3">
              <div className="bg-zinc-900/80 print:bg-gray-50 border border-zinc-800 print:border-gray-300 rounded-2xl p-4 space-y-1">
                <div className="flex items-center justify-between text-zinc-400 print:text-gray-600">
                  <span className="text-[10px] sm:text-xs font-bold uppercase tracking-wider">Confirmados</span>
                  <Ticket className="w-4 h-4 text-ted-red shrink-0" />
                </div>
                <p className="text-2xl sm:text-3xl font-black text-white print:text-black">
                  {report.globalCounts.totalApprovedTickets}
                </p>
                <p className="text-[11px] text-zinc-400 print:text-gray-600">
                  {report.globalCounts.approvedOrders} órdenes aprobadas ({report.globalCounts.totalOrders} totales)
                </p>
              </div>

              <div className="bg-zinc-900/80 print:bg-gray-50 border border-zinc-800 print:border-gray-300 rounded-2xl p-4 space-y-1">
                <div className="flex items-center justify-between text-zinc-400 print:text-gray-600">
                  <span className="text-[10px] sm:text-xs font-bold uppercase tracking-wider">Asistencia Puerta</span>
                  <CheckCircle2 className="w-4 h-4 text-emerald-400 print:text-emerald-700 shrink-0" />
                </div>
                <p className="text-2xl sm:text-3xl font-black text-white print:text-black">
                  {report.globalCounts.checkedInApprovedTickets}{' '}
                  <span className="text-xs font-normal text-zinc-400 print:text-gray-600">
                    ({report.globalCounts.checkInPercentage}%)
                  </span>
                </p>
                <p className="text-[11px] text-zinc-400 print:text-gray-600">
                  {report.globalCounts.totalScansCount} escaneos totales (checks 1-4)
                </p>
              </div>

              <div className="bg-zinc-900/80 print:bg-gray-50 border border-zinc-800 print:border-gray-300 rounded-2xl p-4 space-y-1">
                <div className="flex items-center justify-between text-zinc-400 print:text-gray-600">
                  <span className="text-[10px] sm:text-xs font-bold uppercase tracking-wider">Recaudación</span>
                  <DollarSign className="w-4 h-4 text-emerald-400 print:text-emerald-700 shrink-0" />
                </div>
                <p className="text-2xl sm:text-3xl font-black text-emerald-400 print:text-black font-mono">
                  Bs {report.globalCounts.totalConfirmedRevenue.toFixed(2)}
                </p>
                <p className="text-[11px] text-zinc-400 print:text-gray-600">
                  {report.globalCounts.pendingReviewOrders} órdenes esperando revisión
                </p>
              </div>

              <div className="bg-zinc-900/80 print:bg-gray-50 border border-zinc-800 print:border-gray-300 rounded-2xl p-4 space-y-1">
                <div className="flex items-center justify-between text-zinc-400 print:text-gray-600">
                  <span className="text-[10px] sm:text-xs font-bold uppercase tracking-wider">Selección Actual</span>
                  <Users className="w-4 h-4 text-sky-400 print:text-sky-700 shrink-0" />
                </div>
                <p className="text-2xl sm:text-3xl font-black text-sky-300 print:text-black">
                  {report.filteredCounts.registrationsCount}
                </p>
                <p className="text-[11px] text-zinc-400 print:text-gray-600">
                  {report.filteredCounts.ordersCount} órdenes • {report.filteredCounts.checkedInCount} acreditados
                </p>
              </div>
            </div>

            {/* Desglose por Categoría, Método de Pago y Equipo */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-5 print:grid-cols-3 print:gap-3">
              {/* Desglose por Categoría */}
              <div className="lg:col-span-2 bg-zinc-900/70 print:bg-white border border-zinc-800 print:border-gray-300 rounded-2xl p-4 sm:p-5 space-y-3">
                <h3 className="text-xs font-bold uppercase tracking-wider text-zinc-300 print:text-black flex items-center gap-2">
                  <Ticket className="w-4 h-4 text-ted-red" />
                  Resumen por Categoría de Entrada
                </h3>
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead>
                      <tr className="border-b border-zinc-800 print:border-gray-300 text-zinc-400 print:text-gray-700">
                        <th className="py-2 pr-3">Categoría</th>
                        <th className="py-2 px-2 text-center">Vendidas</th>
                        <th className="py-2 px-2 text-center">Disponibles</th>
                        <th className="py-2 px-2 text-center">En Puerta</th>
                        <th className="py-2 pl-2 text-right">Recaudado</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-zinc-800/60 print:divide-gray-200">
                      {report.summary.categories.map((cat) => (
                        <tr key={cat.id}>
                          <td className="py-2 pr-3 font-bold text-white print:text-black">
                            {cat.name}{' '}
                            <span className="font-mono text-[10px] text-zinc-400 print:text-gray-600 font-normal">
                              (Bs {cat.price})
                            </span>
                          </td>
                          <td className="py-2 px-2 text-center font-mono text-white print:text-black">
                            {cat.confirmedSold}
                          </td>
                          <td className="py-2 px-2 text-center font-mono text-zinc-400 print:text-gray-600">
                            {cat.remainingQuota}
                          </td>
                          <td className="py-2 px-2 text-center font-mono text-emerald-400 print:text-black">
                            {cat.checkedInCount} ({cat.attendancePercentage}%)
                          </td>
                          <td className="py-2 pl-2 text-right font-mono font-bold text-emerald-400 print:text-black">
                            Bs {cat.confirmedRevenue.toFixed(2)}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* Métodos de Pago y Equipo */}
              <div className="bg-zinc-900/70 print:bg-white border border-zinc-800 print:border-gray-300 rounded-2xl p-4 sm:p-5 space-y-4">
                <div className="space-y-2">
                  <h3 className="text-xs font-bold uppercase tracking-wider text-zinc-300 print:text-black flex items-center gap-2">
                    <QrCode className="w-4 h-4 text-emerald-400 print:text-black" />
                    Métodos de Pago
                  </h3>
                  <div className="space-y-2">
                    {report.summary.paymentMethods.map((pm) => (
                      <div
                        key={pm.method}
                        className="p-2.5 rounded-xl bg-zinc-950/70 print:bg-gray-50 border border-zinc-800/80 print:border-gray-200 flex items-center justify-between text-xs"
                      >
                        <div className="flex items-center gap-2">
                          {pm.method === 'TRANSFER' ? (
                            <QrCode className="w-3.5 h-3.5 text-sky-400 print:text-black" />
                          ) : (
                            <Banknote className="w-3.5 h-3.5 text-emerald-400 print:text-black" />
                          )}
                          <div>
                            <p className="font-semibold text-white print:text-black">{pm.label}</p>
                            <p className="text-[10px] text-zinc-400 print:text-gray-600">
                              {pm.approvedOrders} órdenes • {pm.confirmedTickets} entradas
                            </p>
                          </div>
                        </div>
                        <span className="font-mono font-bold text-emerald-400 print:text-black">
                          Bs {pm.confirmedRevenue.toFixed(2)}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Resumen rápido de equipo */}
                <div className="pt-2 border-t border-zinc-800/80 print:border-gray-200 space-y-1.5 text-xs">
                  <h4 className="text-[11px] font-bold uppercase tracking-wider text-zinc-400 print:text-gray-700 flex items-center gap-1.5">
                    <ShieldCheck className="w-3.5 h-3.5 text-blue-400 print:text-black" />
                    Actividad del Equipo (Top)
                  </h4>
                  {[...report.summary.teamValidators, ...report.summary.teamCheckin].slice(0, 4).map((tm) => (
                    <div key={`${tm.area}-${tm.userId}`} className="flex items-center justify-between text-[11px]">
                      <span className="text-zinc-300 print:text-black truncate pr-2">
                        <strong className="text-[10px] text-zinc-500 print:text-gray-600 mr-1">[{tm.area}]</strong>
                        {tm.name}
                      </span>
                      <span className="font-mono text-zinc-400 print:text-black shrink-0">
                        {tm.count} {tm.area === 'PUERTA' ? 'acred.' : 'órd.'}
                      </span>
                    </div>
                  ))}
                  {report.summary.teamValidators.length === 0 && report.summary.teamCheckin.length === 0 && (
                    <p className="text-[11px] text-zinc-500 italic">Sin actividad de equipo registrada.</p>
                  )}
                </div>
              </div>
            </div>

            {/* Selector Vista Asistentes vs Órdenes */}
            <div className="print:hidden flex flex-wrap items-center justify-between gap-3">
              <div className="inline-flex bg-zinc-900 p-1 rounded-2xl border border-zinc-800 gap-1">
                <button
                  type="button"
                  onClick={() => setViewMode('registrations')}
                  className={`px-4 py-2 rounded-xl text-xs font-bold transition-all ${
                    viewMode === 'registrations'
                      ? 'bg-ted-red text-white shadow-md shadow-ted-red/20'
                      : 'text-zinc-400 hover:text-white'
                  }`}
                >
                  Lista de Registrados / Entradas ({report.filteredCounts.registrationsCount})
                </button>
                <button
                  type="button"
                  onClick={() => setViewMode('orders')}
                  className={`px-4 py-2 rounded-xl text-xs font-bold transition-all ${
                    viewMode === 'orders'
                      ? 'bg-ted-red text-white shadow-md shadow-ted-red/20'
                      : 'text-zinc-400 hover:text-white'
                  }`}
                >
                  Órdenes de Compra ({report.filteredCounts.ordersCount})
                </button>
              </div>

              <span className="text-[11px] text-zinc-400 font-mono">
                Última actualización: {report.generatedAt} (Bolivia)
              </span>
            </div>

            {/* TABLA EN PANTALLA: REGISTRADOS */}
            {viewMode === 'registrations' && (
              <div className="space-y-3 print:hidden">
                {report.registrations.length === 0 ? (
                  <div className="bg-zinc-900/60 border border-zinc-800 rounded-2xl p-10 text-center text-xs text-zinc-400">
                    No existen registros que coincidan con los filtros seleccionados.
                  </div>
                ) : (
                  <>
                    {/* Vista Móvil */}
                    <div className="md:hidden space-y-3">
                      {visibleRegistrations.map((r, idx) => (
                        <div
                          key={r.ticketId}
                          className="bg-zinc-900/90 border border-zinc-800 rounded-2xl p-4 space-y-2.5 text-xs"
                        >
                          <div className="flex items-start justify-between gap-2 border-b border-zinc-800 pb-2">
                            <div>
                              <span className="text-[10px] font-mono text-zinc-500 block">
                                #{idx + 1} • {r.ticketCode}
                              </span>
                              <p className="font-bold text-white text-sm">{r.attendeeName}</p>
                              <p className="text-zinc-400 font-mono">CI: {r.attendeeDocumentId}</p>
                            </div>
                            <span
                              className={`px-2 py-0.5 rounded-full text-[10px] font-bold border ${
                                r.isCheckedIn
                                  ? 'bg-emerald-950/80 text-emerald-300 border-emerald-800'
                                  : 'bg-amber-950/80 text-amber-300 border-amber-800'
                              }`}
                            >
                              {r.isCheckedIn ? `Check ${r.checkInCount}/4` : '0/4 Puerta'}
                            </span>
                          </div>

                          <div className="grid grid-cols-2 gap-2 text-[11px]">
                            <div>
                              <span className="text-zinc-500 block">Categoría</span>
                              <span className="font-bold text-white">{r.ticketTypeName} (Bs {r.unitPrice})</span>
                            </div>
                            <div>
                              <span className="text-zinc-500 block">WhatsApp</span>
                              <span className="font-mono text-zinc-300">{r.attendeePhone || '-'}</span>
                            </div>
                            <div>
                              <span className="text-zinc-500 block">Orden / Pago</span>
                              <span className="font-mono text-zinc-300">
                                {r.orderNumber} ({r.paymentMethod === 'CASH' ? 'Efectivo' : 'QR'})
                              </span>
                            </div>
                            <div>
                              <span className="text-zinc-500 block">Equipo</span>
                              <span className="text-zinc-300 truncate block">
                                {r.checkedInByName || r.reviewedByName || r.collectedByName || '-'}
                              </span>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>

                    {/* Vista Desktop */}
                    <div className="hidden md:block bg-zinc-900/70 border border-zinc-800 rounded-2xl overflow-hidden shadow-xl">
                      <div className="overflow-x-auto">
                        <table className="w-full text-left text-xs">
                          <thead className="bg-zinc-950/90 text-[10px] text-zinc-400 uppercase tracking-wider border-b border-zinc-800">
                            <tr>
                              <th className="px-4 py-3.5">#</th>
                              <th className="px-4 py-3.5">Asistente / Boleto</th>
                              <th className="px-4 py-3.5">Contacto</th>
                              <th className="px-4 py-3.5">Categoría</th>
                              <th className="px-4 py-3.5">Control Puerta</th>
                              <th className="px-4 py-3.5">Orden & Pago</th>
                              <th className="px-4 py-3.5">Equipo / Auditoría</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-zinc-800/70">
                            {visibleRegistrations.map((r, idx) => (
                              <tr key={r.ticketId} className="hover:bg-zinc-800/40 transition-colors">
                                <td className="px-4 py-3 font-mono text-zinc-500">{idx + 1}</td>
                                <td className="px-4 py-3">
                                  <p className="font-bold text-white">{r.attendeeName}</p>
                                  <p className="text-[11px] font-mono text-zinc-400">
                                    CI: {r.attendeeDocumentId} • <span className="text-zinc-300">{r.ticketCode}</span>
                                  </p>
                                  {r.certificateCode && (
                                    <span className="inline-flex items-center gap-1 text-[10px] text-amber-300 mt-0.5 font-mono">
                                      <Award className="w-3 h-3" />
                                      {r.certificateCode}
                                    </span>
                                  )}
                                </td>
                                <td className="px-4 py-3">
                                  <p className="font-mono text-zinc-300">{r.attendeePhone || '-'}</p>
                                  <p className="text-[11px] text-zinc-500 truncate max-w-[170px]">
                                    {r.attendeeEmail || '-'}
                                  </p>
                                </td>
                                <td className="px-4 py-3">
                                  <span className="font-bold text-white block">{r.ticketTypeName}</span>
                                  <span className="font-mono text-[11px] text-emerald-400">
                                    Bs {r.unitPrice.toFixed(2)}
                                  </span>
                                </td>
                                <td className="px-4 py-3">
                                  <span
                                    className={`inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold border ${
                                      r.isCheckedIn
                                        ? 'bg-emerald-950/80 text-emerald-300 border-emerald-800'
                                        : 'bg-zinc-950 text-zinc-400 border-zinc-800'
                                    }`}
                                  >
                                    {r.isCheckedIn ? `Acreditado (${r.checkInCount}/4)` : 'Pendiente (0/4)'}
                                  </span>
                                  {r.checkedInAtFormatted && (
                                    <p className="text-[10px] text-zinc-400 mt-1 font-mono">
                                      {r.checkedInAtFormatted}
                                    </p>
                                  )}
                                  {r.checkedInByName && (
                                    <p className="text-[10px] text-zinc-500">Por: {r.checkedInByName}</p>
                                  )}
                                </td>
                                <td className="px-4 py-3">
                                  <div className="flex items-center gap-1.5">
                                    <span className="font-mono font-bold text-white">{r.orderNumber}</span>
                                    <Badge status={r.orderStatus} className="text-[10px] px-2 py-0" />
                                  </div>
                                  <p className="text-[11px] text-zinc-400 mt-0.5">
                                    {r.paymentMethodLabel}
                                    {r.proofReferenceNumber ? ` • Ref: ${r.proofReferenceNumber}` : ''}
                                  </p>
                                  <p className="text-[10px] text-zinc-500 font-mono">{r.orderCreatedAtFormatted}</p>
                                </td>
                                <td className="px-4 py-3 text-[11px] text-zinc-400 space-y-0.5">
                                  {r.reviewedByName && (
                                    <p className="truncate max-w-[160px]">
                                      <span className="text-zinc-500">Val:</span> {r.reviewedByName}
                                    </p>
                                  )}
                                  {r.collectedByName && (
                                    <p className="truncate max-w-[160px]">
                                      <span className="text-zinc-500">Vol:</span> {r.collectedByName}
                                    </p>
                                  )}
                                  {!r.reviewedByName && !r.collectedByName && <span>-</span>}
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    </div>

                    {report.registrations.length > 100 && (
                      <div className="flex justify-center pt-2">
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => setShowAllRows(!showAllRows)}
                          className="border-zinc-700 text-zinc-300 text-xs"
                        >
                          {showAllRows
                            ? 'Mostrar solo primeros 100 registros'
                            : `Mostrar todos los ${report.registrations.length} registros en pantalla`}
                        </Button>
                      </div>
                    )}
                  </>
                )}
              </div>
            )}

            {/* TABLA EN PANTALLA: ÓRDENES */}
            {viewMode === 'orders' && (
              <div className="space-y-3 print:hidden">
                {report.filteredOrders.length === 0 ? (
                  <div className="bg-zinc-900/60 border border-zinc-800 rounded-2xl p-10 text-center text-xs text-zinc-400">
                    No existen órdenes que coincidan con los filtros seleccionados.
                  </div>
                ) : (
                  <div className="bg-zinc-900/70 border border-zinc-800 rounded-2xl overflow-hidden shadow-xl">
                    <div className="overflow-x-auto">
                      <table className="w-full text-left text-xs">
                        <thead className="bg-zinc-950/90 text-[10px] text-zinc-400 uppercase tracking-wider border-b border-zinc-800">
                          <tr>
                            <th className="px-4 py-3.5">#</th>
                            <th className="px-4 py-3.5">Orden / Fecha BO</th>
                            <th className="px-4 py-3.5">Titular Comprador</th>
                            <th className="px-4 py-3.5">Boletos / Categorías</th>
                            <th className="px-4 py-3.5">Monto</th>
                            <th className="px-4 py-3.5">Estado</th>
                            <th className="px-4 py-3.5">Gestión Equipo</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-zinc-800/70">
                          {visibleOrders.map((ord, idx) => (
                            <tr key={ord.orderId} className="hover:bg-zinc-800/40 transition-colors">
                              <td className="px-4 py-3 font-mono text-zinc-500">{idx + 1}</td>
                              <td className="px-4 py-3">
                                <span className="font-mono font-bold text-white block">{ord.orderNumber}</span>
                                <span className="text-[10px] font-mono text-zinc-400">{ord.createdAtFormatted}</span>
                              </td>
                              <td className="px-4 py-3">
                                <p className="font-bold text-white">{ord.buyerName}</p>
                                <p className="text-[11px] font-mono text-zinc-400">
                                  CI: {ord.buyerDocumentId} • WA: {ord.buyerPhone}
                                </p>
                              </td>
                              <td className="px-4 py-3">
                                <span className="font-bold text-white">{ord.ticketsCount} entradas</span>
                                <p className="text-[11px] text-zinc-400">{ord.categoriesLabel}</p>
                              </td>
                              <td className="px-4 py-3">
                                <span className="font-mono font-bold text-emerald-400 block">
                                  Bs {ord.totalAmount.toFixed(2)}
                                </span>
                                <span className="text-[10px] text-zinc-400">{ord.paymentMethodLabel}</span>
                              </td>
                              <td className="px-4 py-3">
                                <Badge status={ord.status} />
                              </td>
                              <td className="px-4 py-3 text-[11px] text-zinc-400">
                                {ord.reviewedByName && <p>Val: {ord.reviewedByName}</p>}
                                {ord.collectedByName && <p>Vol: {ord.collectedByName}</p>}
                                {!ord.reviewedByName && !ord.collectedByName && <span>-</span>}
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* TABLA COMPLETA PARA IMPRESIÓN / PDF (SIEMPRE 100% DE LOS REGISTROS FILTRADOS) */}
            <div className="hidden print:block mt-4">
              {viewMode === 'orders' ? (
                <>
                  <h3 className="text-sm font-bold uppercase tracking-wider text-black mb-2">
                    Detalle General de Órdenes ({report.filteredOrders.length} órdenes)
                  </h3>
                  <table className="w-full text-left border-collapse text-[10px] text-black">
                    <thead>
                      <tr className="bg-gray-200 border-y border-gray-400">
                        <th className="p-1.5 border border-gray-300">#</th>
                        <th className="p-1.5 border border-gray-300">N° Orden</th>
                        <th className="p-1.5 border border-gray-300">Fecha BO</th>
                        <th className="p-1.5 border border-gray-300">Titular</th>
                        <th className="p-1.5 border border-gray-300">CI</th>
                        <th className="p-1.5 border border-gray-300">WhatsApp</th>
                        <th className="p-1.5 border border-gray-300">Categorías</th>
                        <th className="p-1.5 border border-gray-300 text-right">Bs</th>
                        <th className="p-1.5 border border-gray-300">Estado</th>
                        <th className="p-1.5 border border-gray-300">Validador / Vol.</th>
                      </tr>
                    </thead>
                    <tbody>
                      {report.filteredOrders.map((ord, idx) => (
                        <tr key={`print-ord-${ord.orderId}`} className="border-b border-gray-200">
                          <td className="p-1 border border-gray-300 font-mono">{idx + 1}</td>
                          <td className="p-1 border border-gray-300 font-mono font-bold">{ord.orderNumber}</td>
                          <td className="p-1 border border-gray-300 font-mono">{ord.createdAtFormatted}</td>
                          <td className="p-1 border border-gray-300 font-semibold">{ord.buyerName}</td>
                          <td className="p-1 border border-gray-300 font-mono">{ord.buyerDocumentId}</td>
                          <td className="p-1 border border-gray-300 font-mono">{ord.buyerPhone}</td>
                          <td className="p-1 border border-gray-300">{ord.categoriesLabel}</td>
                          <td className="p-1 border border-gray-300 text-right font-mono">{ord.totalAmount.toFixed(2)}</td>
                          <td className="p-1 border border-gray-300">{ord.statusLabel}</td>
                          <td className="p-1 border border-gray-300">{ord.reviewedByName || ord.collectedByName || '-'}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </>
              ) : (
                <>
                  <h3 className="text-sm font-bold uppercase tracking-wider text-black mb-2">
                    Padrón Detallado de Registrados ({report.registrations.length} registros)
                  </h3>
                  <table className="w-full text-left border-collapse text-[10px] text-black">
                    <thead>
                      <tr className="bg-gray-200 border-y border-gray-400">
                        <th className="p-1.5 border border-gray-300">#</th>
                        <th className="p-1.5 border border-gray-300">Boleto</th>
                        <th className="p-1.5 border border-gray-300">Asistente</th>
                        <th className="p-1.5 border border-gray-300">CI</th>
                        <th className="p-1.5 border border-gray-300">WhatsApp</th>
                        <th className="p-1.5 border border-gray-300">Categoría</th>
                        <th className="p-1.5 border border-gray-300 text-right">Bs</th>
                        <th className="p-1.5 border border-gray-300 text-center">Checks</th>
                        <th className="p-1.5 border border-gray-300">Orden</th>
                        <th className="p-1.5 border border-gray-300">Método</th>
                        <th className="p-1.5 border border-gray-300">Validador / Staff</th>
                      </tr>
                    </thead>
                    <tbody>
                      {report.registrations.map((r, idx) => (
                        <tr key={`print-${r.ticketId}`} className="border-b border-gray-200">
                          <td className="p-1 border border-gray-300 font-mono">{idx + 1}</td>
                          <td className="p-1 border border-gray-300 font-mono">{r.ticketCode}</td>
                          <td className="p-1 border border-gray-300 font-semibold">{r.attendeeName}</td>
                          <td className="p-1 border border-gray-300 font-mono">{r.attendeeDocumentId}</td>
                          <td className="p-1 border border-gray-300 font-mono">{r.attendeePhone || '-'}</td>
                          <td className="p-1 border border-gray-300">{r.ticketTypeName}</td>
                          <td className="p-1 border border-gray-300 text-right font-mono">{r.unitPrice.toFixed(0)}</td>
                          <td className="p-1 border border-gray-300 text-center font-mono">
                            {r.checkInCount}/4
                          </td>
                          <td className="p-1 border border-gray-300 font-mono">
                            {r.orderNumber} ({r.orderStatusLabel})
                          </td>
                          <td className="p-1 border border-gray-300">
                            {r.paymentMethod === 'CASH' ? 'Efectivo' : 'QR'}
                          </td>
                          <td className="p-1 border border-gray-300">
                            {r.checkedInByName || r.reviewedByName || r.collectedByName || '-'}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </>
              )}
            </div>
          </>
        )
      )}
    </div>
  );
};
