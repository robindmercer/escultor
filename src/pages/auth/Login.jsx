import React, { useState, useEffect } from "react";
import { useNavigate, Link } from "react-router-dom";
import { supabase } from "../../supabase-client";
// import { hashPassword } from "../../utils/hashPassword"; // Use the utility here
import { comparePassword } from "../../utils/hashPassword"; // Import the utility
import { Eye, EyeOff, Mail, Lock, User } from "lucide-react";

const Login = () => {
   const [email, setEmail] = useState("");
   const [password, setPassword] = useState("");
   const [showPassword, setShowPassword] = useState(false);
   const [isLoading, setIsLoading] = useState(false);
   const [success, setSuccess] = useState("");
   const [error, setError] = useState("");
   const navigate = useNavigate();

   // Check if user is already logged in
   useEffect(() => {
      const checkAuth = async () => {
         const {
            data: { session },
         } = await supabase.auth.getSession();
         if (session) {
            navigate("/"); // Redirect to home if already logged in
         }
      };
      checkAuth();
      setSuccess("");
   }, [navigate]);

   const handleLogin = async (e) => {
      e.preventDefault();

      try {
         const { data: users, error: fetchError } = await supabase
            .from("usuarios") // Assuming you have an admin_users table
            .select("*")
            .eq("email", email)
            .single();

         if (fetchError || !users) {
            setError("Usuario no encontrado");
            setIsLoading(false);
            return;
         }
         console.log("users: ", users);

         if (!email || !password) {
            setError("Por favor completa todos los campos");
            return;
         }

         setIsLoading(true);
         setError("");

         // Compare password with hashed password
         const isValidPassword = await comparePassword(
            password,
            users.password_hash
         );

         if (isValidPassword) {
            // Authentication successful
            // localStorage.setItem("authjwt", users.id);
            localStorage.setItem("authjwt", users.password_hash);

            window.dispatchEvent(new Event("authUpdated"));

            const redirectTo =
               localStorage.getItem("redirectAfterLogin") || "/";
            localStorage.removeItem("redirectAfterLogin");
            navigate(redirectTo);
         } else {
            setError("Contraseña incorrecta");
         }


      } catch (error) {
         console.error("Login error:", error);

         // Handle specific error messages
         switch (error.message) {
            case "Invalid login credentials":
               setError("Email o contraseña incorrectos");
               break;
            case "Email not confirmed":
               setError("Por favor confirma tu email antes de iniciar sesión");
               break;
            case "Too many requests":
               setError(
                  "Demasiados intentos. Intenta nuevamente en unos minutos"
               );
               break;
            default:
               setError(error.message || "Error al iniciar sesión");
         }
      } finally {
         setIsLoading(false);
      }
   };

   const handleForgotPassword = async () => {
      if (!email) {
         setError("Por favor ingresa tu email para recuperar la contraseña");
         return;
      }

      try {

         
         const resp = await fetch(
            "https://coympvieahjboblypoft.supabase.co/functions/v1/mail-register",
            {
               method: "POST",
               headers: {
                  "Content-Type": "application/json",
               },
               body: JSON.stringify({
                  aquien: email, // Mail Adminstrador
                  asunto: "Recuperacion de Clave",
                  mensaje: `<p>Para recuperar su clave ingrese <a href="${window.location.origin}/reset-password">aqui</a>.</p>`,
               }),
            }
         );

         if (!resp.ok) {
            throw new Error("Error enviando email");
         }

         setSuccess("Se ha enviado un enlace de recuperación a tu email");
      } catch (error) {
         setError("Error enviando el email de recuperación: " + error.message);
      }
   };

   return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8">
         <div className="max-w-md w-full space-y-8">
            <div className="bg-white shadow-xl rounded-lg p-8">
               {/* Header */}
               <div className="text-center mb-8">
                  <div className="mx-auto w-20 h-20 bg-blue-100 rounded-full flex items-center justify-center mb-4">
                     <User className="w-10 h-10 text-blue-600" />
                  </div>
                  <h2 className="text-3xl font-bold text-gray-900">
                     Iniciar Sesión
                  </h2>
                  <p className="mt-2 text-sm text-gray-600">
                     Accede a tu cuenta de Diego Curutchet
                  </p>
               </div>

               {/* Error Message */}
               {error && (
                  <div className="mb-4 p-4 bg-red-50 border border-red-200 rounded-lg">
                     <div className="flex items-center">
                        <div className="text-red-400 mr-3">⚠️</div>
                        <div className="text-red-700 text-sm">{error}</div>
                     </div>
                  </div>
               )}
               {success && (
                  <div className="mb-4 p-4 bg-green-50 border border-green-200 rounded-lg">
                     <div className="text-green-700 text-sm">{success}</div>
                  </div>
               )}

               {/* Login Form */}
               <form onSubmit={handleLogin} className="space-y-6">
                  {/* Email Field */}
                  <div>
                     <label
                        htmlFor="email"
                        className="block text-sm font-medium text-gray-700 mb-2"
                     >
                        Email
                     </label>
                     <div className="relative">
                        <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                           <Mail className="h-5 w-5 text-gray-400" />
                        </div>
                        <input
                           id="email"
                           name="email"
                           type="email"
                           autoComplete="email"
                           required
                           value={email}
                           onChange={(e) => setEmail(e.target.value)}
                           className="block w-full pl-10 pr-3 py-3 border border-gray-300 rounded-lg text-base placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                           placeholder="tu@email.com"
                        />
                     </div>
                  </div>

                  {/* Password Field */}
                  <div>
                     <label
                        htmlFor="password"
                        className="block text-sm font-medium text-gray-700 mb-2"
                     >
                        Contraseña
                     </label>
                     <div className="relative">
                        <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                           <Lock className="h-5 w-5 text-gray-400" />
                        </div>
                        <input
                           id="password"
                           name="password"
                           type={showPassword ? "text" : "password"}
                           autoComplete="current-password"
                           required
                           value={password}
                           onChange={(e) => setPassword(e.target.value)}
                           className="block w-full pl-10 pr-12 py-3 border border-gray-300 rounded-lg text-base placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                           placeholder="Tu contraseña"
                        />
                        <button
                           type="button"
                           className="absolute inset-y-0 right-0 pr-3 flex items-center"
                           onClick={() => setShowPassword(!showPassword)}
                        >
                           {showPassword ? (
                              <EyeOff className="h-5 w-5 text-gray-400 hover:text-gray-600" />
                           ) : (
                              <Eye className="h-5 w-5 text-gray-400 hover:text-gray-600" />
                           )}
                        </button>
                     </div>
                  </div>

                  {/* Forgot Password */}
                  <div className="flex items-center justify-between">
                     <div className="text-sm">
                        <button
                           type="button"
                           onClick={handleForgotPassword}
                           className="text-blue-600 hover:text-blue-500 underline"
                        >
                           ¿Olvidaste tu contraseña?
                        </button>
                     </div>
                  </div>

                  {/* Submit Button */}
                  <div>
                     <button
                        type="submit"
                        disabled={isLoading}
                        className="group relative w-full flex justify-center py-3 px-4 border border-transparent text-base font-medium rounded-lg text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:bg-gray-400 disabled:cursor-not-allowed transition-colors"
                     >
                        {isLoading ? (
                           <div className="flex items-center">
                              <div className="animate-spin rounded-full h-5 w-5 border-2 border-white border-t-transparent mr-2"></div>
                              Iniciando sesión...
                           </div>
                        ) : (
                           "Iniciar Sesión"
                        )}
                     </button>
                  </div>
               </form>

               {/* Register Link */}
               <div className="mt-6 text-center">
                  <p className="text-sm text-gray-600">
                     ¿No tienes cuenta?{" "}
                     <Link
                        to="/register"
                        className="font-medium text-blue-600 hover:text-blue-500 underline"
                     >
                        Regístrate aquí
                     </Link>
                  </p>
               </div>
            </div>
         </div>
      </div>
   );
};

export default Login;
