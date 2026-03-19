import { useEffect, useState, useRef } from "react";
import { supabase } from "../supabase-client";
import { ChevronLeft, ChevronRight, Play, Pause } from "lucide-react";
import portada from "../imagen/portada2.png";

export default function Inicio() {
   const [obras, setObras] = useState([]);
   // eslint-disable-next-line
   const [change, setChange] = useState(false);
   const [loading, setLoading] = useState(true);
   const [currentImageIndex, setCurrentImageIndex] = useState(0);
   const [isAutoRotating, setIsAutoRotating] = useState(true);
   const [isTransitioning, setIsTransitioning] = useState(false);

   // Use refs to avoid stale closure issues
   const currentImageIndexRef = useRef(0);
   const isTransitioningRef = useRef(false);

   // Update refs when state changes
   useEffect(() => {
      currentImageIndexRef.current = currentImageIndex;
   }, [currentImageIndex]);

   useEffect(() => {
      isTransitioningRef.current = isTransitioning;
   }, [isTransitioning]);

   const fetchObras = async () => {
      setLoading(true);
      const { error, data } = await supabase
         .from("obras")
         .select(
            `
        id,titulo,descripcion,medidas,precio,
        imagenes(texto,orden,imagen_url)
        `
         )
         .eq("id", 1)
         // Remove the imagen orden filter to get all images
         .order("created_at", { ascending: true });

      if (error) {
         setLoading(false);
         return;
      }

      // Sort images by orden
      if (data && data.length > 0 && data[0].imagenes) {
         data[0].imagenes.sort((a, b) => a.orden - b.orden);
      }

      setObras(data);
      setLoading(false);
   };

   // Gentle transition helper
   const changeImageWithTransition = (newIndex) => {
      if (isTransitioningRef.current) return; // Prevent multiple transitions

      setIsTransitioning(true);

      // Add a gentle fade effect
      setTimeout(() => {
         setCurrentImageIndex(newIndex);
         setTimeout(() => {
            setIsTransitioning(false);
         }, 100);
      }, 200);
   };

   // Auto-rotate images - Fixed version
   useEffect(() => {
      let interval = null;

      if (isAutoRotating && obras[0]?.imagenes?.length > 1) {
         interval = setInterval(() => {
            // Use callback to get current state
            setCurrentImageIndex((prevIndex) => {
               if (isTransitioningRef.current) return prevIndex;

               const nextIndex =
                  prevIndex === obras[0].imagenes.length - 1
                     ? 0
                     : prevIndex + 1;

               // Trigger transition
               setIsTransitioning(true);
               setTimeout(() => {
                  setIsTransitioning(false);
               }, 600);

               return nextIndex;
            });
         }, 6000); // 6 seconds for more relaxed viewing
      }

      return () => {
         if (interval) {
            clearInterval(interval);
         }
      };
   }, [isAutoRotating, obras]); // Remove currentImageIndex from dependencies

   useEffect(() => {
      fetchObras();
   }, [change]);

   const nextImage = () => {
      if (obras[0]?.imagenes?.length > 1) {
         const nextIndex =
            currentImageIndex === obras[0].imagenes.length - 1
               ? 0
               : currentImageIndex + 1;
         changeImageWithTransition(nextIndex);
      }
   };

   const prevImage = () => {
      if (obras[0]?.imagenes?.length > 1) {
         const prevIndex =
            currentImageIndex === 0
               ? obras[0].imagenes.length - 1
               : currentImageIndex - 1;
         changeImageWithTransition(prevIndex);
      }
   };

   const goToImage = (index) => {
      changeImageWithTransition(index);
   };

   const toggleAutoRotate = () => {
      setIsAutoRotating(!isAutoRotating);
   };

   return (
      <>
         {loading ? (
            <div className="flex justify-center items-center w-full h-64">
               <div className="text-center">
                  <div className="animate-spin rounded-full h-16 w-16 border-b-2 border-blue-500 mx-auto mb-4"></div>
                  <p className="text-lg font-semibold text-gray-600">
                     Cargando pagina Inicial...
                  </p>
               </div>
            </div>
         ) : obras && obras.length > 0 ? (
            <div className="p-6 text-center md:flex ">
               <div className="relative items-center group md:w-[40%]">
                  {/* Main Image */}
                  <div className="relative overflow-hidden rounded-lg shadow-lg">
                     <img
                        src={obras[0].imagenes[currentImageIndex]?.imagen_url}
                        alt={
                           obras[0].imagenes[currentImageIndex]?.texto ||
                           `Imagen ${currentImageIndex + 1}`
                        }
                        style={{
                           height: "680px",
                           width: "1480px",
                           objectFit: "cover",
                        }}
                        className={`transition-all duration-1000 ease-in-out transform ${
                           isTransitioning
                              ? "opacity-80 scale-105"
                              : "opacity-100 scale-100"
                        }`}
                     />

                     {/* Gentle overlay during transition */}
                     {isTransitioning && (
                        <div className="absolute inset-0 bg-white bg-opacity-10 transition-opacity duration-300"></div>
                     )}

                     {/* Navigation Arrows */}
                     {obras[0].imagenes?.length > 1 && (
                        <>
                           <button
                              onClick={prevImage}
                              disabled={isTransitioning}
                              className="absolute left-4 top-1/2 transform -translate-y-1/2 bg-black bg-opacity-30 hover:bg-opacity-60 text-white rounded-full p-3 opacity-0 group-hover:opacity-100 transition-all duration-500 ease-in-out hover:scale-110 disabled:opacity-50"
                              aria-label="Imagen anterior"
                           >
                              <ChevronLeft className="w-6 h-6" />
                           </button>

                           <button
                              onClick={nextImage}
                              disabled={isTransitioning}
                              className="absolute right-4 top-1/2 transform -translate-y-1/2 bg-black bg-opacity-30 hover:bg-opacity-60 text-white rounded-full p-3 opacity-0 group-hover:opacity-100 transition-all duration-500 ease-in-out hover:scale-110 disabled:opacity-50"
                              aria-label="Imagen siguiente"
                           >
                              <ChevronRight className="w-6 h-6" />
                           </button>

                           {/* Auto-rotate Toggle */}
                           <button
                              onClick={toggleAutoRotate}
                              className="absolute top-4 right-4 bg-black bg-opacity-30 hover:bg-opacity-60 text-white rounded-full p-2 opacity-0 group-hover:opacity-100 transition-all duration-500 ease-in-out hover:scale-110"
                              aria-label={
                                 isAutoRotating
                                    ? "Pausar rotación"
                                    : "Iniciar rotación"
                              }
                           >
                              {isAutoRotating ? (
                                 <Pause className="w-5 h-5" />
                              ) : (
                                 <Play className="w-5 h-5" />
                              )}
                           </button>
                        </>
                     )}

                     {/* Image Counter */}
                     {obras[0].imagenes?.length > 1 && (
                        <div className="absolute top-4 left-4 bg-black bg-opacity-40 text-white px-3 py-1 rounded-full text-sm transition-all duration-300 ease-in-out">
                           {currentImageIndex + 1} / {obras[0].imagenes.length}
                        </div>
                     )}
                  </div>

                  {/* Image Dots/Indicators */}
                  {obras[0].imagenes?.length > 1 && (
                     <div className="flex justify-center mt-6 space-x-3">
                        {obras[0].imagenes.map((_, index) => (
                           <button
                              key={index}
                              onClick={() => goToImage(index)}
                              disabled={isTransitioning}
                              className={`w-3 h-3 rounded-full transition-all duration-500 ease-in-out transform hover:scale-125 disabled:opacity-50 ${
                                 index === currentImageIndex
                                    ? "bg-blue-600 shadow-lg scale-125"
                                    : "bg-gray-300 hover:bg-gray-400"
                              }`}
                              aria-label={`Ir a imagen ${index + 1}`}
                           />
                        ))}
                     </div>
                  )}
               </div>

               <div className="flex flex-col items-center md:items-start md:ml-8 mt-6 md:mt-0"
               >
                  <h2 className="text-3xl md:font-extrabold text-[#a65f1b] flex items-center gap-2 transition-all duration-500 ease-in-out">
                     Diego Curutchet
                  </h2>
                  <h3 className="text-2xl md:font-extrabold text-[#a65f1b] flex items-center gap-2 mt-4 transition-all duration-500 ease-in-out">
                     Escultor de arte en madera
                  </h3>
                  <div className="md:w-[80%] lg:w-[80%]">
                     <div id="verVideo" className="mt-8 w-full">
                        <div className="bg-gradient-to-br from-blue-50 via-white to-blue-50 rounded-xl p-6 shadow-lg border border-blue-100">

                           <p className="text-gray-700 mb-4 leading-relaxed">
                              Descubre el artista que transforma la madera en
                              arte.
                           </p>
                           <div>
                              <img
                                 src={portada}
                                 alt="Portada del video de reseña"
                                 className="w-full h-auto rounded-lg shadow-md mb-4"
                              />
                           </div>


                           <div className="mt-4 text-center">
                              <a
                                 href="https://drive.google.com/file/d/1VT7okdntTURunDvxefBb4kLGGFH2Glqy/view" // 👈 Replace YOUR_FILE_ID
                                 target="_blank"
                                 
                                 rel="noopener noreferrer"
                                 className="inline-flex items-center gap-2 text-blue-600 hover:text-blue-800 font-medium transition-colors duration-300"
                              >
                                 <Play className="w-4 h-4" />
                                 Ver Video
                              </a>
                           </div>

                        </div>
                     </div>
                     <div>

                     </div>
                  </div>
               </div>
            </div>
         ) : (
            <div className="flex justify-center items-center w-full h-64">
               <div className="text-center">
                  <p className="text-lg font-semibold text-gray-600">
                     No se encontraron obras
                  </p>
               </div>
            </div>
         )}
      </>
   );
}
