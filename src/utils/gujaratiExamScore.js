// Matches the typed words against the target words in order (like a diff),
// so one skipped or extra word does not make every later word wrong.
export function compareWords(typedWords, targetWords) {
  const n = typedWords.length;
  const m = targetWords.length;
  const dp = Array.from({ length: n + 1 }, () => new Array(m + 1).fill(0));

  for (let i = 1; i <= n; i++) {
    for (let j = 1; j <= m; j++) {
      dp[i][j] =
        typedWords[i - 1] === targetWords[j - 1]
          ? dp[i - 1][j - 1] + 1
          : Math.max(dp[i - 1][j], dp[i][j - 1]);
    }
  }

  const typedMatched = new Array(n).fill(false);
  const targetMatched = new Array(m).fill(false);
  let i = n;
  let j = m;
  while (i > 0 && j > 0) {
    if (typedWords[i - 1] === targetWords[j - 1]) {
      typedMatched[i - 1] = true;
      targetMatched[j - 1] = true;
      i--;
      j--;
    } else if (dp[i - 1][j] >= dp[i][j - 1]) {
      i--;
    } else {
      j--;
    }
  }

  return { typedMatched, targetMatched, correct: dp[n][m] };
}

// output = the Gujarati the learner has produced so far
// target = the Gujarati passage
export function scoreAttempt({ output, target, finished, elapsed }) {
  const targetWords = target.split(" ");
  const parts = output.split(" ");

  // While the test runs, the last word may still be half typed
  const pending = finished ? "" : parts[parts.length - 1];
  const doneWords = (finished ? parts : parts.slice(0, -1)).filter((w) => w !== "");

  const { typedMatched, targetMatched, correct } = compareWords(doneWords, targetWords.slice(0, doneWords.length + 5));

  const attempted = doneWords.length;
  const correctChars = doneWords.reduce((sum, w, i) => (typedMatched[i] ? sum + w.length + 1 : sum), 0);
  const minutes = elapsed / 60;

  return {
    targetWords,
    doneWords,
    pending,
    typedMatched,
    targetMatched,
    correct,
    attempted,
    mistakes: attempted - correct,
    // 5 characters = 1 word
    net: elapsed >= 1 ? Math.round(correctChars / 5 / minutes) : 0,
    gross: elapsed >= 1 ? Math.round(output.length / 5 / minutes) : 0,
    accuracy: attempted ? Math.round((correct / attempted) * 100) : 100,
    completed: Math.min(100, Math.round((correct / targetWords.length) * 100)),
  };
}