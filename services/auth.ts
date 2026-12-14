import { supabase } from "@/utils/supabase";

// Creates an account and logs in; the profile row is added by the database trigger
export const signUp = async (email: string, password: string) => {
  const { data, error } = await supabase.auth.signUp({
    email: email.trim(),
    password,
  });
  if (error) {
    console.log("[auth] signUp error:", error.message);
    throw error;
  }
  return data;
};

// Logs in with email and password
export const signIn = async (email: string, password: string) => {
  const { data, error } = await supabase.auth.signInWithPassword({
    email: email.trim(),
    password,
  });
  if (error) {
    console.log("[auth] signIn error:", error.message);
    throw error;
  }
  return data;
};

// Logs out and clears the saved session
export const signOut = async () => {
  const { error } = await supabase.auth.signOut();
  if (error) {
    console.log("[auth] signOut error:", error.message);
    throw error;
  }
};