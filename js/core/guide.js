/**
 * Guide bot logic: matches a typed question to a topic.
 * No page code here, so it can be tested on its own.
 */

/** Finds a topic by its id. */
function guideTopic(id) {
  return GUIDE_TOPICS.find((topic) => topic.id === id);
}

/**
 * Picks the best topic for a question.
 * 1. A suggestion button's exact text always opens its own topic.
 * 2. Otherwise every topic scores the weights of the patterns that match,
 *    and the highest score wins (earlier topics win ties).
 * 3. If nothing matches, GUIDE_FALLBACK is returned.
 */
function findGuideTopic(question) {
  const text = question.trim();
  const exact = GUIDE_TOPICS.find(
    (topic) => topic.label && topic.label.toLowerCase() === text.toLowerCase(),
  );
  if (exact) return exact;
  let best = null;
  let bestScore = 0;
  for (const topic of GUIDE_TOPICS) {
    const score = topic.match.reduce(
      (sum, [pattern, weight]) => sum + (pattern.test(text) ? weight : 0),
      0,
    );
    if (score > bestScore) {
      best = topic;
      bestScore = score;
    }
  }
  return best || GUIDE_FALLBACK;
}

/** The suggestion buttons to show after a topic: its follow-ups that have a label. */
function guideFollowUps(topic) {
  return topic.follow.map(guideTopic).filter((next) => next && next.label);
}
