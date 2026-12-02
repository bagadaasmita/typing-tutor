import { useEffect, useState } from "react";
import { supabase } from "../lib/supabaseClient";
import { englishLessons } from "../data/englishLessons";
import { gujaratiLessons } from "../data/gujaratiLessons";

const BUNDLED = { english: englishLessons, gujarati: gujaratiLessons };

// Gives up waiting for the server after this many milliseconds
const TIMEOUT_MS = 8000;

function withTimeout(promise, ms) {
  let timer;
  const timeout = new Promise((_, reject) => {
    timer = setTimeout(() => reject(new Error("The server took too long to answer.")), ms);
  });
  return Promise.race([promise, timeout]).finally(() => clearTimeout(timer));
}

// Every lesson gets the same shape, whether it comes from Supabase or from the built-in files:
// { id, number, level, title, text, gu, roman }
//   text = what an English lesson types, gu = the Gujarati text of a Gujarati lesson
function fromRow(row, i) {
  return {
    id: row.id,
    number: i + 1,
    level: row.level,
    title: row.title,
    text: row.text_content,
    gu: row.text_content,
    roman: row.roman,
  };
}

function fromBundled(language) {
  return BUNDLED[language].map((l, i) => ({
    id: `built-in-${language}-${l.id}`,
    number: i + 1,
    level: l.level,
    title: l.title,
    text: l.text ?? l.gu,
    gu: l.gu ?? l.text,
    roman: l.roman ?? null,
  }));
}

// language = "english" or "gujarati"
export function useLessons(language) {
  const [state, setState] = useState({ language: null, lessons: [], offline: false });

  useEffect(() => {
    let active = true;

    async function load() {
      try {
        const { data, error } = await withTimeout(
          supabase
            .from("lessons")
            .select("id, level, title, text_content, roman")
            .eq("language", language)
            .eq("is_published", true)
            .order("sort_order", { ascending: true })
            .order("id", { ascending: true }),
          TIMEOUT_MS
        );

        if (error) throw error;

        // An empty list usually means a permission or data problem, so keep learners practising
        if (!data || data.length === 0) {
          console.warn(
            `No published ${language} lessons were returned by the server. Using the built-in lessons.`
          );
          if (active) setState({ language, lessons: fromBundled(language), offline: true });
          return;
        }

        if (active) setState({ language, lessons: data.map(fromRow), offline: false });
      } catch (e) {
        // If Supabase cannot be reached, the built-in lessons keep the site working
        console.warn("Could not load lessons from Supabase. Using the built-in lessons.", e);
        if (active) setState({ language, lessons: fromBundled(language), offline: true });
      }
    }

    load();
    return () => {
      active = false;
    };
  }, [language]);

  return {
    lessons: state.lessons,
    loading: state.language !== language,
    offline: state.offline,
  };
}