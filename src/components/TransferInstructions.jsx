import React, { forwardRef } from 'react';

const TransferInstructions = forwardRef(({ tabla, textoPago }, ref) => {
   return (
      <div
         ref={ref}
         id="divtransf"
         tabIndex="0"
         name="divtransf"
         className="mt-3 sm:mt-4 p-3 sm:p-4 bg-yellow-100 border-l-4 border-yellow-500 text-yellow-700 focus:outline-none focus:ring-2 focus:ring-yellow-500 rounded"
      >
         <h4 className="text-sm sm:text-base font-semibold mb-2">
            Instrucciones de Transferencia:
         </h4>
         <p className="text-xs sm:text-sm mb-2">
            Por favor, realiza la transferencia a la siguiente cuenta:
         </p>
         <ul className="list-disc list-inside space-y-1 text-xs sm:text-sm">
            {tabla.length >= 4 && (
               <>
                  <li className="break-words">
                     {tabla[0]?.descripcion}
                  </li>
                  <li className="break-words">
                     {tabla[1]?.descripcion}
                  </li>
                  <li className="break-words">
                     {tabla[2]?.descripcion}
                  </li>
                  <li className="break-words">
                     {tabla[3]?.descripcion}
                  </li>
               </>
            )}
         </ul>
         <p className="text-xs sm:text-sm mt-2">
            Asegúrate de incluir tu nombre y número de pedido en la referencia de la transferencia.
         </p>
         <p className="text-xs sm:text-sm mt-2">
            Una vez hecha la transferencia, haga click en {textoPago} y envíanos el comprobante a nuestro correo electrónico.{" "}
            <b>{tabla[4]?.descripcion}</b>
         </p>
      </div>
   );
});

// Add display name for debugging
TransferInstructions.displayName = 'TransferInstructions';

export default TransferInstructions;