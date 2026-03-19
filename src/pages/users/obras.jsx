import { useEffect, useState } from "react";
import { supabase } from "../../supabase-client";
import { Link } from "react-router-dom";
import { BookImage, ShoppingCart } from "lucide-react";
import Cookies from "universal-cookie";

export default function Ventas() {
   const cookies = new Cookies();
   // const [imagenes, setImagenes] = useState([]);
   const [obras, setObras] = useState([]);
   const [filtrado, setFiltrado] = useState([]);
   const [tasks, setTasks] = useState([]);
   // eslint-disable-next-line
   const [change, setChange] = useState(false);
   const [selected, setSelected] = useState("");
   const [loading, setLoading] = useState(true);

   const fetchTabla = async () => {
      const { error, data } = await supabase
         .from("tabla")
         .select("*")
         .eq("cod", 2)
         .gt("orden", 1)
         .order("created_at", { ascending: true });

      if (error) {
         console.error("Error reading task: ", error.message);
         return;
      }

      setTasks(data);
   };

   const fetchObras = async () => {
      setLoading(true);
      const { error, data } = await supabase
         .from("obras")
         .select(
            `
        id,titulo,descripcion,medidas,precio,filtros,
        imagenes(texto,orden,imagen_url)
        `
         )
         .eq("estado", 2)
         .eq("imagenes.orden", 1)
         .neq("filtros","[\"6\"]") // Exclude obras with filtro "6"
         .gt("id", 1)
         .order("created_at", { ascending: true });

      if (error) {
         console.error("Error reading obra: ", error.message);
         setLoading(false);
         return;
      }

      setObras(data);
      setFiltrado(data);
      setLoading(false);
   };

   const grabarCarrito = async (id) => {
      // Cambio estado de la obra a pedido
      const { error } = await supabase
         .from("obras")
         .update({
            estado: 23,
         })
         .eq("id", id);
      if (error) {
         console.error("Error updating obra: ", error.message);
         return;
      }
      console.log("grabarCarrito: ", id);
      // Get current cart from cookies
      let cart = cookies.get("obra") || [];
      // If not array, make it array
      if (!Array.isArray(cart)) cart = [];
      // Add the new id if not already in cart
      if (!cart.includes(id)) cart.push(id);
      // Save back to cookies
      cookies.set("obra", cart, { path: "/" });
      // Dispatch custom event to notify Navbar
      window.dispatchEvent(new Event("cartUpdated"));
      setChange(!change);
   };

   useEffect(() => {
      fetchTabla();
      fetchObras();
   }, [change]);

   const filterObras = (obrasList, selectedValue) => {
      const filtrosArr = [];
      if (selectedValue) {
         for (let i = 0; i < obrasList.length; i++) {
            console.log("obrasList[i].filtros: ", obrasList[i].filtros);
            if (obrasList[i].filtros.includes('"' + selectedValue + '"')) {
               filtrosArr.push(obrasList[i]);
            }
         }
         return filtrosArr;
      } else {
         return obrasList;
      }
   };

   const handleChange = (e) => {
      const value = e.target.value;
      setSelected(value);
      setFiltrado(filterObras(obras, value));
   };

   useEffect(() => {
      setFiltrado(filterObras(obras, selected));
   }, [obras, selected]);

   console.log("filtrado: ", filtrado);

   return (
      <>
         <div className="p-6 text-center">
            <div className="flex justify-center">
               <h1 className="text-3xl font-bold">Obras</h1>

               <label className="block mb-2 text-sm font-medium text-gray-700 p-2 w-48">
                  Filtros
               </label>
               <select
                  value={selected}
                  onChange={handleChange}
                  className="block w-72 px-3 py-2 border border-gray-300 bg-white rounded-md shadow-sm 
               focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 
               sm:text-sm"
               >
                  <option value="">Ver todos</option>
                  {tasks.map((item) => (
                     <option key={item.id} value={item.id}>
                        {item.descripcion}
                     </option>
                  ))}
               </select>
            </div>
         </div>
         <div className="md:flex p-4 flex-wrap">
            {loading ? (
               <div className="flex justify-center items-center w-full h-64">
                  <div className="text-center">
                     <div className="animate-spin rounded-full h-16 w-16 border-b-2 border-blue-500 mx-auto mb-4"></div>
                     <p className="text-lg font-semibold text-gray-600">
                        Cargando obras...
                     </p>
                  </div>
               </div>
            ) : filtrado.length === 0 ? (
               <div className="flex justify-center items-center w-full h-64">
                  <div className="text-center">
                     <div className="text-6xl mb-4">🎨</div>
                     <h3 className="text-xl font-semibold text-gray-700 mb-2">
                        No se encontraron obras
                     </h3>
                     <p className="text-gray-500 mb-4">
                        {selected 
                           ? "No hay obras disponibles para el filtro seleccionado."
                           : "No hay obras disponibles en este momento."
                        }
                     </p>
                     {selected && (
                        <button
                           onClick={() => {
                              setSelected("");
                              setFiltrado(obras);
                           }}
                           className="px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors"
                        >
                           Ver todas las obras
                        </button>
                     )}
                  </div>
               </div>
            ) : (
               filtrado.map((rec) => (
                  <div
                     key={rec.id}
                     className="p-4 rounded-2xl border-2 m-2 flex flex-col w-72"
                  >
                     <h3 className="font-semibold text-lg">{rec.titulo}</h3>
                     <img
                        src={rec.imagenes[0]?.imagen_url}
                        alt={rec.titulo}
                        className="lg:object-contain my-2 rounded-lg lg:h-[500px] w-full"
                     />
                     <p className="mb-2">Precio : ${rec.precio}</p>

                     {/* push this div to bottom */}
                     <div className="flex justify-between mt-auto">
                        {/* <button className="btn-purple">Ver Datos</button> */}
                        <Link
                           to="/obrasdet"
                           className="btn-purple"
                           state={{
                              cod_obra: rec.id,
                           }}
                        >
                           <BookImage className="lucid-icons-blue" /> Datos
                        </Link>
                        <button
                           className="btn-green-gradient w-full sm:w-auto px-6 py-3 text-lg"
                           onClick={() => grabarCarrito(rec.id)}
                        >
                           <ShoppingCart className="lucid-icons" />
                           Carrito
                        </button>
                     </div>
                  </div>
               ))
            )}
         </div>
      </>
   );
}