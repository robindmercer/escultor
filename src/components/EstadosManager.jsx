import React, { useState } from 'react';
import { ESTADOS_COTIZACION, getEstadoConfig, getEstadosOrdenados } from '../utils/estados';
import { Edit2, Eye, Settings } from 'lucide-react';

const EstadosManager = () => {
   const [selectedEstado, setSelectedEstado] = useState(null);
   const [showDetails, setShowDetails] = useState(false);

   const estadosOrdenados = getEstadosOrdenados();

   const handleViewEstado = (estadoKey) => {
      setSelectedEstado({ key: estadoKey, ...ESTADOS_COTIZACION[estadoKey] });
      setShowDetails(true);
   };

   return (
      <div className="p-6 max-w-6xl mx-auto">
         <div className="flex justify-between items-center mb-6">
            <h1 className="text-3xl font-bold">Gestión de Estados</h1>
            <button className="btn-blue flex items-center gap-2">
               <Settings className="w-5 h-5" />
               Configurar
            </button>
         </div>

         {/* Estados Grid */}
         <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 mb-6">
            {Object.entries(estadosOrdenados).map(([key, estado]) => {
               const IconComponent = estado.icon;
               return (
                  <div
                     key={key}
                     className="bg-white border rounded-lg p-4 shadow-sm hover:shadow-md transition-shadow"
                  >
                     <div className="flex items-center justify-between mb-3">
                        <div className="flex items-center gap-3">
                           <div className={`p-2 rounded-full ${estado.color}`}>
                              <IconComponent className="w-5 h-5" />
                           </div>
                           <div>
                              <h3 className="font-semibold text-gray-900">{estado.label}</h3>
                              <p className="text-sm text-gray-500">Orden: {estado.order}</p>
                           </div>
                        </div>
                        <button
                           onClick={() => handleViewEstado(key)}
                           className="text-blue-600 hover:text-blue-800 p-1"
                        >
                           <Eye className="w-4 h-4" />
                        </button>
                     </div>
                     <p className="text-sm text-gray-600 mb-3">{estado.description}</p>
                     <div className="flex justify-between items-center">
                        <span className={`px-2 py-1 rounded-full text-xs font-medium ${estado.color}`}>
                           {key}
                        </span>
                        <button className="text-gray-400 hover:text-gray-600">
                           <Edit2 className="w-4 h-4" />
                        </button>
                     </div>
                  </div>
               );
            })}
         </div>

         {/* Estados Table */}
         <div className="bg-white rounded-lg shadow overflow-hidden">
            <div className="px-6 py-4 border-b border-gray-200">
               <h3 className="text-lg font-medium text-gray-900">Lista de Estados</h3>
            </div>
            <table className="w-full">
               <thead className="bg-gray-50">
                  <tr>
                     <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Estado
                     </th>
                     <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Orden
                     </th>
                     <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Descripción
                     </th>
                     <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Color
                     </th>
                     <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Acciones
                     </th>
                  </tr>
               </thead>
               <tbody className="bg-white divide-y divide-gray-200">
                  {Object.entries(estadosOrdenados).map(([key, estado]) => {
                     const IconComponent = estado.icon;
                     return (
                        <tr key={key} className="hover:bg-gray-50">
                           <td className="px-6 py-4 whitespace-nowrap">
                              <div className="flex items-center">
                                 <div className={`p-2 rounded-full ${estado.color} mr-3`}>
                                    <IconComponent className="w-4 h-4" />
                                 </div>
                                 <div>
                                    <div className="text-sm font-medium text-gray-900">
                                       {estado.label}
                                    </div>
                                    <div className="text-sm text-gray-500">{key}</div>
                                 </div>
                              </div>
                           </td>
                           <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                              {estado.order}
                           </td>
                           <td className="px-6 py-4 text-sm text-gray-500 max-w-xs truncate">
                              {estado.description}
                           </td>
                           <td className="px-6 py-4 whitespace-nowrap">
                              <span className={`px-2 py-1 rounded-full text-xs font-medium ${estado.color}`}>
                                 {estado.color.split(' ')[0]}
                              </span>
                           </td>
                           <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                              <div className="flex space-x-2">
                                 <button
                                    onClick={() => handleViewEstado(key)}
                                    className="text-blue-600 hover:text-blue-900"
                                 >
                                    <Eye className="w-4 h-4" />
                                 </button>
                                 <button className="text-green-600 hover:text-green-900">
                                    <Edit2 className="w-4 h-4" />
                                 </button>
                              </div>
                           </td>
                        </tr>
                     );
                  })}
               </tbody>
            </table>
         </div>

         {/* Modal for Estado Details */}
         {showDetails && selectedEstado && (
            <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
               <div className="bg-white rounded-lg shadow-lg max-w-md w-full p-6">
                  <div className="flex items-center justify-between mb-4">
                     <h3 className="text-lg font-bold">Detalles del Estado</h3>
                     <button
                        onClick={() => setShowDetails(false)}
                        className="text-gray-400 hover:text-gray-600"
                     >
                        ×
                     </button>
                  </div>
                  
                  <div className="space-y-4">
                     <div className="flex items-center gap-3">
                        <div className={`p-3 rounded-full ${selectedEstado.color}`}>
                           <selectedEstado.icon className="w-6 h-6" />
                        </div>
                        <div>
                           <h4 className="font-semibold">{selectedEstado.label}</h4>
                           <p className="text-sm text-gray-500">{selectedEstado.key}</p>
                        </div>
                     </div>
                     
                     <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                           Descripción
                        </label>
                        <p className="text-sm text-gray-600">{selectedEstado.description}</p>
                     </div>
                     
                     <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                           Orden de prioridad
                        </label>
                        <p className="text-sm text-gray-600">{selectedEstado.order}</p>
                     </div>
                     
                     <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                           Colores CSS
                        </label>
                        <span className={`px-3 py-1 rounded-full text-sm font-medium ${selectedEstado.color}`}>
                           {selectedEstado.color}
                        </span>
                     </div>
                  </div>
                  
                  <div className="flex justify-end gap-3 mt-6">
                     <button
                        onClick={() => setShowDetails(false)}
                        className="btn-gray-light"
                     >
                        Cerrar
                     </button>
                     <button className="btn-blue">
                        Editar Estado
                     </button>
                  </div>
               </div>
            </div>
         )}
      </div>
   );
};

export default EstadosManager;