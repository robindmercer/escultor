import React, { useState, useEffect, useRef } from "react";
import { useNavigate, Link } from "react-router-dom";
import { supabase } from "../../supabase-client";
import { hashPassword } from "../../utils/hashPassword"; // Use the utility here
import { Eye, EyeOff, Mail, Lock, User, Phone } from "lucide-react";
// import { set } from "react-hook-form";

const Register = () => {
   const [codeDigits, setCodeDigits] = useState(["", "", "", "", "", ""]);
   const codeInputRefs = useRef([]);

   const [claveIngresada, setClaveIngresada] = useState("");
   const [claveGenerada, setClaveGenerada] = useState("");
   const [formData, setFormData] = useState({
      email: "",
      password: "",
      confirmPassword: "",
      nombre: "",
      celular: "",
   });
   const [showPassword, setShowPassword] = useState(false);
   const [showConfirmPassword, setShowConfirmPassword] = useState(false);
   const [isLoading, setIsLoading] = useState(false);
   const [error, setError] = useState("");
   const [success, setSuccess] = useState("");
   const [showModal, setShowModal] = useState(false);
   const navigate = useNavigate();

   useEffect(() => {
      codeInputRefs.current = codeInputRefs.current.slice(0, 6);
   }, []);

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
   }, [navigate]);

   const handleInputChange = (e) => {
      const { name, value } = e.target;
      setFormData((prev) => ({
         ...prev,
         [name]: value,
      }));

      // Clear errors when user starts typing
      if (error) setError("");
   };

   const validateForm = () => {
      const { email, password, confirmPassword, nombre, celular } = formData;

      if (!email || !password || !confirmPassword || !nombre || !celular) {
         setError("Por favor completa todos los campos requeridos");
         return false;
      }

      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
         setError("Por favor ingresa un email válido");
         return false;
      }

      if (password.length < 6) {
         setError("La contraseña debe tener al menos 6 caracteres");
         return false;
      }

      if (password !== confirmPassword) {
         setError("Las contraseñas no coinciden");
         return false;
      }

      if (!/^\+?[\d\s-()]+$/.test(celular)) {
         setError("Por favor ingresa un número de teléfono válido");
         return false;
      }

      return true;
   };

   const handleRegister = async (e) => {
      e.preventDefault();

      if (!validateForm()) return;

      setIsLoading(true);
      setError("");
      setSuccess("");

      try {
         // 1. Look if email is not registered
         const { data: userData, error: userError } = await supabase
            .from("usuarios")
            .select("*")
            .eq("email", formData.email.trim())
            .single();

         if (userError) {
            console.log('userError: ', userError);
         }

         if (!userData) {
            // 2. Insert additional user data into usuarios table
            const hashedPassword = await hashPassword(formData.password);
            var nuevaClave = Math.floor(100000 + Math.random() * 900000);
            setClaveGenerada(nuevaClave);

            const { error: dbError } = await supabase.from("usuarios").insert([
               {
                  email: formData.email.trim(),
                  nombre: formData.nombre,
                  celular: formData.celular,
                  documento: 1,
                  password_hash: hashedPassword,
                  perfil: 28, // Email no confirmado
                  created_at: new Date().toISOString(),
               },
            ]);

            if (dbError) {
               console.error("Database error:", dbError);
               // Continue even if database insert fails, as auth user was created
               alert(
                  "Error al guardar datos adicionales. Por favor contacta al soporte."
               );
               return;
            }

            // Send email confirmation
            const resp = await fetch(
               "https://coympvieahjboblypoft.supabase.co/functions/v1/mail-register",
               {
                  method: "POST",
                  headers: {
                     "Content-Type": "application/json",
                  },
                  body: JSON.stringify({
                     aquien: formData.email.trim(), // Mail Adminstrador
                     asunto: "Registro exitoso en Diego Curutchet",
                     mensaje: `<p>${formData.nombre} gracias por registrarte en Diego Curutchet.</p>
                               <p> Tu cuenta ha sido creada exitosamente.</p>
                               <p>Tu clave de acceso temporal es: <b>${nuevaClave}</b>.</p>
                               <p>Por favor, inicia sesión y actualiza tu perfil con esta clave para activar tu cuenta.</p>`,
                  }),
               }
            );
            
            if (!resp.ok) {
               console.error("Error sending confirmation email");
            }

            setShowModal(true);
            // 3. Show success message
         } else {
            setError("Este email ya está registrado. ¿Quieres iniciar sesión?");
            setSuccess("");
            setFormData((prev) => ({ ...prev, email: "" })); // Clear email field
            setIsLoading(false);
            return;
         }
      } catch (error) {
         console.error("Registration error:", error);

         // Handle specific error messages
         switch (error.message) {
            case "User already registered":
               setError(
                  "Este email ya está registrado. ¿Quieres iniciar sesión?"
               );
               break;
            case "Password should be at least 6 characters":
               setError("La contraseña debe tener al menos 6 caracteres");
               break;
            case "Invalid email":
               setError("Por favor ingresa un email válido");
               break;
            default:
               setError(error.message || "Error al crear la cuenta");
         }
      } finally {
         setIsLoading(false);
      }
   };

   // Handle individual digit change
   const handleDigitChange = (index, value) => {
      // Only allow single digit
      if (value.length > 1) return;

      // Only allow numbers
      if (!/^\d*$/.test(value)) return;

      const newDigits = [...codeDigits];
      newDigits[index] = value;
      setCodeDigits(newDigits);

      // Update claveIngresada with complete code
      setClaveIngresada(newDigits.join(""));

      // Auto-focus next input
      if (value && index < 5) {
         codeInputRefs.current[index + 1]?.focus();
      }
   };

   // Handle backspace/delete
   const handleKeyDown = (index, e) => {
      if (e.key === "Backspace" && !codeDigits[index] && index > 0) {
         // Focus previous input on backspace if current is empty
         codeInputRefs.current[index - 1]?.focus();
      }
   };

   // Handle paste event
   const handlePaste = (e) => {
      e.preventDefault();
      const paste = e.clipboardData.getData("text");

      // Only process if it's exactly 6 digits
      if (/^\d{6}$/.test(paste)) {
         const digits = paste.split("");
         setCodeDigits(digits);
         setClaveIngresada(paste);

         // Focus the last input
         codeInputRefs.current[5]?.focus();
      }
   };
// Updated handleclaveAcceso function
const handleclaveAcceso = () => {
  const enteredCode = codeDigits.join('');
  
  if (enteredCode.length !== 6) {
    alert('Por favor ingresa todos los 6 dígitos');
    return;
  }
  
  console.log("claveGenerada: ", claveGenerada);
  console.log("claveIngresada: ", enteredCode);
  
  if (enteredCode === claveGenerada.toString()) {
    // Update user profile to confirmed (perfil = 18)
    updateUserProfile();
    setShowModal(false);
    setSuccess("¡Cuenta activada exitosamente! Ya puedes iniciar sesión.");
    
    // Redirect to login
    setTimeout(() => {
      navigate('/login');
    }, 2000);
  } else {
    alert('Código incorrecto. Por favor verifica el código enviado a tu email.');
    // Clear inputs and focus first one
    setCodeDigits(['', '', '', '', '', '']);
    setClaveIngresada('');
    codeInputRefs.current[0]?.focus();
  }
};

// Add function to update user profile
const updateUserProfile = async () => {
  try {
    const { error } = await supabase
      .from('usuarios')
      .update({ perfil: 18 }) // Change from 28 (unconfirmed) to 18 (confirmed)
      .eq('email', formData.email.trim());
    
    if (error) {
      console.error('Error updating user profile:', error);
    }
  } catch (error) {
    console.error('Error in updateUserProfile:', error);
  }
};


   return (
      <div className="min-h-screen bg-gradient-to-br from-green-50 to-blue-100 flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8">
         <div className="max-w-md w-full space-y-8">
            <div className="bg-white shadow-xl rounded-lg p-8">
               {/* Header */}
               <div className="text-center mb-8">
                  <div className="mx-auto w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mb-4">
                     <User className="w-10 h-10 text-green-600" />
                  </div>
                  <h2 className="text-3xl font-bold text-gray-900">
                     Crear Cuenta
                  </h2>
                  <p className="mt-2 text-sm text-gray-600">
                     Únete a Diego Curutchet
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

               {/* Success Message */}
               {success && (
                  <div className="mb-4 p-4 bg-green-50 border border-green-200 rounded-lg">
                     <div className="flex items-center">
                        <div className="text-green-400 mr-3">✅</div>
                        <div className="text-green-700 text-sm">{success}</div>
                     </div>
                  </div>
               )}

               {/* Register Form */}
               <form onSubmit={handleRegister} className="space-y-4">
                  {/* Email Field */}
                  <div>
                     <label
                        htmlFor="email"
                        className="block text-sm font-medium text-gray-700 mb-1"
                     >
                        Email *
                     </label>
                     <div className="relative">
                        <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                           <Mail className="h-5 w-5 text-gray-400" />
                        </div>
                        <input
                           id="email"
                           name="email"
                           type="email"
                           required
                           value={formData.email}
                           onChange={handleInputChange}
                           className="block w-full pl-10 pr-3 py-3 border border-gray-300 rounded-lg text-base focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-green-500"
                           placeholder="tu@email.com"
                        />
                     </div>
                  </div>

                  {/* Name Field */}
                  <div>
                     <label
                        htmlFor="nombre"
                        className="block text-sm font-medium text-gray-700 mb-1"
                     >
                        Nombre completo *
                     </label>
                     <div className="relative">
                        <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                           <User className="h-5 w-5 text-gray-400" />
                        </div>
                        <input
                           id="nombre"
                           name="nombre"
                           type="text"
                           required
                           value={formData.nombre}
                           onChange={handleInputChange}
                           className="block w-full pl-10 pr-3 py-3 border border-gray-300 rounded-lg text-base focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-green-500"
                           placeholder="Tu nombre completo"
                        />
                     </div>
                  </div>

                  {/* Phone Field */}
                  <div>
                     <label
                        htmlFor="celular"
                        className="block text-sm font-medium text-gray-700 mb-1"
                     >
                        Teléfono *
                     </label>
                     <div className="relative">
                        <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                           <Phone className="h-5 w-5 text-gray-400" />
                        </div>
                        <input
                           id="celular"
                           name="celular"
                           type="tel"
                           required
                           value={formData.celular}
                           onChange={handleInputChange}
                           className="block w-full pl-10 pr-3 py-3 border border-gray-300 rounded-lg text-base focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-green-500"
                           placeholder="+54 11 1234 5678"
                        />
                     </div>
                  </div>

                  {/* Password Field */}
                  <div>
                     <label
                        htmlFor="password"
                        className="block text-sm font-medium text-gray-700 mb-1"
                     >
                        Contraseña *
                     </label>
                     <div className="relative">
                        <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                           <Lock className="h-5 w-5 text-gray-400" />
                        </div>
                        <input
                           id="password"
                           name="password"
                           type={showPassword ? "text" : "password"}
                           required
                           value={formData.password}
                           onChange={handleInputChange}
                           className="block w-full pl-10 pr-12 py-3 border border-gray-300 rounded-lg text-base focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-green-500"
                           placeholder="Mínimo 6 caracteres"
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

                  {/* Confirm Password Field */}
                  <div>
                     <label
                        htmlFor="confirmPassword"
                        className="block text-sm font-medium text-gray-700 mb-1"
                     >
                        Confirmar contraseña *
                     </label>
                     <div className="relative">
                        <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                           <Lock className="h-5 w-5 text-gray-400" />
                        </div>
                        <input
                           id="confirmPassword"
                           name="confirmPassword"
                           type={showConfirmPassword ? "text" : "password"}
                           required
                           value={formData.confirmPassword}
                           onChange={handleInputChange}
                           className="block w-full pl-10 pr-12 py-3 border border-gray-300 rounded-lg text-base focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-green-500"
                           placeholder="Repite tu contraseña"
                        />
                        <button
                           type="button"
                           className="absolute inset-y-0 right-0 pr-3 flex items-center"
                           onClick={() =>
                              setShowConfirmPassword(!showConfirmPassword)
                           }
                        >
                           {showConfirmPassword ? (
                              <EyeOff className="h-5 w-5 text-gray-400 hover:text-gray-600" />
                           ) : (
                              <Eye className="h-5 w-5 text-gray-400 hover:text-gray-600" />
                           )}
                        </button>
                     </div>
                  </div>

                  {/* Submit Button */}
                  <div className="pt-4">
                     <button
                        type="submit"
                        disabled={isLoading}
                        className="w-full flex justify-center py-3 px-4 border border-transparent text-base font-medium rounded-lg text-white bg-green-600 hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-500 disabled:bg-gray-400 disabled:cursor-not-allowed transition-colors"
                     >
                        {isLoading ? (
                           <div className="flex items-center">
                              <div className="animate-spin rounded-full h-5 w-5 border-2 border-white border-t-transparent mr-2"></div>
                              Creando cuenta...
                           </div>
                        ) : (
                           "Crear Cuenta"
                        )}
                     </button>
                  </div>
               </form>

               {/* Login Link */}
               <div className="mt-6 text-center">
                  <p className="text-sm text-gray-600">
                     ¿Ya tienes cuenta?{" "}
                     <Link
                        to="/login"
                        className="font-medium text-green-600 hover:text-green-500 underline"
                     >
                        Inicia sesión aquí
                     </Link>
                  </p>
               </div>
            </div>
         </div>
{showModal && (
  <div className="fixed inset-0 flex items-center justify-center z-50 bg-black bg-opacity-50">
    <div className="bg-white rounded-lg shadow-lg p-6 max-w-sm mx-auto">
      <h2 className="text-lg font-semibold mb-4 text-center text-gray-800">
        ¡Registro exitoso!
      </h2>
      <p className="text-gray-600 mb-6 text-center text-sm">
        Se ha enviado un código de 6 dígitos a tu dirección de email. 
        Por favor, ingresa el código para activar tu cuenta.
      </p>
      
      {/* 6-Digit Code Input */}
      <div className="mb-6">
        <label className="block text-sm font-medium text-gray-700 mb-3 text-center">
          Código de Verificación
        </label>
        <div className="flex justify-center space-x-2">
          {codeDigits.map((digit, index) => (
            <input
              key={index}
              ref={(el) => (codeInputRefs.current[index] = el)}
              type="text"
              value={digit}
              onChange={(e) => handleDigitChange(index, e.target.value)}
              onKeyDown={(e) => handleKeyDown(index, e)}
              onPaste={index === 0 ? handlePaste : undefined}
              className="w-12 h-12 text-center text-lg font-bold border-2 border-gray-300 rounded-lg focus:border-green-500 focus:outline-none transition-colors"
              maxLength="1"
              autoComplete="off"
            />
          ))}
        </div>
        
        {/* Show entered code for debugging */}
        <div className="mt-2 text-center text-xs text-gray-400">
          {claveIngresada || 'Ingresa el código de 6 dígitos'}
        </div>
      </div>

      {/* Action Buttons */}
      <div className="space-y-3">
        <button
          onClick={handleclaveAcceso}
          disabled={claveIngresada.length !== 6}
          className="w-full py-3 px-4 bg-green-600 text-white font-medium rounded-lg hover:bg-green-700 disabled:bg-gray-400 disabled:cursor-not-allowed transition-colors"
        >
          Confirmar Código
        </button>
       
        <button
          onClick={() => {
            setShowModal(false);
            setCodeDigits(['', '', '', '', '', '']);
            setClaveIngresada('');
          }}
          className="w-full py-2 px-4 text-gray-600 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
        >
          Cancelar
        </button>
      </div>
    </div>
  </div>
)}
      </div>
   );
};

export default Register;
