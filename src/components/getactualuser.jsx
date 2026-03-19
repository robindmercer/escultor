import { useState, useEffect } from 'react';
import { supabase } from '../supabase-client';

const useUsuarios = () => {
   const [administradores, setUsuarios] = useState([]);
   const [loading, setLoading] = useState(false);
   const [error, setError] = useState(null);

   const fetchUsuarios = async () => {
      setLoading(true);
      setError(null);
      
      try {
         const { error, data } = await supabase
            .from("usuarios")
            .select("*")
            .eq("password_hash", localStorage.getItem("authjwt"))
            .single();
            
         if (error) {
            console.error("Error reading admin users:", error.message);
            setError(error.message);
            return;
         }
         
         setUsuarios(data || []);
      } catch (err) {
         console.error("Unexpected error:", err);
         setError(err.message);
      } finally {
         setLoading(false);
      }
   };

   useEffect(() => {
      fetchUsuarios();
   }, []);

   return { 
      usuario, 
      loading, 
      error, 
      refetch: fetchUsuarios 
   };
};

export default useUsuarios;