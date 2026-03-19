import { useEffect, useMemo, useState } from "react";
import { supabase } from "../../supabase-client";
import madera from "../../imagen/madera2.jpg"

export default function Muestras() {
   const [muestra, setMuestra] = useState([]);
   const [tasks, setTasks] = useState([]);
   const [selected, setSelected] = useState("");
   const [isLoading, setIsLoading] = useState(true);
   const [obraActiva, setObraActiva] = useState(null);
   const [imagenAmpliada, setImagenAmpliada] = useState(null);
   const [modalImageIndex, setModalImageIndex] = useState(0);
   const [imageMeta, setImageMeta] = useState({});

   const fetchTabla = async () => {
      const { error, data } = await supabase
         .from("tabla")
         .select("*")
         .eq("cod", 7)
         .gt("orden", 1)
         .order("created_at", { ascending: true });

      if (error) {
         console.error("Error reading task: ", error.message);
         return;
      }

      setTasks(data);
   };

   const fetchMuestra = async () => {
      setIsLoading(true);
      const { error, data } = await supabase
         .from("muestra")
         .select(
            `
         id,titulo,descripcion,filtros,estado,
        muestraimagenes(texto,orden,imagen_url)
        `,
         )
         .eq("estado", 2)
         .eq("muestraimagenes.portada", 1)
         .neq("filtros", '["6"]') // Exclude obras with filtro "6"
         .order("titulo", { ascending: true });

      if (error) {
         console.error("Error reading muestra: ", error.message);
         setIsLoading(false);
         return;
      }

      setMuestra(data || []);
      setIsLoading(false);
   };

   useEffect(() => {
      fetchTabla();
      fetchMuestra();
   }, []);

   useEffect(() => {
      const handleEsc = (event) => {
         if (event.key === "Escape") {
            if (imagenAmpliada) {
               setImagenAmpliada(null);
               return;
            }
            setObraActiva(null);
         }
      };

      window.addEventListener("keydown", handleEsc);
      return () => window.removeEventListener("keydown", handleEsc);
   }, [imagenAmpliada]);

   const filterMuestras = (muestraList, selectedValue) => {
      const filtrosArr = [];
      if (selectedValue) {
         for (let i = 0; i < muestraList.length; i++) {
            if (muestraList[i].filtros && muestraList[i].filtros.includes('"' + selectedValue + '"')) {
               filtrosArr.push(muestraList[i]);
            }
         }
         return filtrosArr;
      } else {
         return muestraList;
      }
   };

   const handleFilterChange = (e) => {
      const value = e.target.value;
      setSelected(value);
   };

   const obrasFiltradas = useMemo(() => {
      return filterMuestras(muestra, selected);
   }, [selected, muestra]);

   const handleOpenObra = async (obra) => {
      setModalImageIndex(0);

      const { data, error } = await supabase
         .from("muestraimagenes")
         .select("texto,orden,imagen_url,portada")
         .eq("obra_id", obra.id)
         .order("orden", { ascending: true });

      if (error) {
         console.error("Error reading obra images: ", error.message);
         setObraActiva(obra);
         return;
      }

      setObraActiva({
         ...obra,
         muestraimagenes: data || [],
      });
   };

   const handleCloseObra = () => {
      setImagenAmpliada(null);
      setObraActiva(null);
   };

   const saveImageMeta = (key, event) => {
      const { naturalWidth, naturalHeight } = event.currentTarget;
      setImageMeta((prev) => {
         if (prev[key]?.naturalWidth === naturalWidth && prev[key]?.naturalHeight === naturalHeight) {
            return prev;
         }
         return {
            ...prev,
            [key]: { naturalWidth, naturalHeight },
         };
      });
   };

   const getGalleryFrameClass = (key) => {
      const meta = imageMeta[key];
      if (!meta) {
         return "h-64 sm:h-72 lg:h-80";
      }

      return meta.naturalHeight > meta.naturalWidth
         ? "h-80 sm:h-[26rem] lg:h-[30rem]"
         : "h-56 sm:h-64 lg:h-72";
   };

   const getModalFrameClass = (key) => {
      const meta = imageMeta[key];
      if (!meta) {
         return "h-72 sm:h-96 md:h-full md:min-h-[30rem]";
      }

      return meta.naturalHeight > meta.naturalWidth
         ? "h-[26rem] sm:h-[34rem] md:h-full md:min-h-[40rem]"
         : "h-72 sm:h-96 md:h-full md:min-h-[28rem]";
   };

   return (
      <main className="min-h-screen bg-gradient-to-b from-amber-50 via-orange-50 to-stone-100 text-stone-800">
         <section className="mx-auto w-full max-w-7xl px-4 pb-14 pt-10 sm:px-6 lg:px-8">
            <div className="rounded-3xl border border-amber-200/70 bg-white/70 p-6 shadow-xl shadow-amber-100 backdrop-blur-sm sm:p-10"
             style={{backgroundImage: 'url(' + madera + ')', backgroundSize: 'cover'}}
             >
               <p className="mb-3 inline-flex rounded-full border border-amber-300 bg-amber-100 px-4 py-1 text-xs font-semibold uppercase tracking-[0.18em] text-amber-900">
                  Arte Sacro en Madera
               </p>
               <h1 className="text-3xl font-black leading-tight text-stone-900 sm:text-4xl lg:text-5xl">
                  Muestrario de obras
               </h1>
               <p className="mt-4 max-w-4xl text-xl leading-relaxed text-black ">
                  Piezas únicas, talladas a mano. Muchas de estas obras se encuentran en capillas, catedrales y colecciones privadas, y se realizan por encargo. Filtre por tipo para ver algunos trabajos realizados.
               </p>
            </div>

            <div className="mt-2 rounded-2xl border border-stone-200 bg-white p-4 shadow-sm sm:p-5"
              style={{backgroundImage: 'url(' + madera + ')', backgroundSize: 'cover'}}
            >
               <div className="flex items-center gap-4"
               >
                  <label className="text-sm font-semibold uppercase tracking-[0.15em] text-stone-200">
                     Filtrar por tipo
                  </label>
                  <select
                     value={selected}
                     onChange={handleFilterChange}
                     className="rounded-lg border border-stone-300 bg-white px-4 py-2 text-sm font-medium text-stone-700 shadow-sm transition hover:border-amber-400 focus:border-amber-500 focus:outline-none focus:ring-2 focus:ring-amber-200"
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

            {isLoading ? (
               <div className="mt-10 rounded-2xl border border-amber-200 bg-white p-8 text-center text-sm font-medium text-stone-600">
                  Cargando esculturas...
               </div>
            ) : obrasFiltradas.length === 0 ? (
               <div className="mt-10 rounded-2xl border border-amber-200 bg-white p-8 text-center text-sm font-medium text-stone-600">
                  No hay obras para el tipo seleccionado.
               </div>
            ) : (
               <section className="mt-10 grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
                  {obrasFiltradas.map((obra) => {
                     const imagen =
                        obra.muestraimagenes?.[0]?.imagen_url || obra?.url || obra?.foto || "";
                     const imageKey = `${obra.id}-${imagen}`;
                     const titulo =
                        obra?.titulo || obra?.nombre || "Obra sin titulo";
                     const descripcion =
                        obra?.descripcion ||
                        "Escultura sacra tallada en madera.";

                     return (
                        <article
                           key={obra.id}
                           className="group cursor-pointer overflow-hidden rounded-2xl border border-stone-200 bg-white shadow-md transition-transform duration-300 hover:-translate-y-1 hover:shadow-xl"
                           onClick={() => handleOpenObra(obra)}
                        >
                           <div
                              className={`relative flex items-center justify-center overflow-hidden bg-gradient-to-b from-stone-100 to-amber-50 p-4 ${getGalleryFrameClass(imageKey)}`}
                           >
                              {imagen ? (
                                 <img
                                    src={imagen}
                                    alt={titulo}
                                    onLoad={(event) => saveImageMeta(imageKey, event)}
                                    className="h-full w-full object-contain object-center transition duration-500 group-hover:scale-105"
                                 />
                              ) : (
                                 <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-amber-100 to-orange-100 px-6 text-center text-sm font-medium text-amber-900">
                                    Imagen no disponible
                                 </div>
                              )}
                           </div>

                           <div className="space-y-3 p-5">
                              <h2 className="text-lg font-bold text-stone-900">
                                 {titulo}
                              </h2>
                           </div>
                        </article>
                     );
                  })}
               </section>
            )}
         </section>

         {obraActiva && (() => {
            const fotos = obraActiva?.muestraimagenes || [];
            const fotoActiva = fotos[modalImageIndex];
            const activeKey = `${obraActiva.id}-${fotoActiva?.imagen_url}`;

            return (
               <div
                  className="fixed inset-0 z-50 flex items-center justify-center bg-black/65 p-4"
                  onClick={handleCloseObra}
               >
                  <div
                     className="max-h-[90vh] w-full max-w-4xl overflow-auto rounded-2xl bg-white shadow-2xl"
                     onClick={(e) => e.stopPropagation()}
                  >
                     {/* Header */}
                     <div className="sticky top-0 z-10 flex items-center justify-between border-b border-stone-200 bg-white/95 px-4 py-3 backdrop-blur sm:px-6">
                        <h3 className="text-base font-bold text-stone-900 sm:text-lg">
                           {obraActiva?.titulo || "Detalle de obra"}
                        </h3>
                        <button
                           type="button"
                           onClick={handleCloseObra}
                           className="rounded-full border border-stone-300 px-3 py-1 text-sm font-semibold text-stone-600 transition hover:border-amber-400 hover:text-amber-700"
                        >
                           Cerrar
                        </button>
                     </div>

                     {/* Body: image gallery + info */}
                     <div className="grid gap-0 md:grid-cols-2">

                        {/* Left: main image + thumbnails */}
                        <div className="flex flex-col bg-gradient-to-b from-stone-100 to-amber-50">
                           <div className={`flex items-center justify-center p-4 ${getModalFrameClass(activeKey)}`}>
                              {fotoActiva?.imagen_url ? (
                                 <button
                                    type="button"
                                    onClick={() => setImagenAmpliada(fotoActiva)}
                                    className="h-full w-full cursor-zoom-in"
                                 >
                                    <img
                                       src={fotoActiva.imagen_url}
                                       alt={fotoActiva.texto || obraActiva?.titulo || "Obra"}
                                       onLoad={(e) => saveImageMeta(activeKey, e)}
                                       className="h-full w-full rounded-lg object-contain object-center transition-all duration-300"
                                    />
                                 </button>
                              ) : (
                                 <div className="flex h-full items-center justify-center bg-gradient-to-br from-amber-100 to-orange-100 px-6 text-center text-sm font-medium text-amber-900">
                                    Imagen no disponible
                                 </div>
                              )}
                           </div>


                        </div>

                        {/* Right: info */}
                        <div className="space-y-4 p-5 sm:p-6">
                           <h2 className="text-2xl font-black leading-tight text-stone-900">
                              {obraActiva?.titulo || obraActiva?.nombre || "Obra sin titulo"}
                           </h2>
{ obraActiva?.descripcion !== "-" ? (

   <p className="text-sm leading-relaxed text-stone-700 sm:text-base">
                              {obraActiva?.descripcion || "Escultura sacra tallada en madera."}
                           </p>
                           ) : ( null
         )}

                           {/* Thumbnail strip */}
                           {fotos.length > 1 && (
                              <div className="flex gap-2 overflow-x-auto px-4 pb-4 pt-2">
                                 {fotos.map((foto, idx) => (
                                    <button
                                       key={idx}
                                       type="button"
                                       onClick={(e) => { e.stopPropagation(); setModalImageIndex(idx); }}
                                       className={`flex-shrink-0 overflow-hidden rounded-lg border-2 transition-all ${
                                          idx === modalImageIndex
                                             ? "border-amber-500 shadow-md"
                                             : "border-stone-200 opacity-60 hover:opacity-100"
                                       }`}
                                    >
                                       <img
                                          src={foto.imagen_url}
                                          alt={foto.texto || `Foto ${idx + 1}`}
                                          className="h-16 w-16 object-cover object-center"
                                       />
                                    </button>
                                 ))}
                              </div>
                           )}

                           {/* Caption */}
                           {fotoActiva?.texto && fotoActiva.texto !== "-" ? (
                              <p className="px-4 pb-3 text-center text-xs italic text-stone-500">
                                 {fotoActiva.texto}
                              </p>
                           ) : null}
                        <p>Si desea contactarse con el Artista para coordinar una entrevista o simplemente hacerle una pregunta haga click 
                          <a href="/contacto" className="text-amber-600 hover:text-amber-800 font-semibold ml-1">Aqui</a>
                        </p>


                        </div>
                     </div>
                  </div>
               </div>
            );
         })()}

         {imagenAmpliada?.imagen_url && (
            <div
               className="fixed inset-0 z-[60] flex items-center justify-center bg-black/90 p-4"
               onClick={() => setImagenAmpliada(null)}
            >
               <div
                  className="relative flex max-h-[95vh] w-full max-w-7xl items-center justify-center"
                  onClick={(e) => e.stopPropagation()}
               >
                  <button
                     type="button"
                     onClick={() => setImagenAmpliada(null)}
                     className="absolute right-2 top-2 rounded-full bg-white/90 px-4 py-2 text-sm font-semibold text-stone-800 shadow transition hover:bg-white"
                  >
                     Cerrar
                  </button>
                  <img
                     src={imagenAmpliada.imagen_url}
                     alt={imagenAmpliada.texto || obraActiva?.titulo || "Obra ampliada"}
                     className="max-h-[92vh] w-auto max-w-full rounded-xl object-contain shadow-2xl"
                  />
               </div>
            </div>
         )}
      </main>
   );
}
