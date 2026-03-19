import { useEffect, useState } from "react";
import { supabase } from "../../supabase-client";

export default function Contacto() {
   // eslint-disable-next-line 
   const [change, setChange] = useState(false);
   // eslint-disable-next-line
   const [tasks, setTasks] = useState([]);
   const [administradores, setAdministradores] = useState([]);
   const [form, setForm] = useState({
      nombre: "",
      email: "",
      consulta: "",
   });
   const [enviando, setEnviando] = useState(false);
   const [mensaje, setMensaje] = useState("");
   const [tipoMensaje, setTipoMensaje] = useState(""); // success or error

   const fetchAdmin = async () => {
      const { error, data } = await supabase
         .from("admin_users")
         .select(
            `
            id,
            usuario,
            email,
            password_hash,
            recibemails
            `
         )
         .eq("recibemails", "S")
         .order("created_at", { ascending: true });

      if (error) {
         console.error("Error reading usuario: ", error.message);
         return;
      }

      setAdministradores(data);
   };

   const fetchTabla = async () => {
      const { error, data } = await supabase
         .from("tabla")
         .select("*")
         .eq("cod", 5)
         .gt("orden", 1)
         .order("created_at", { ascending: true });

      if (error) {
         console.error("Error reading task: ", error.message);
         return;
      }

      setTasks(data);
   };

   useEffect(() => {
      fetchAdmin();
      fetchTabla();
   }, [change]);

   const handleChange = (e) => {
      setForm({ ...form, [e.target.name]: e.target.value });
   };

   // 👈 Extract email sending logic to separate function
   const sendEmailToAdmin = async (admin, formData) => {
      console.log(`Sending email to: ${admin.email}`);

      try {
         const response = await fetch(
            "https://coympvieahjboblypoft.supabase.co/functions/v1/send-mail",
            {
               method: "POST",
               headers: {
                  "Content-Type": "application/json",
               },
               body: JSON.stringify({
                  aquien: admin.email,
                  subject: `Nueva consulta de ${formData.nombre}`,
                  email: formData.email,
                  message: `
                     <h2>Nueva Consulta Recibida</h2>
                     <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; border: 1px solid #ddd; border-radius: 8px;">
                        <div style="background-color: #f8f9fa; padding: 15px; border-radius: 5px; margin-bottom: 20px;">
                           <h3 style="color: #333; margin: 0;">Detalles del Contacto:</h3>
                        </div>
                        
                        <div style="margin-bottom: 15px;">
                           <strong>Nombre:</strong> ${formData.nombre}
                        </div>
                        
                        <div style="margin-bottom: 15px;">
                           <strong>Email:</strong> <a href="mailto:${formData.email}">${formData.email}</a>
                        </div>
                        
                        <div style="margin-bottom: 20px;">
                           <strong>Fecha:</strong> ${new Date().toLocaleString("es-AR")}
                        </div>
                        
                        <div style="background-color: #f1f3f4; padding: 15px; border-radius: 5px;">
                           <strong>Consulta:</strong>
                           <p style="margin: 10px 0 0 0; line-height: 1.5;">${formData.consulta}</p>
                        </div>
                        
                        <div style="margin-top: 20px; padding: 15px; background-color: #e8f5e8; border-radius: 5px;">
                           <p style="margin: 0; font-size: 14px; color: #666;">
                              <strong>Nota:</strong> Este email fue enviado desde el formulario de contacto de Diego Curutchet.
                              Para responder, utiliza el email: <a href="mailto:${formData.email}">${formData.email}</a>
                           </p>
                        </div>
                     </div>
                  `,
               }),
            }
         );

         const result = await response.json();
         
         if (result.error) {
            console.error(`Error sending email to ${admin.email}:`, result.error);
            return {
               success: false,
               email: admin.email,
               error: result.error,
            };
         } else {
            console.log(`✅ Email sent successfully to: ${admin.email}`);
            return { success: true, email: admin.email };
         }
      } catch (error) {
         console.error(`Failed to send email to ${admin.email}:`, error);
         return {
            success: false,
            email: admin.email,
            error: error.message,
         };
      }
   };
   
   const handleSubmit = async (e) => {
      e.preventDefault();
      setEnviando(true);
      setMensaje("");
      setTipoMensaje("");

      try {
         // Save to database first
         const { error: dbError } = await supabase
            .from("contacto")
            .insert([
               {
                  nombre: form.nombre,
                  email: form.email,
                  consulta: form.consulta,
                  response: false,
               },
            ])
            .select()
            .single();

         if (dbError) throw dbError;

         // 👈 Send emails to all admins using map instead of loop
         const emailPromises = administradores
            .filter(admin => admin.recibemails === "S" && admin.email)
            .map(admin => sendEmailToAdmin(admin, form));

         // Wait for all emails to be sent
         const emailResults = await Promise.all(emailPromises);

         // 👈 Count results after all promises resolve
         const emailsSent = emailResults.filter(r => r.success).length;
         const emailErrors = emailResults.filter(r => !r.success).length;

         console.log(`📊 Email Results: ${emailsSent} sent, ${emailErrors} failed`);
         console.log("Detailed results:", emailResults);

         // Show appropriate success message
         if (emailsSent > 0) {
            if (emailErrors === 0) {
               setMensaje(
                  `¡Mensaje enviado correctamente! Te contactaremos pronto.`
               );
            } else {
               setMensaje(
                  `¡Mensaje guardado! Enviado a ${emailsSent} administrador${
                     emailsSent > 1 ? "es" : ""
                  }, ${emailErrors} falló${
                     emailErrors > 1 ? "n" : ""
                  }. Te contactaremos pronto.`
               );
            }
            setTipoMensaje("success");
         } else {
            setMensaje(
               "¡Mensaje guardado! Hubo problemas enviando emails, pero revisaremos tu consulta."
            );
            setTipoMensaje("success");
         }

         // Clear form
         setForm({ nombre: "", email: "", consulta: "" });

         setTimeout(() => {
            setMensaje("");
            setTipoMensaje("");
         }, 8000);
      } catch (err) {
         console.error("Error in handleSubmit:", err);
         setMensaje(
            "Error al procesar el mensaje. Por favor, intenta nuevamente."
         );
         setTipoMensaje("error");
         setTimeout(() => {
            setMensaje("");
            setTipoMensaje("");
         }, 5000);
      }

      setEnviando(false);
   };

   return (
      <div className="flex-1 flex items-center justify-center p-4">
         <form
            onSubmit={handleSubmit}
            className="bg-white/90 p-8 rounded-lg shadow-lg w-full max-w-md"
         >
            <h2 className="text-2xl font-bold mb-6 text-center text-gray-800">
               Contacto
            </h2>

            <div className="mb-4">
               <label className="block mb-2 font-semibold text-gray-700">
                  Nombre Completo
               </label>
               <input
                  type="text"
                  name="nombre"
                  value={form.nombre}
                  onChange={handleChange}
                  className="w-full p-3 rounded-lg border border-gray-300 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-200 transition-all"
                  required
                  disabled={enviando}
                  minLength={2}
                  maxLength={50}
               />
            </div>

            <div className="mb-4">
               <label className="block mb-2 font-semibold text-gray-700">
                  Email
               </label>
               <input
                  type="email"
                  name="email"
                  value={form.email}
                  onChange={handleChange}
                  className="w-full p-3 rounded-lg border border-gray-300 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-200 transition-all"
                  required
                  pattern="^[\w\.-]+@[\w\.-]+\.[a-zA-Z]{2,}$"
                  title="Ingrese un email válido"
                  disabled={enviando}
               />
            </div>

            <div className="mb-6">
               <label className="block mb-2 font-semibold text-gray-700">
                  Consulta
               </label>
               <textarea
                  name="consulta"
                  value={form.consulta}
                  onChange={handleChange}
                  className="w-full p-3 rounded-lg border border-gray-300 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-200 resize-none transition-all"
                  rows={4}
                  required
                  disabled={enviando}
                  minLength={10}
                  maxLength={500}
                  placeholder="Escribe tu consulta aquí..."
               />
               <div className="text-sm text-gray-500 mt-1 text-right">
                  {form.consulta.length}/500 caracteres
               </div>
            </div>

            <button
               type="submit"
               className="w-full bg-gradient-to-r from-green-500 to-green-600 text-white py-3 px-6 rounded-lg hover:from-green-600 hover:to-green-700 transition-all duration-200 disabled:from-gray-400 disabled:to-gray-500 disabled:cursor-not-allowed font-semibold"
               disabled={enviando}
            >
               {enviando ? (
                  <div className="flex items-center justify-center gap-2">
                     <div className="animate-spin rounded-full h-5 w-5 border-2 border-white border-t-transparent"></div>
                     Enviando...
                  </div>
               ) : (
                  "Enviar Mensaje"
               )}
            </button>

            {mensaje && (
               <div
                  className={`mt-4 p-4 rounded-lg text-center font-medium transition-all duration-300 ${
                     tipoMensaje === "success"
                        ? "bg-green-50 text-green-700 border border-green-200"
                        : "bg-red-50 text-red-700 border border-red-200"
                  }`}
               >
                  {mensaje}
               </div>
            )}
         </form>
      </div>
   );
}
