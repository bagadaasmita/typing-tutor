import { create } from "zustand";
import { supabase } from "../lib/supabaseClient";

// Loads the extra details (name, phone, role) saved in the profiles table
async function fetchProfile(userId) {
  try {
    const { data, error } = await supabase
      .from("profiles")
      .select("full_name, phone, email, role")
      .eq("id", userId)
      .maybeSingle();
    return error ? null : data;
  } catch {
    return null;
  }
}

export const useAuth = create((set, get) => ({
  user: null,
  profile: null,
  loading: true, // true until the saved login has been checked
  profileReady: false, // true once the profile (and role) has been loaded

  init: async () => {
    const { data } = await supabase.auth.getSession();
    const user = data.session?.user ?? null;
    set({ user, loading: false, profileReady: !user });

    if (user) {
      const profile = await fetchProfile(user.id);
      set({ profile, profileReady: true });
    }

    const { data: listener } = supabase.auth.onAuthStateChange((_event, session) => {
      const nextUser = session?.user ?? null;

      if (!nextUser) {
        set({ user: null, profile: null, profileReady: true });
        return;
      }

      // Same person (token refresh, tab refocus): nothing more to load
      if (nextUser.id === get().user?.id) {
        set({ user: nextUser });
        return;
      }

      // A different person just logged in: load their profile
      set({ user: nextUser, profile: null, profileReady: false });
      // Not awaited inside the callback: calling Supabase here can freeze it
      setTimeout(async () => {
        const profile = await fetchProfile(nextUser.id);
        set({ profile, profileReady: true });
      }, 0);
    });

    return () => listener.subscription.unsubscribe();
  },

  logout: async () => {
    await supabase.auth.signOut();
    set({ user: null, profile: null, profileReady: true });
  },
}));