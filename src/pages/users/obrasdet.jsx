import React, { useEffect, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { ChevronRight, ChevronLeft, ArrowLeft, Plus, X, ZoomIn } from "lucide-react";
import { supabase } from "../../supabase-client";
import Cookies from "universal-cookie";

function Obrasdet() {
   const cookies = new Cookies();
   const location = useLocation();
   // const [imagenIndx, SetimagenIndx] = useState(0);
   const { state } = location;
   const [obra, setObra] = useState([]);
   // const [change, setChange] = useState(false); // 👈 Remove this state
   // const [showArrowLeft, setShowArrowLeft] = useState(false);
   // const [showArrowRight, setShowArrowRight] = useState(false);
   
   // Modal states for image enlargement
   const [isModalOpen, setIsModalOpen] = useState(false);
   const [selectedImage, setSelectedImage] = useState(null);
   const [currentImageIndex, setCurrentImageIndex] = useState(0);
   
   const [input, setInput] = useState({
      cod_obra: state ? state.cod_obra : [],
   });

   const fetchObras = async () => {
      const { error, data } = await supabase
         .from("obras")
         .select(
            `
        id,titulo,descripcion,medidas,precio,
        imagenes(texto,orden,imagen_url)
        `
         )
         .eq("id", input.cod_obra)
         .order("created_at", { ascending: true });

      if (error) {
         console.error("Error reading obra: ", error.message);
         return;
      }

      setObra(data);
      console.log('data: ', data);
      console.log('data.imagenes.length: ', data?.[0]?.imagenes?.length);
      
      // 👈 Set arrow visibility without triggering re-render
      if (data[0]?.imagenes?.length > 1) {
         console.log('Setting arrows for multiple images');
         // setShowArrowRight(true);
         // setChange(!change); // 👈 Remove this line
      }
   };

   // 👈 Clean useEffect - runs only once on mount
   useEffect(() => {
      fetchObras();
   }, [input.cod_obra]); // 👈 Only depend on cod_obra changes

   // Handle image click to open modal
   const handleImageClick = (image, index) => {
      setSelectedImage(image);
      setCurrentImageIndex(index);
      setIsModalOpen(true);
      document.body.style.overflow = 'hidden';
   };

   // Close modal
   const closeModal = () => {
      setIsModalOpen(false);
      setSelectedImage(null);
      document.body.style.overflow = 'unset';
   };

   // Navigate through images in modal
   const navigateImage = (direction) => {
      const totalImages = obra[0].imagenes.length;
      let newIndex;
      
      if (direction === 'next') {
         newIndex = currentImageIndex === totalImages - 1 ? 0 : currentImageIndex + 1;
      } else {
         newIndex = currentImageIndex === 0 ? totalImages - 1 : currentImageIndex - 1;
      }
      
      setCurrentImageIndex(newIndex);
      setSelectedImage(obra[0].imagenes[newIndex]);
   };

   // Handle keyboard navigation
   useEffect(() => {
      const handleKeyDown = (e) => {
         if (!isModalOpen) return;
         
         if (e.key === 'Escape') {
            closeModal();
         } else if (e.key === 'ArrowLeft') {
            navigateImage('prev');
         } else if (e.key === 'ArrowRight') {
            navigateImage('next');
         }
      };

      document.addEventListener('keydown', handleKeyDown);
      return () => document.removeEventListener('keydown', handleKeyDown);
   }, [isModalOpen, currentImageIndex]);

   const grabarCarrito = async (id) => {
      const { error } = await supabase
         .from("obras")
         .update({
            estado: 23,
         })
         .eq("id", id);

      console.log("grabarCarrito: ", id);
      let cart = cookies.get("obra") || [];
      if (!Array.isArray(cart)) cart = [];
      if (!cart.includes(id)) cart.push(id);
      cookies.set("obra", cart, { path: "/" });
      window.dispatchEvent(new Event("cartUpdated"));
   };

   // 👈 Clean up component unmount
   useEffect(() => {
      return () => {
         document.body.style.overflow = 'unset'; // Restore scroll on unmount
      };
   }, []);

   if (obra && obra.length > 0) {
      return (
         <>
            <div className="justify-self-center p-4 text-center">
               <h1 className="text-2xl md:text-3xl font-bold">
                  Detalle de la Obra
               </h1>
            </div>

            {/* Container */}
            <div className="flex flex-col lg:flex-row justify-center gap-4 p-4 max-w-7xl mx-auto">
               {/* Lado Izquierdo - Image Section */}
               <div className="flex justify-center items-center p-4 rounded-lg w-full lg:w-auto">
                  <div className="grid grid-flow-col grid-rows-2 gap-4">
                     {obra[0].imagenes.map((img, index) => (
                        <div 
                           key={index}
                           className="relative group cursor-pointer"
                           onClick={() => handleImageClick(img, index)}
                        >
                           <img
                              src={img.imagen_url}
                              alt={obra[0].titulo}
                              className="object-contain rounded-lg w-full max-w-xs sm:max-w-sm md:max-w-md lg:max-w-lg xl:max-w-xl h-auto transition-transform duration-300 group-hover:scale-105"
                           />
                           {/* Zoom overlay on hover */}
                           <div className="absolute inset-0 bg-black bg-opacity-0 group-hover:bg-opacity-30 rounded-lg transition-all duration-300 flex items-center justify-center">
                              <ZoomIn className="w-8 h-8 text-white opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
                           </div>
                        </div>
                     ))}
                  </div>
               </div>

               {/* Lado Derecho - Details Section */}
               <div className="w-full lg:w-auto lg:max-w-md space-y-4 lg:space-y-6">
                  <div className="py-2 lg:py-6">
                     <h3 className="text-xl sm:text-2xl lg:text-3xl font-bold text-center lg:text-left">
                        {obra[0].titulo}
                     </h3>
                  </div>
                  <div className="flex flex-col sm:flex-row lg:flex-col xl:flex-row py-2 lg:py-3 gap-2">
                     <h3 className="text-lg sm:text-xl lg:text-2xl">Detalle:</h3>
                     <h3 className="text-lg sm:text-xl lg:text-2xl font-bold">
                        {obra[0].descripcion}
                     </h3>
                  </div>
                  <div className="flex flex-col sm:flex-row lg:flex-col xl:flex-row py-2 lg:py-3 gap-2">
                     <h3 className="text-lg sm:text-xl lg:text-2xl">Medida:</h3>
                     <h3 className="text-lg sm:text-xl lg:text-2xl font-bold">
                        {obra[0].medidas}
                     </h3>
                  </div>
                  <div className="flex flex-col sm:flex-row lg:flex-col xl:flex-row py-2 lg:py-3 gap-2">
                     <h3 className="text-lg sm:text-xl lg:text-2xl">Precio:</h3>
                     <h3 className="text-lg sm:text-xl lg:text-2xl font-bold text-green-600">
                        $ {obra[0].precio?.toLocaleString()}
                     </h3>
                  </div>
                  <div className="py-2 lg:py-3">
                     <button
                        className="btn-purple w-full sm:w-auto px-6 py-3 text-lg hover:bg-purple-700 transition-colors"
                        onClick={() => grabarCarrito(obra[0].id)}
                     >
                        <Plus className="lucid-icons mr-2" />
                        Agregar al Carrito
                     </button>
                  </div>

            <div className="justify-self-center p-4 text-center">
               <Link to="/obras" className="btn-gray-light hover:bg-gray-300 transition-colors">
                  <ArrowLeft className="lucid-icons mr-2" /> Volver
               </Link>
            </div>
               </div>
            </div>

            {/* Image Modal */}
            {isModalOpen && (
               <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-90">
                  {/* Close button */}
                  <button
                     onClick={closeModal}
                     className="absolute top-4 right-4 z-60 p-2 text-white hover:text-gray-300 transition-colors"
                  >
                     <X className="w-8 h-8" />
                  </button>

                  {/* Navigation arrows */}
                  {obra[0].imagenes.length > 1 && (
                     <>
                        <button
                           onClick={() => navigateImage('prev')}
                           className="absolute left-4 z-60 p-2 text-white hover:text-gray-300 transition-colors"
                        >
                           <ChevronLeft className="w-12 h-12" />
                        </button>
                        <button
                           onClick={() => navigateImage('next')}
                           className="absolute right-4 z-60 p-2 text-white hover:text-gray-300 transition-colors"
                        >
                           <ChevronRight className="w-12 h-12" />
                        </button>
                     </>
                  )}

                  {/* Modal content */}
                  <div className="relative max-w-[90vw] max-h-[90vh] flex flex-col items-center">
                     <img
                        src={selectedImage?.imagen_url}
                        alt={obra[0].titulo}
                        className=" lg:w-[400px] object-contain rounded-lg"
                     />
                     
                     {/* Image info */}
                     <div className="mt-4 text-center">
                        <h3 className="text-white text-xl font-semibold mb-2">
                           {obra[0].titulo}
                        </h3>
                        {selectedImage?.texto && (
                           <p className="text-gray-300 text-sm">
                              {selectedImage.texto}
                           </p>
                        )}
                        {obra[0].imagenes.length > 1 && (
                           <p className="text-gray-400 text-sm mt-2">
                              Imagen {currentImageIndex + 1} de {obra[0].imagenes.length}
                           </p>
                        )}
                     </div>
                  </div>

                  {/* Click outside to close */}
                  <div 
                     className="absolute inset-0 -z-10"
                     onClick={closeModal}
                  />
               </div>
            )}
         </>
      );
   } else {
      return (
         <div className="flex justify-center items-center min-h-screen">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500"></div>
            <span className="ml-4 text-lg">Cargando...</span>
         </div>
      );
   }
}

export default Obrasdet;