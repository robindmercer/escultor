import React, { useEffect, useState } from "react";
import { supabase } from "../../supabase-client";
import CotizacionModal from "../../components/modal/CotizacionModal";
import {
   Plus,
} from "lucide-react";
import { ESTADOS_COTIZACION  } from "../../utils/estados";
export default function Miscotizaciones() {
   const [cotizaciones, setCotizacions] = useState([]);
   const token = localStorage.getItem("authjwt");
   const [loading, setLoading] = useState(true);
   const [selectedCotizacion, setSelectedCotizacion] = useState(null); // 👈 Starts as null
   const [filterEstado, setFilterEstado] = useState("todos");
   // const [isModalOpen, setIsModalOpen] = useState(false); // 👈 Remove this, not needed
   if (token === null) {
      alert("Debe iniciar sesión para acceder a esta página asi podemos hacerle un seguimiento a sus cotizaciones");
      window.location.href = "/login";
   }
   // Estados disponibles
   const estados = ESTADOS_COTIZACION
   
   // Fetch cotizaciones from database
   const fetchCotizacions = async () => {
      setLoading(true);
      try {
         const { data: users, error: fetchError } = await supabase
            .from("usuarios")
            .select("*")
            .eq("password_hash", localStorage.getItem("authjwt")) // 👈 Use id instead of password_hash
            .single();

         if (fetchError) {
            console.error("Error fetching user:", fetchError);
            return;
         }

         if (!users) {
            console.error("No user found");
            return;
         }
         console.log('users.id: ', users.id);

         const { data, error } = await supabase
            .from("cotizacion")
            .select(
               `
               *,
               usuarios (
                  id,
                  nombre,
                  email,
                  documento,
                  celular
               ),
               cotizacion_pagos (
                  dolar,
                  pesos,
                  precio
               )
            `
            )
            .eq("usuario_id", users.id)
            .order("created_at", { ascending: false });

         if (error) {
            console.error("Error fetching cotizaciones:", error);
            alert("Error al cargar las cotizaciones");
            return;
         }

         setCotizacions(data || []);
         console.log("data: ", data);
      } catch (err) {
         console.error("Error:", err);
         alert("Error al conectar con la base de datos");
      }
      setLoading(false);
   };

   // Filter cotizaciones by estado
   const filteredCotizacions =
      filterEstado === "todos"
         ? cotizaciones
         : cotizaciones.filter((cotizacion) => cotizacion.estado === filterEstado);

   // Format date
   const formatDate = (dateString) => {
      return new Date(dateString).toLocaleString("es-AR", {
         year: "numeric",
         month: "2-digit",
         day: "2-digit",
         hour: "2-digit",
         minute: "2-digit",
      });
   };

   // 👈 Function to view existing cotizacion
   const verCotizacion = (cotizacion) => {
      setSelectedCotizacion(cotizacion);
   };

   // 👈 Function to create new cotizacion
   const nuevaCotizacion = () => {
      setSelectedCotizacion({
         id: 0, // 👈 id = 0 indicates new record
         titulo: "",
         detalle: "",
         usuario_id: 0,
         alto: 0,
         ancho: 0,
         profundidad: 0,
         precio: 0,
         porcentaje: 0,
         saldo: 0,
         estado: "Pendiente",
      });
   };

   // 👈 Function to close modal
   const cerrarModal = () => {
      setSelectedCotizacion(null);
      // Refresh data after modal closes
      fetchCotizacions();
   };

   useEffect(() => {
      fetchCotizacions();
   }, []);

   if (loading) {
      return (
         <div className="p-6 text-center">
            <h1 className="text-3xl font-bold mb-4">Cotizaciones</h1>
            <div className="flex items-center justify-center">
               <div className="animate-spin rounded-full h-8 w-8 border-2 border-blue-500 border-t-transparent"></div>
               <span className="ml-2">Cargando cotizaciones...</span>
            </div>
         </div>
      );
   }

   console.log("cotizaciones: ", cotizaciones);
   return (
      <div className="md:p-6 md:max-w-7xl mx-auto">
         <div className="flex justify-between items-center mb-6">
            <h1 className="text-3xl font-bold">Cotizaciones</h1>
            <button
               onClick={nuevaCotizacion} // 👈 Always opens modal for new cotizacion
               className="btn-green flex items-center gap-2"
            >
               <Plus className="w-5 h-5" /> Nueva
            </button>
         </div>

         {/* Filters */}
         <div className="mb-4">
            <label className="block text-sm font-medium text-gray-700 mb-2">
               Filtrar por estado:
            </label>
            <select
               value={filterEstado}
               onChange={(e) => setFilterEstado(e.target.value)}
               className="border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
               <option value="todos">Todos los estados</option>
               {Object.entries(estados).map(([key, config]) => (
                  <option key={key} value={key}>
                     {config.label}
                  </option>
               ))}
            </select>
         </div>

         {/* Cotizaciones Table */}
         {filteredCotizacions.length === 0 ? (
            <div className="text-center py-8 text-gray-500">
               {filterEstado === "todos"
                  ? "No hay cotizaciones registradas"
                  : `No hay cotizaciones con estado: ${estados[filterEstado]?.label}`}
            </div>
         ) : (
            <div className="bg-white rounded-lg shadow overflow-hidden">
               <table className="w-full">
                  <thead className="bg-gray-50">
                     <tr>
                        <th className="hidden md:table-cell px-4 py-3 text-left text-sm font-medium text-gray-500 uppercase tracking-wider">
                           ID
                        </th>
                        <th className="hidden md:table-cell px-4 py-3 text-left text-sm font-medium text-gray-500 uppercase tracking-wider">
                           Fecha Cotización
                        </th>
                        <th className="px-4 py-3 text-left text-sm font-medium text-gray-500 uppercase tracking-wider">
                           Título
                        </th>
                        <th className="px-4 py-3 text-left text-sm font-medium text-gray-500 uppercase tracking-wider">
                           Precio
                        </th>
                        <th className="px-4 py-3 text-left text-sm font-medium text-gray-500 uppercase tracking-wider">
                           Estado
                        </th>
                        {/* <th className="px-4 py-3 text-left text-sm font-medium text-gray-500 uppercase tracking-wider">
                           Acciones
                        </th> */}
                     </tr>
                  </thead>
                  <tbody className="bg-white divide-y divide-gray-200">
                     {filteredCotizacions.map((cotizacion) => {
                        // console.log("cotizacion: ", cotizacion);
                        const estadoConfig =
                           estados[cotizacion.estado?.toLowerCase()] || estados.pendiente;
                        const IconComponent = estadoConfig.icon;

                        return (
                           <tr key={cotizacion.id} className="hover:bg-gray-50"
                               onClick={() => verCotizacion(cotizacion)}
                           >
                              <td className="hidden md:table-cell px-4 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                                 #{cotizacion.id}
                              </td>
                              <td className="hidden md:table-cell px-4 py-4 whitespace-nowrap text-sm text-gray-900">
                                 {formatDate(cotizacion.created_at)}
                              </td>
                              <td className="px-4 py-4 whitespace-nowrap">
                                 <div className="text-sm font-medium text-gray-900">
                                    {cotizacion.titulo || "N/A"}
                                 </div>
                                 {cotizacion.detalle && (
                                    <div className="hidden md:table-cell text-sm text-gray-500 truncate max-w-xs">
                                       {cotizacion.detalle}
                                    </div>
                                 )}
                              </td>
                              <td className="px-4 py-4 whitespace-nowrap text-sm font-bold text-green-600">
                                 {cotizacion.precio > 0 ? (
                                    `U$S ${Number(cotizacion.precio).toLocaleString()}`
                                 ) : (
                                    <span className="text-gray-400">Pendiente</span>
                                 )}
                              </td>
                              <td className="px-4 py-4 whitespace-nowrap">
                                 <span
                                    className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${estadoConfig.color}`}
                                 >
                                    <IconComponent className="w-3 h-3 mr-1" />
                                    {estadoConfig.label}
                                 </span>
                              </td>
                              {/* <td className="px-4 py-4 whitespace-nowrap text-sm text-gray-500">
                                 <div className="flex space-x-2">
                                    <button
                                       onClick={() => verCotizacion(cotizacion)}
                                       className="text-blue-600 hover:text-blue-900 transition-colors p-1 rounded hover:bg-blue-50"
                                       title="Ver detalles"
                                    >
                                       <Eye className="w-4 h-4" />
                                    </button>
                                 </div>
                              </td> */}
                           </tr>
                        );
                     })}
                  </tbody>
               </table>
            </div>
         )}

         {/* 👈 Modal only shows when selectedCotizacion is not null */}
         {selectedCotizacion && (
            <CotizacionModal
               cotizacion={selectedCotizacion}
               onClose={cerrarModal}
            />
         )}
      </div>
   );
}