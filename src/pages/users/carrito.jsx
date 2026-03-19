import { useState, useEffect, useRef, useMemo } from "react";
import Cookies from "universal-cookie";
import { supabase } from "../../supabase-client";
import { useNavigate } from "react-router-dom";
import TransferInstructions from "../../components/TransferInstructions"; // 👈 Import the new component
import {
   processPayment,
   validateMercadoPagoData,
} from "../../services/mercadoPagoService";
import getDolar from "../../utils/cotDolar";
import Enviarmail from "../../components/enviarmail";
import useAdministradores from "../../components/getadministradores";

export default function Carrito() {
   // eslint-disable-next-line

   const token = process.env.REACT_APP_SUPABASE_ANON_KEY;
   const navigate = useNavigate();
   const [dolarRate, setDolarRate] = useState(0);
   const [paymentMethod, setPaymentMethod] = useState("");
   const [tabla, setTabla] = useState([]);

   const { administradores, loading, error, refetch } = useAdministradores();
   const [hoveredObra, setHoveredObra] = useState(null);
   const [userRecord, setUserRecord] = useState({
      email: "",
      nombre: "",
      documento: 1,
      celular: "",
      perfil: 18,
   });
   const [dirRecord, setDirRecord] = useState({
      calle: "",
      ciudad: "",
      provincia: "",
      codigo_postal: "",
   });

   const [cartObras, setCartObras] = useState([]);
   // const [isSearching, setIsSearching] = useState(false);
   const [userFound, setUserFound] = useState(false);
   const [isProcessing, setIsProcessing] = useState(false);
   const [currentUserId, setCurrentUserId] = useState(null);
   const divTransfRef = useRef(null);
   const [textoPago, setTextoPago] = useState("");
   const cookies = new Cookies();

   const isAddressComplete = () => {
      return (
         dirRecord.calle.trim() !== "" &&
         dirRecord.ciudad.trim() !== "" &&
         dirRecord.provincia.trim() !== "" &&
         dirRecord.codigo_postal.trim() !== ""
      );
   };

   useEffect(() => {
      const fetchDolar = async () => {
         const rate = await getDolar();
         setDolarRate(rate);
      };
      fetchTabla();
      fetchDolar();
      // fetchAdmin();
      fetchUser();
   }, []);

   // Also add validation for user data
   const isUserDataComplete = () => {
      return userRecord.nombre.trim() !== "";
   };

   // Combined validation
   const isFormComplete = () => {
      return (
         isAddressComplete() &&
         isUserDataComplete() &&
         cartObras.length > 0 &&
         paymentMethod !== ""
      );
   };

   // Search Mail Information
   const fetchTabla = async () => {
      const { error, data } = await supabase
         .from("tabla")
         .select("*")
         .eq("cod", 6)
         .gt("orden", 1)
         .order("cod", { ascending: true })
         .order("orden", { ascending: true });

      if (error) {
         console.error("Error reading tabla: ", error.message);
         return;
      }

      setTabla(data);
   };
   const fetchUser = async () => {
      const { data: users, error: fetchError } = await supabase
         .from("usuarios") // Assuming you have an admin_users table
         .select("*")
         .eq("password_hash", localStorage.getItem("authjwt"))
         .single();
      if (fetchError) {
         console.error("Error fetching user:", fetchError);
         return;
      }
      if (users) {
         setUserRecord((prev) => ({
            ...prev,
            email: users.email || "",
            nombre: users.nombre || "",
            celular: users.celular || "",
         }));
         setCurrentUserId(users.id);
      } else {
         console.error("No user found with the provided token");
         console.log("authjwt: ", localStorage.getItem("authjwt"));
         alert("MERDA");
      }
   };

   // const fetchAdmin = async () => {
   //    const { error, data } = await supabase
   //       .from("admin_users")
   //       .select(
   //          `
   //       id,
   //          usuario,
   //          email,
   //          password_hash,
   //          recibemails
   //          `
   //       )
   //       .eq("recibemails", "S")
   //       .order("created_at", { ascending: true });

   //    if (error) {
   //       console.error("Error reading usuario: ", error.message);
   //       return;
   //    }

   //    setAdministradores(data);
   // };

   useEffect(() => {
      if (paymentMethod === "transferencia" && divTransfRef.current) {
         setTextoPago("Comprar");
         setTimeout(() => {
            divTransfRef.current.focus();
            divTransfRef.current.scrollIntoView({
               behavior: "smooth",
               block: "nearest",
            });
         }, 100);
      } else {
         setTextoPago("Pagar con Tarjeta de Crédito");
      }
   }, [paymentMethod]);

   const totalUSD = useMemo(() => {
      return cartObras.reduce(
         (total, obra) => total + Number(obra.precio || 0),
         0,
      );
   }, [cartObras]);

   const totalPagoPesos = useMemo(() => {
      return totalUSD * dolarRate;
   }, [totalUSD, dolarRate]);

   const totalPagoPesosFormatted = useMemo(() => {
      return totalPagoPesos.toLocaleString();
   }, [totalPagoPesos]);

   useEffect(() => {
      if (process.env.NODE_ENV === "development") {
         console.group("💰 Cart Calculations");
         console.log("Items in cart:", cartObras.length);
         console.log("cartObras: ", cartObras);
         console.log("Dollar rate:", dolarRate);
         console.log("Total USD:", totalUSD);
         console.log("Total Pesos:", totalPagoPesos);
         console.log("Formatted Pesos:", totalPagoPesosFormatted);
         console.groupEnd();
      }
   }, [
      cartObras,
      dolarRate,
      totalUSD,
      totalPagoPesos,
      totalPagoPesosFormatted,
   ]);

   // Handle form input changes
   const handleChange = (e) => {
      const { name, value } = e.target;
      setUserRecord((prev) => ({
         ...prev,
         [name]: value,
      }));

      // Reset user found status when documento changes
      if (name === "documento") {
         setUserFound(false);
         setCurrentUserId(null);
      }
   };

   const handleDirChange = (e) => {
      const { name, value } = e.target;
      setDirRecord((prev) => ({
         ...prev,
         [name]: value,
      }));
   };

   // const handleEmailBlur = async () => {
   //    if (!userRecord.email || userRecord.email.trim() === "") {
   //       return;
   //    }

   //    setIsSearching(true);
   //    setUserFound(false);

   //    try {
   //       // Search for user by email
   //       const { data: userData, error: userError } = await supabase
   //          .from("usuarios")
   //          .select("*")
   //          .eq("email", userRecord.email.trim())
   //          .single();

   //       if (userError && userError.code !== "PGRST116") {
   //          console.error("Error searching user:", userError);
   //          setIsSearching(false);
   //          return;
   //       }

   //       if (userData) {
   //          // User found - populate form with existing data
   //          setUserRecord((prev) => ({
   //             ...prev,
   //             email: userData.email || "",
   //             nombre: userData.nombre || "",
   //             celular: userData.celular || "",
   //             perfil: userData.perfil || 18,
   //          }));
   //          setCurrentUserId(userData.id);

   //          // Search for user's address
   //          const { data: dirData, error: dirError } = await supabase
   //             .from("direcciones")
   //             .select("*")
   //             .eq("usuario_id", userData.id)
   //             .single();

   //          if (dirData && !dirError) {
   //             setDirRecord({
   //                calle: dirData.calle || "",
   //                ciudad: dirData.ciudad || "",
   //                provincia: dirData.provincia || "",
   //                codigo_postal: dirData.codigo_postal || "",
   //             });
   //          }

   //          setUserFound(true);
   //          console.log("User data loaded successfully");
   //       } else {
   //          // User not found - clear form except documento
   //          setUserRecord((prev) => ({
   //             // documento: prev.documento,
   //             email: prev.email,
   //             nombre: "",
   //             celular: "",
   //             perfil: 18,
   //          }));
   //          setDirRecord({
   //             calle: "",
   //             ciudad: "",
   //             provincia: "",
   //             codigo_postal: "",
   //          });
   //          setUserFound(false);
   //          setCurrentUserId(null);
   //       }
   //    } catch (error) {
   //       console.error("Error in email search:", error);
   //    }

   //    setIsSearching(false);
   // };

   // Validate form data
   const validateForm = () => {
      const errors = [];

      // if (!userRecord.documento.trim()) errors.push("Documento es requerido");
      if (!userRecord.nombre.trim()) errors.push("Nombre es requerido");
      if (!userRecord.email.trim()) errors.push("Email es requerido");
      // if (!userRecord.celular.trim()) errors.push("Celular es requerido");

      if (!dirRecord.calle.trim()) errors.push("Calle es requerida");
      if (!dirRecord.ciudad.trim()) errors.push("Ciudad es requerida");
      if (!dirRecord.provincia.trim()) errors.push("Provincia es requerida");
      if (!dirRecord.codigo_postal.trim())
         errors.push("Código postal es requerido");

      if (cartObras.length === 0) errors.push("El carrito está vacío");
      console.log("validateForm: ", cartObras.length);

      // Email validation
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (userRecord.email && !emailRegex.test(userRecord.email)) {
         errors.push("Email no válido");
      }

      return errors;
   };
   const handleCancelacion = async () => {
      try {
         // Update estado to 2 for all obras in the cart
         for (const obra of cartObras) {
            const { error } = await supabase
               .from("obras")
               .update({
                  estado: 2,
               })
               .eq("id", obra.id);

            if (error) {
               console.error(`Error updating obra ${obra.id}:`, error.message);
            }
         }

         // Clear the cart
         cookies.remove("obra", { path: "/" });
         setCartObras([]);
         window.dispatchEvent(new Event("cartUpdated"));

         // Navigate to home or show success message
         navigate("/");
      } catch (error) {
         console.error("Error during cancellation:", error);
         alert("Error al cancelar la compra");
      }
   };
   // Handle purchase - save user and address data
   const handleComprar = async () => {
      setIsProcessing(true);

      try {
         // Validate form
         const validationErrors = validateForm();
         if (validationErrors.length > 0) {
            alert("Errores de validación:\n" + validationErrors.join("\n"));
            setIsProcessing(false);
            return;
         }

         let userId = currentUserId;

         // Step 1: Handle user data (insert or update)
         if (!currentUserId) {
            alert("no user");
            return;
         }

         // Update existing user
         const { error: updateUserError } = await supabase
            .from("usuarios")
            .update({
               nombre: userRecord.nombre,
               email: userRecord.email,
               celular: userRecord.celular,
               perfil: userRecord.perfil,
            })
            .eq("id", currentUserId);

         if (updateUserError) {
            throw new Error(`Error updating user: ${updateUserError.message}`);
         }

         console.log("User data updated successfully");

         // Step 2: Handle address data (insert or update)
         const { data: existingAddress, error: addressCheckError } =
            await supabase
               .from("direcciones")
               .select("id")
               .eq("usuario_id", userId)
               .single();

         if (existingAddress && !addressCheckError) {
            // Update existing address
            const { error: updateAddressError } = await supabase
               .from("direcciones")
               .update({
                  calle: dirRecord.calle,
                  ciudad: dirRecord.ciudad,
                  provincia: dirRecord.provincia,
                  codigo_postal: dirRecord.codigo_postal,
               })
               .eq("usuario_id", userId);

            if (updateAddressError) {
               throw new Error(
                  `Error updating address: ${updateAddressError.message}`,
               );
            }

            console.log("Address updated successfully");
         } else {
            // Insert new address
            const { error: insertAddressError } = await supabase
               .from("direcciones")
               .insert([
                  {
                     usuario_id: userId,
                     calle: dirRecord.calle,
                     ciudad: dirRecord.ciudad,
                     provincia: dirRecord.provincia,
                     codigo_postal: dirRecord.codigo_postal,
                     created_at: new Date().toISOString(),
                  },
               ]);

            if (insertAddressError) {
               throw new Error(
                  `Error creating address: ${insertAddressError.message}`,
               );
            }
            console.log("New address created successfully");
         }

         // Step 3: Create order record
         console.log("Step 3 - cartObras before processing:", cartObras);

         const totalAmount = cartObras.reduce(
            (total, obra) => total + Number(obra.precio || 0),
            0,
         );

         // 👈 Create enhanced cartObras with BOTH USD and peso prices
         const cartObrasEnhanced = cartObras.map((obra) => ({
            id: obra.id,
            titulo: obra.titulo,
            precio_usd: Number(obra.precio || 0), // 👈 Keep original USD price
            precio_pesos: Number(obra.precio || 0) * dolarRate, // 👈 Add peso price
            medidas: obra.medidas,
            imagenes: obra.imagenes, // 👈 Preserve all original data
         }));

         console.log("cartObrasEnhanced:", cartObrasEnhanced);

         const { data: newOrder, error: orderError } = await supabase
            .from("pedidos")
            .insert([
               {
                  usuario_id: userId,
                  obras: JSON.stringify(cartObrasEnhanced), // 👈 Save enhanced version with both prices
                  total: totalAmount, // 👈 Keep total in USD
                  total_pesos: totalAmount * dolarRate, // 👈 Add total in pesos
                  dolar_rate: dolarRate, // 👈 Store exchange rate used
                  estado: "pendiente",
                  fecha_pedido: new Date().toISOString(),
                  direccion_entrega: JSON.stringify(dirRecord),
               },
            ])
            .select()
            .single();

         if (orderError) {
            console.error("Error creating order:", orderError);
            throw new Error(`Error creating order: ${orderError.message}`);
         } else {
            console.log("Order created successfully:", newOrder.id);
         }

         // Step 4: Send Notification Mail
         let datomail = `
         <h1>Nueva Compra realizada</h1>
         <p>Se ha realizado un nuevo pedido por parte de ${
            userRecord.nombre
         }.</p>
         <p><strong>Detalles del pedido:</strong></p>
         <ul>
            <li>ID de usuario: ${userId}</li>
            <li>Nombre: ${userRecord.nombre}</li>
            <li>Telefono: ${userRecord.celular}</li>
            <li>Total USD: U$S ${totalAmount.toLocaleString()}</li>
            <li>Total Pesos: $ ${(
               totalAmount * dolarRate
            ).toLocaleString()}</li>
            <li>Cotización Dólar: $ ${dolarRate.toLocaleString()}</li>
            <li>Fecha: ${new Date().toLocaleString()}</li>
         </ul>
         <p>Domicilio de entrega:</p>
         <ul>
            <li>Calle: ${dirRecord.calle}</li>
            <li>Ciudad: ${dirRecord.ciudad}</li>
            <li>Provincia: ${dirRecord.provincia}</li>
            <li>Código Postal: ${dirRecord.codigo_postal}</li>
         </ul>    
         <p>Obras compradas:</p>
         <ul>
      `;

         cartObrasEnhanced.forEach((obra) => {
            datomail += `
            <li>
               <strong>Título:</strong> ${obra.titulo}<br>
               <strong>Precio USD:</strong> U$S ${obra.precio_usd.toLocaleString()}<br>
               <strong>Precio Pesos:</strong> $ ${obra.precio_pesos.toLocaleString()}<br>
               <strong>Medidas:</strong> ${obra.medidas}
            </li>
         `;
         });

         datomail += `</ul>`;

         let mailadmin = "";

         if (administradores.length > 0) {
            for (let i = 0; i < administradores.length; i++) {
               const element = administradores[i];
               mailadmin += element.email + ",";
            }
            mailadmin = mailadmin.slice(0, -1); // Remove last comma
         }
         
         if (cartObras.length === 0) {
            navigate("/");
         }
         
         console.log("paymentMethod: ", paymentMethod);
         // Step 5: Process payment only if it's not transferencia
         if (paymentMethod !== "transferencia") {
            // 👈 For MercadoPago, create a separate array with peso prices only
            const cartObrasForMercadoPago = cartObrasEnhanced.map((obra) => ({
               id: obra.id,
               titulo: obra.titulo,
               precio: obra.precio_pesos, // 👈 Use peso price for MercadoPago
               medidas: obra.medidas,
               currency_id: "ARS", // 👈 Specify currency
            }));
            
            const orderData = {
               newOrder,
               cartObras: cartObrasForMercadoPago, // 👈 Use peso version for payment
               userRecord,
               dirRecord,
               totalAmount: totalAmount * dolarRate, // 👈 Convert total to pesos for payment
            };
            
            console.log("OrderData for MercadoPago:", orderData);
            
            // Validate data before sending to MercadoPago
            const validation = validateMercadoPagoData(orderData);
            if (!validation.isValid) {
               console.error(
                  "❌ MercadoPago data validation failed:",
                  validation.errors,
               );
               alert(`Validation errors:\n${validation.errors.join("\n")}`);
               setIsProcessing(false);
               return;
            }
            
            // 👈 Use the new service instead of inline code
            const paymentResult = await processPayment(orderData, token, true);
            
            if (paymentResult.success) {
               console.log("paymentResult: ", paymentResult);
               console.log("🎉 Payment process initiated successfully");
            } else {
               console.error(
                  "❌ Payment processing failed:",
                  paymentResult.message,
               );
               alert(`Error al procesar el pago: ${paymentResult.message}`);
            }
         } else {
            console.log('mailadmin: ', mailadmin);
            const resp = await Enviarmail({
               aquien: mailadmin,
               reply_to: mailadmin,
               asunto: "Compra Realizada - " + userRecord.nombre,
               texto: datomail,
            });
            
            console.log('resp: ', resp);
            console.log(
               "Transferencia seleccionada: se omite Step 5 (MercadoPago)",
            );
         }
         
         // Step 6: Clear cart and show success
         cookies.remove("obra", { path: "/" });
         setCartObras([]); // 👈 Clear cart after successful payment initiation
         window.dispatchEvent(new Event("cartUpdated"));
         // window.location.href = "/";
         // e
      } catch (error) {
         console.error("Purchase error:", error);
         alert(`Error al procesar la compra: ${error.message}`);
      }

      setIsProcessing(false);
   };

   // Fetch obras from cookie and supabase
   useEffect(() => {
      const fetchCartObras = async () => {
         let cart = cookies.get("obra") || [];
         if (!Array.isArray(cart)) cart = [];
         if (cart.length === 0) {
            setCartObras([]);
            return;
         }
         const { data, error } = await supabase
            .from("obras")
            .select("id, titulo, medidas, precio, imagenes(imagen_url)")
            .in("id", cart.map(Number));
         if (!error) setCartObras(data);
      };
      fetchCartObras();
   }, []);

   const handleDelete = async (id) => {
      let cart = cookies.get("obra") || [];
      if (!Array.isArray(cart)) cart = [];
      cart = cart.filter((obraId) => Number(obraId) !== Number(id));
      cookies.set("obra", cart, { path: "/" });
      setCartObras((prev) => prev.filter((obra) => obra.id !== id));
      window.dispatchEvent(new Event("cartUpdated"));

      const { error } = await supabase
         .from("obras")
         .update({
            estado: 2,
         })
         .eq("id", id);

      if (cart.length === 0) {
         navigate("/");
      }
      if (error) {
         navigate("/");
      }
   };

   // console.log("User Record:", userRecord);
   // console.log("Current User ID:", currentUserId);

   return (
      <>
         <div className="p-6 text-center">
            <h1 className="text-3xl font-bold">Carrito</h1>
         </div>
         <div className="flex justify-center gap-4">
            <div className="w-1/3">
               <form className="max-w-md mx-auto p-4 bg-gray-100 rounded-lg mb-4">
                  <h2 className="text-xl font-semibold mb-4">Tus datos</h2>

                  {/* Documento field with search functionality */}
                  <div className="relative mb-2">
                     <input
                        type="text"
                        name="email"
                        placeholder="Email *"
                        value={userRecord.email}
                        // onChange={handleChange}
                        // onBlur={handleEmailBlur}
                        className={`block w-full p-2 border rounded transition-colors ${
                           userFound
                              ? "border-green-500 bg-green-50"
                              : "border-gray-300"
                        }`}
                        disabled={[true]}
                     />
                     {/* {isSearching && (
                        <div className="absolute right-2 top-2">
                           <div className="animate-spin rounded-full h-5 w-5 border-2 border-blue-500 border-t-transparent"></div>
                        </div>
                     )} */}
                     {userFound && (
                        <div className="absolute right-2 top-2 text-green-500">
                           ✓
                        </div>
                     )}
                  </div>

                  {/* User found notification */}
                  {userFound && (
                     <div className="mb-2 p-2 bg-green-100 border border-green-300 rounded text-sm text-green-700">
                        ✓ Usuario encontrado. Datos cargados automáticamente.
                     </div>
                  )}

                  <input
                     type="text"
                     name="nombre"
                     placeholder="Nombre Completo *"
                     value={userRecord.nombre}
                     onChange={handleChange}
                     className="block w-full mb-2 p-2 border rounded"
                     disabled={isProcessing}
                     required
                  />
                  {/* <input
                     type="email"
                     name="email"
                     placeholder="Email *"
                     value={userRecord.email}
                     onChange={handleChange}
                     className="block w-full mb-2 p-2 border rounded"
                     disabled={isProcessing}
                     required
                  /> */}
                  <input
                     type="text"
                     name="celular"
                     placeholder="Celular "
                     value={userRecord.celular}
                     onChange={handleChange}
                     className="block w-full mb-2 p-2 border rounded"
                     disabled={isProcessing}
                  />
               </form>

               <form className="max-w-md mx-auto p-4 bg-gray-100 rounded-lg mb-4">
                  <h2 className="text-xl font-semibold mb-4">
                     Dirección de entrega
                  </h2>
                  <input
                     type="text"
                     name="calle"
                     placeholder="Calle *"
                     value={dirRecord.calle}
                     onChange={handleDirChange}
                     className="block w-full mb-2 p-2 border rounded"
                     disabled={isProcessing}
                     required
                  />
                  <input
                     type="text"
                     name="ciudad"
                     placeholder="Ciudad *"
                     value={dirRecord.ciudad}
                     onChange={handleDirChange}
                     className="block w-full mb-2 p-2 border rounded"
                     disabled={isProcessing}
                     required
                  />
                  <input
                     type="text"
                     name="provincia"
                     placeholder="Provincia *"
                     value={dirRecord.provincia}
                     onChange={handleDirChange}
                     className="block w-full mb-2 p-2 border rounded"
                     disabled={isProcessing}
                     required
                  />
                  <input
                     type="text"
                     name="codigo_postal"
                     placeholder="Código Postal *"
                     value={dirRecord.codigo_postal}
                     onChange={handleDirChange}
                     className="block w-full mb-2 p-2 border rounded"
                     disabled={isProcessing}
                     required
                  />
                  <div className="text-xs mt-2">* Campos obligatorios</div>
               </form>
            </div>

            <div className="w-1/3">
               {/* Obras en tu carrito */}
               <div className="max-w-2xl mx-auto">
                  <h2 className="text-xl font-semibold mb-4">
                     Obras en tu carrito
                  </h2>
                  {cartObras.length === 0 ? (
                     <p className="text-gray-500 text-center py-8">
                        No hay obras en el carrito.
                     </p>
                  ) : (
                     <ul style={{ display: "flex", flexDirection: "column" }}>
                        {cartObras.map((obra) => (
                           <li
                              onMouseEnter={() => setHoveredObra(obra)}
                              onMouseLeave={() => setHoveredObra(null)}
                              key={obra.id}
                              className="items-center mb-4 p-2 border rounded"
                           >
                              <div className="flex items-center">
                                 {obra.imagenes && obra.imagenes[0] && (
                                    <div>
                                       <img
                                          src={obra.imagenes[0].imagen_url}
                                          alt={obra.titulo}
                                          className="w-16 h-16 object-cover rounded mr-4"
                                       />
                                    </div>
                                 )}
                                 <div className="w-[75%]">
                                    <div>
                                       <div className="font-bold">
                                          {obra.titulo}
                                       </div>
                                    </div>
                                    <div>
                                       <div>Medidas: {obra.medidas}</div>
                                    </div>
                                    <div>
                                       <div className="text-right">
                                          {" "}
                                          Precio: u$s{" "}
                                          {Number(obra.precio).toLocaleString()}
                                       </div>
                                    </div>
                                 </div>
                                 <div>
                                    <button
                                       className="ml-4 px-2 py-1 bg-red-500 text-white rounded hover:bg-red-600 disabled:bg-gray-400"
                                       onClick={() => handleDelete(obra.id)}
                                       disabled={isProcessing}
                                    >
                                       X
                                    </button>
                                 </div>
                              </div>
                           </li>
                        ))}
                     </ul>
                  )}
               </div>

               {/* Total Section */}
               <div className="mt-6 p-4 bg-gray-100 rounded-lg">
                  <div className="flex justify-between items-center mb-4">
                     <h3 className="text-lg font-semibold">Total:</h3>
                     <span className="text-2xl font-bold text-green-600">
                        U$S {totalUSD.toLocaleString()}
                     </span>
                  </div>
                  <div className="text-sm text-gray-600 mb-4">
                     {cartObras.length}{" "}
                     {cartObras.length === 1 ? "obra" : "obras"} en el carrito
                  </div>
                  <div className="flex justify-between items-center mb-4">
                     <h3 className="text-lg font-semibold">
                        Cotizacion Dolar:
                     </h3>
                     <span className="text-2xl font-bold text-green-600">
                        $ {dolarRate.toLocaleString()}
                     </span>
                     <span className="text-2xl font-bold text-green-600">
                        $ {totalPagoPesosFormatted}
                     </span>
                  </div>
               </div>
               <div className="mt-6 p-4 bg-gray-100 rounded-lg">
                  <div className="max-w-md mx-auto">
                     <div className="bg-white p-6 rounded-lg shadow-sm border">
                        <h3 className="text-lg md:text-xl font-semibold mb-6">
                           Método de Pago
                        </h3>
                        <div className="flex">
                           <div className="space-y-4">
                              <label className="flex items-center p-4 border rounded-lg cursor-pointer hover:bg-gray-50 transition-colors">
                                 <input
                                    type="radio"
                                    name="paymentMethod"
                                    value="creditCard"
                                    checked={paymentMethod === "creditCard"}
                                    onChange={() =>
                                       setPaymentMethod("creditCard")
                                    }
                                    className="mr-4 w-4 h-4"
                                 />
                                 <span className="text-base font-medium">
                                    Tarjeta de Crédito
                                 </span>
                              </label>
                           </div>
                           <div className="ml-4 space-y-4">
                              <label className="flex items-center p-4 border rounded-lg cursor-pointer hover:bg-gray-50 transition-colors">
                                 <input
                                    type="radio"
                                    name="paymentMethod"
                                    value="transferencia"
                                    checked={paymentMethod === "transferencia"}
                                    onChange={() =>
                                       setPaymentMethod("transferencia")
                                    }
                                    className="mr-4 w-4 h-4"
                                 />
                                 <span className="text-base font-medium">
                                    Transferencia
                                 </span>
                              </label>
                           </div>
                        </div>
                     </div>
                     {paymentMethod === "transferencia" && (
                        <TransferInstructions
                           ref={divTransfRef}
                           tabla={tabla}
                           textoPago={textoPago}
                        />
                     )}
                  </div>
               </div>

               {/* Purchase Button */}
               <div className="mt-2 space-y-2">
                  <button
                     onClick={handleComprar}
                     disabled={isProcessing || !isFormComplete()}
                     className="w-full bg-blue-500 hover:bg-blue-600 text-white font-bold py-3 px-6 rounded-lg transition-colors disabled:bg-gray-400 disabled:cursor-not-allowed"
                  >
                     {isProcessing ? (
                        <div className="flex items-center justify-center gap-2">
                           <div className="animate-spin rounded-full h-5 w-5 border-2 border-white border-t-transparent"></div>
                           Procesando...
                        </div>
                     ) : (
                        `Comprar (${cartObras.length} ${
                           cartObras.length === 1 ? "obra" : "obras"
                        })`
                     )}
                  </button>
                  <button
                     onClick={handleCancelacion}
                     className="w-full bg-red-500 hover:bg-red-600 text-white font-bold py-3 px-6 rounded-lg transition-colors disabled:bg-gray-400 disabled:cursor-not-allowed"
                  >
                     {isProcessing ? (
                        <div className="flex items-center justify-center gap-2">
                           <div className="animate-spin rounded-full h-5 w-5 border-2 border-white border-t-transparent"></div>
                           Procesando...
                        </div>
                     ) : (
                        `Cancelar Compra`
                     )}
                  </button>
               </div>
            </div>

            <div className="w-1/4">
               {/* Show all images of hovered obra */}
               {hoveredObra &&
               hoveredObra.imagenes &&
               hoveredObra.imagenes.length > 0 ? (
                  <div className="ml-8 p-4 rounded-lg shadow-lg flex flex-col items-center">
                     <h3 className="text-lg font-semibold mb-2">
                        Todas las imágenes
                     </h3>
                     <div id="mostrar" className="grid grid-cols-2 gap-2">
                        {hoveredObra.imagenes.map((img, idx) => (
                           <img
                              key={idx}
                              src={img.imagen_url}
                              alt={`Imagen ${idx + 1}`}
                              className="w-42 h-42 object-cover rounded"
                           />
                        ))}
                     </div>
                  </div>
               ) : (
                  <div className="w-1/3ml-8 p-4">&nbsp;</div>
               )}
            </div>
         </div>
      </>
   );
}
