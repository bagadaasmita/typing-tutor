import { useEffect, useState } from "react";
import { supabase } from "../lib/supabaseClient";

// All published passages of one language (for the exams list)
export function useExamList(language) {
  const [reloadKey, setReloadKey] = useState(0);
  const [state, setState] = useState({ key: "", items: [], error: "" });
  const key = `${language}|${reloadKey}`;

  useEffect(() => {
    let active = true;

    async function load() {
      try {
        const { data, error } = await supabase
          .from("exam_passages")
          .select("id, exam_name, title, text_content, duration_seconds")
          .eq("language", language)
          .eq("is_published", true)
          .order("sort_order", { ascending: true })
          .order("id", { ascending: true });

        if (error) throw error;
        if (active) setState({ key, items: data, error: "" });
      } catch (e) {
        if (active) setState({ key, items: [], error: e.message || "Could not load the exams." });
      }
    }

    load();
    return () => {
      active = false;
    };
  }, [key, language]);

  return {
    items: state.items,
    error: state.error,
    loading: state.key !== key,
    retry: () => setReloadKey((k) => k + 1),
  };
}

// One published passage, found by its id
export function useExamPassage(id) {
  const [state, setState] = useState({ id: null, passage: null, error: "" });

  useEffect(() => {
    let active = true;

    async function load() {
      // Not a number, so it cannot be a real passage
      if (!/^\d+$/.test(String(id))) {
        if (active) setState({ id, passage: null, error: "" });
        return;
      }

      try {
        const { data, error } = await supabase
          .from("exam_passages")
          .select("id, language, exam_name, title, text_content, roman, duration_seconds")
          .eq("id", id)
          .eq("is_published", true)
          .maybeSingle();

        if (error) throw error;
        if (active) setState({ id, passage: data, error: "" });
      } catch (e) {
        if (active) setState({ id, passage: null, error: e.message || "Could not load this test." });
      }
    }

    load();
    return () => {
      active = false;
    };
  }, [id]);

  return { passage: state.passage, error: state.error, loading: state.id !== id };
}