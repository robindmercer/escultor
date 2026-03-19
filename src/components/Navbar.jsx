import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Menu, X, User } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import Cookies from "universal-cookie";
import { supabase } from "../supabase-client";
import fondo from "../imagen/fondo.jpeg"


export default function Navbar() {
   const cookies = new Cookies();
   const navigate = useNavigate();
   const [totalProductCart, setTotalProductCart] = useState(0);
   const [logeado, setLogeado] = useState(false);
   const [userName, setUserName] = useState("");
   const [userLoading, setUserLoading] = useState(false);
   const [isOpen, setIsOpen] = useState(false);
   const toggleMenu = () => setIsOpen(!isOpen);

   // Function to fetch user data
   const fetchUserData = async (clave) => {
      setUserLoading(true);
      try {
         if (clave) {
            const { data, error } = await supabase
               .from("usuarios")
               .select("nombre, email")
               .eq("password_hash", clave)
               .single();

            if (error) {
               console.error("Error fetching user data:", error);
               setUserName("Usuario");
            } else if (data) {
               setUserName(data.nombre || data.email.split("@")[0]);
               console.log("✅ User data loaded:", data.nombre);
            }
         }
      } catch (error) {
         console.error("Error fetching user:", error);
         setUserName("Usuario");
      } finally {
         setUserLoading(false);
      }
   };

   // 👈 Check authentication status
   const checkAuthStatus = () => {
      const token = localStorage.getItem("authjwt");

      if (token) {
         setLogeado(true);
         fetchUserData(token); // Use token as user ID
      } else {
         setLogeado(false);
         setUserName("");
      }
   };

   // Handle logout function
   const handleLogout = () => {
      localStorage.removeItem("authjwt");
      cookies.remove("obra", { path: "/" });
      setLogeado(false);
      setUserName("");

      // 👈 Dispatch event to update other components
      window.dispatchEvent(new Event("authUpdated"));

      console.log("✅ Usuario deslogueado");
      navigate("/");
   };

   useEffect(() => {
      // 👈 Initial auth check
      checkAuthStatus();

      // Function to update cart count
      const updateCartCount = () => {
         const cart = cookies.get("obra") || [];
         setTotalProductCart(Array.isArray(cart) ? cart.length : 0);
      };

      // 👈 Listen for auth updates
      const handleAuthUpdate = () => {
         console.log("🔄 Auth state changed, updating navbar...");
         checkAuthStatus();
      };

      // Initial load
      updateCartCount();

      // Add event listeners
      window.addEventListener("cartUpdated", updateCartCount);
      window.addEventListener("authUpdated", handleAuthUpdate); // 👈 New listener

      // Cleanup
      return () => {
         window.removeEventListener("cartUpdated", updateCartCount);
         window.removeEventListener("authUpdated", handleAuthUpdate); // 👈 Cleanup
      };
   }, []);

   // Rest of your navbar JSX remains the same...
   return (
      <nav className="bg-orange-100 text-black shadow sticky top-0 z-50"
         style={{backgroundImage: 'url(' + fondo + ')', backgroundSize: 'cover'}}>
         <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex justify-between h-16 items-center">
               {/* Brand / Logo */}
               <div className="flex-shrink-0 text-xl ">
                  Diego Curutchet
               </div>

               {/* Desktop Menu */}
               <div className="hidden md:flex space-x-6 items-center">
                  <Link to="/" className="hover:text-gray-200">
                     Inicio
                  </Link>
                  <Link to="/muestras" className="hover:text-gray-200">
                     Arte Sacro
                  </Link>
                  {/* <Link to="/obras" className="hover:text-gray-200">
                     Obras
                  </Link> */}
                  <Link to="/cotizacion" className="hover:text-gray-200">
                     Cotización
                  </Link>
                  <Link to="/contacto" className="hover:text-gray-200">
                     Contacto
                  </Link>

                  <div>
                     <a
                        href="/carrito"
                        role="button"
                        className="relative center"
                     >
                        <svg
                           className="flex-1 w-8 h-8 fill-current"
                           viewBox="0 0 24 24"
                        >
                           <path d="M17,18C15.89,18 15,18.89 15,20A2,2 0 0,0 17,22A2,2 0 0,0 19,20C19,18.89 18.1,18 17,18M1,2V4H3L6.6,11.59L5.24,14.04C5.09,14.32 5,14.65 5,15A2,2 0 0,0 7,17H19V15H7.42A0.25,0.25 0 0,1 7.17,14.75C7.17,14.7 7.18,14.66 7.2,14.63L8.1,13H15.55C16.3,13 16.96,12.58 17.3,11.97L20.88,5.5C20.95,5.34 21,5.17 21,5A1,1 0 0,0 20,4H5.21L4.27,2M7,18C5.89,18 5,18.89 5,20A2,2 0 0,0 7,22A2,2 0 0,0 9,20C9,18.89 8.1,18 7,18Z" />
                        </svg>
                        {totalProductCart ? (
                           <span className="absolute right-0 top-0 rounded-full bg-red-600 w-4 h-4 top right p-0 m-0 text-white font-mono text-sm leading-tight text-center">
                              {totalProductCart}
                           </span>
                        ) : null}
                     </a>
                  </div>

                  {/* User section */}
                  {logeado ? (
                     <div className="flex items-center space-x-4">
                        {/* Pedidos del usuarios */}
                        <div className="flex items-center space-x-2">
                           <User className="w-5 h-5" />
                           <span className="text-sm">
                              {userLoading ? (
                                 <div className="animate-pulse bg-blue-400 h-4 w-16 rounded"></div>
                              ) : (
                                 `Hola, ${userName}`
                              )}
                           </span>
                        </div>
                        <div>
                           <Link
                              to="/mispedidos"
                              className="hover:text-gray-600 bg-[#a65f1b] px-3 py-1 border border-white/30 rounded-full hover:bg-white/10 transition-colors"
                           >
                              Pedidos
                           </Link>
                        </div>

                        <button
                           onClick={handleLogout}
                           className="hover:text-gray-200 cursor-pointer text-sm px-3 py-1 border border-white/30 rounded-full hover:bg-white/10 transition-colors"
                        >
                           Cerrar Sesión
                        </button>
                     </div>
                  ) : (
                     <Link
                        to="/login"
                        className="hover:text-gray-200 px-3 py-1 border border-white/30 rounded-full hover:bg-white/10 transition-colors"
                     >
                        Login
                     </Link>
                  )}
               </div>

               {/* Mobile button */}
               <div className="md:hidden flex items-center">
                  <button
                     onClick={toggleMenu}
                     className="p-2 rounded-md hover:bg-[#a65f1b]"
                  >
                     {isOpen ? <X size={24} /> : <Menu size={24} />}
                  </button>
               </div>
            </div>
         </div>

         {/* Mobile menu */}
         <AnimatePresence>
            {isOpen && (
               <motion.div
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: "auto", opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  transition={{ duration: 0.3 }}
                  className="md:hidden overflow-hidden"
                  style={{backgroundImage: 'url(' + fondo + ')', backgroundSize: 'cover'}}
               >
                  <div className="px-4 pb-4 space-y-2">
                     {/* Mobile user greeting */}
                     {logeado && (
                        <div className="flex items-center space-x-2 px-2 py-3 border-b border-blue-600">
                           <User className="w-5 h-5" />
                           <span className="text-sm font-medium">
                              {userLoading ? (
                                 <div className="animate-pulse bg-blue-400 h-4 w-20 rounded"></div>
                              ) : (
                                 `Hola, ${userName}`
                              )}
                           </span>
                        </div>
                     )}

                     <Link
                        to="/"
                        className="block hover:bg-blue-800 rounded p-2"
                        onClick={toggleMenu}
                     >
                        Inicio
                     </Link>
                  <Link to="/muestras" className="block hover:bg-blue-800 rounded p-2" onClick={toggleMenu}>
                     Arte Sacro
                  </Link>                     
                     <Link
                        to="/obras"
                        className="block hover:bg-blue-800 rounded p-2"
                        onClick={toggleMenu}
                     >
                        Obras
                     </Link>
                     <Link
                        to="/contacto"
                        className="block hover:bg-blue-800 rounded p-2"
                        onClick={toggleMenu}
                     >
                        Contacto
                     </Link>
                     <Link
                        to="/cotizacion"
                        className="block hover:bg-blue-800 rounded p-2"
                        onClick={toggleMenu}
                     >
                        Cotización
                     </Link>
                     {/* <Link
                        to="/carritomobile"
                        className="flex items-center gap-2 hover:bg-blue-800 rounded p-2"
                        onClick={toggleMenu}
                     >
                        <svg
                           className="w-6 h-6 fill-current"
                           viewBox="0 0 24 24"
                        >
                           <path d="M17,18C15.89,18 15,18.89 15,20A2,2 0 0,0 17,22A2,2 0 0,0 19,20C19,18.89 18.1,18 17,18M1,2V4H3L6.6,11.59L5.24,14.04C5.09,14.32 5,14.65 5,15A2,2 0 0,0 7,17H19V15H7.42A0.25,0.25 0 0,1 7.17,14.75C7.17,14.7 7.18,14.66 7.2,14.63L8.1,13H15.55C16.3,13 16.96,12.58 17.3,11.97L20.88,5.5C20.95,5.34 21,5.17 21,5A1,1 0 0,0 20,4H5.21L4.27,2M7,18C5.89,18 5,18.89 5,20A2,2 0 0,0 7,22A2,2 0 0,0 9,20C9,18.89 8.1,18 7,18Z" />
                        </svg>
                        <span>Carrito</span>
                        {totalProductCart > 0 && (
                           <span className="ml-auto bg-red-600 text-white text-xs rounded-full w-5 h-5 flex items-center justify-center">
                              {totalProductCart}
                           </span>
                        )}
                     </Link> */}
                  <div>
                     <a
                        href="/carritomobile"
                        role="button"
                        className="relative center"
                     >
                        <svg
                           className="flex-1 w-8 h-8 fill-current"
                           viewBox="0 0 24 24"
                        >
                           <path d="M17,18C15.89,18 15,18.89 15,20A2,2 0 0,0 17,22A2,2 0 0,0 19,20C19,18.89 18.1,18 17,18M1,2V4H3L6.6,11.59L5.24,14.04C5.09,14.32 5,14.65 5,15A2,2 0 0,0 7,17H19V15H7.42A0.25,0.25 0 0,1 7.17,14.75C7.17,14.7 7.18,14.66 7.2,14.63L8.1,13H15.55C16.3,13 16.96,12.58 17.3,11.97L20.88,5.5C20.95,5.34 21,5.17 21,5A1,1 0 0,0 20,4H5.21L4.27,2M7,18C5.89,18 5,18.89 5,20A2,2 0 0,0 7,22A2,2 0 0,0 9,20C9,18.89 8.1,18 7,18Z" />
                        </svg>
                        {totalProductCart ? (
                           <span className="absolute right-0 top-0 rounded-full bg-red-600 w-4 h-4 top right p-0 m-0 text-white font-mono text-sm leading-tight text-center">
                              {totalProductCart}
                           </span>
                        ) : null}
                     </a>
                  </div>

                     {/* Mobile logout/login */}
                     {logeado ? (
                        <button
                           onClick={() => {
                              handleLogout();
                              toggleMenu();
                           }}
                           className="block w-full text-left hover:bg-blue-800 rounded p-2"
                        >
                           Cerrar Sesión
                        </button>
                     ) : (
                        <Link
                           to="/login"
                           className="block hover:bg-blue-800 rounded p-2"
                           onClick={toggleMenu}
                        >
                           Login
                        </Link>
                     )}
                  </div>
               </motion.div>
            )}
         </AnimatePresence>
      </nav>
   );
}
