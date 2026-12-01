import { useState, useEffect } from "react";
import { transliterate } from "../utils/gujaratiPhonetic";
import { scoreAttempt } from "../utils/gujaratiExamScore";

// target = the Gujarati passage, timeLimit = seconds
export function useGujaratiExam(target, timeLimit) {
  const [typed, setTyped] = useState("");
  const [startTime, setStartTime] = useState(null);
  const [elapsed, setElapsed] = useState(0);
  const [finished, setFinished] = useState(false);

  // Timer: runs only after the first key is pressed
  useEffect(() => {
    if (!startTime || finished) return;
    const id = setInterval(() => {
      const sec = (Date.now() - startTime) / 1000;
      if (sec >= timeLimit) {
        setElapsed(timeLimit);
        setFinished(true);
      } else {
        setElapsed(sec);
      }
    }, 200);
    return () => clearInterval(id);
  }, [startTime, finished, timeLimit]);

  const handleChange = (value) => {
    if (finished) return;

    // Start the clock on the first key
    let start = startTime;
    if (!start) {
      start = Date.now();
      setStartTime(start);
    }

    setTyped(value);

    // The whole passage is typed correctly: the test ends early
    if (transliterate(value) === target) {
      setElapsed((Date.now() - start) / 1000);
      setFinished(true);
    }
  };

  // The learner ends the test before the time is up
  const finish = () => {
    if (finished) return;
    setElapsed(startTime ? (Date.now() - startTime) / 1000 : 0);
    setFinished(true);
  };

  const reset = () => {
    setTyped("");
    setStartTime(null);
    setElapsed(0);
    setFinished(false);
  };

  // The Gujarati produced so far, and how it compares with the passage
  const output = transliterate(typed);
  const score = scoreAttempt({ output, target, finished, elapsed });

  return {
    typed,
    output,
    handleChange,
    finish,
    reset,
    elapsed,
    finished,
    started: startTime !== null,
    score,
  };
}
