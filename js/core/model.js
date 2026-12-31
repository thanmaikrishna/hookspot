/**
 * Wording model: a Naive Bayes text classifier, plus the tools used to test it.
 *
 * This file has no DOM code, so it can be read and tested on its own.
 *
 * How Naive Bayes works here:
 *  1. Every message is split into single words and two-word phrases ("tokens").
 *  2. Training counts how often each token appears in spam and in normal messages.
 *  3. To score a new message, the evidence from every token it contains is added up
 *     (as log-odds) and turned into a probability that the message is spam.
 *  4. Laplace smoothing (+1 on every count) stops a token seen in only one class
 *     from forcing a probability of zero.
 */

/** A message scoring at or above this probability is treated as spam. */
const DECISION_THRESHOLD = 0.5;

/** Number of folds used for cross-validation. */
const CROSS_VALIDATION_FOLDS = 5;

// Model state, rebuilt by resetModel(). Index 0 = normal messages, 1 = spam.
let wordCounts; // token counts per class (Map)
let docCounts; // number of training messages per class
let wordTotals; // total token count per class
let vocabulary; // every token seen in training (Set)

/** Lower-cases a message and returns its words plus every two-word phrase. */
function tokenize(text) {
  const words = text.toLowerCase().match(/[a-z]+/g) || [];
  return words.concat(words.slice(1).map((word, i) => words[i] + " " + word));
}

/** Adds one labelled message (label 1 = spam, 0 = normal) to the model. */
function train(text, label) {
  docCounts[label]++;
  for (const token of tokenize(text)) {
    wordCounts[label].set(token, (wordCounts[label].get(token) || 0) + 1);
    wordTotals[label]++;
    vocabulary.add(token);
  }
}

/** Clears the model and trains it on a list of [message, label] pairs. */
function resetModel(examples) {
  wordCounts = [new Map(), new Map()];
  docCounts = [0, 0];
  wordTotals = [0, 0];
  vocabulary = new Set();
  examples.forEach(([text, label]) => train(text, label));
}

/**
 * Scores a message.
 * Returns { p, why }: p is the probability of spam (0 to 1) and why lists
 * [token, evidence] pairs, where positive evidence points towards spam.
 */
function predict(text) {
  let score = Math.log(docCounts[1] / docCounts[0]);
  const why = [];
  for (const token of tokenize(text)) {
    if (!vocabulary.has(token)) continue;
    const likelihood = (label) =>
      ((wordCounts[label].get(token) || 0) + 1) / (wordTotals[label] + vocabulary.size);
    const evidence = Math.log(likelihood(1) / likelihood(0));
    score += evidence;
    why.push([token, evidence]);
  }
  return { p: 1 / (1 + Math.exp(-score)), why };
}

/**
 * 5-fold cross-validation: train on four fifths of the data, score the
 * remaining fifth, and repeat so every message is scored once while unseen.
 * Returns a list of [probability, label] pairs and leaves the model trained
 * on the full dataset.
 */
function crossValidate() {
  const scores = [];
  for (let fold = 0; fold < CROSS_VALIDATION_FOLDS; fold++) {
    resetModel(SMS_DATASET.filter((_, i) => i % CROSS_VALIDATION_FOLDS !== fold));
    SMS_DATASET.filter((_, i) => i % CROSS_VALIDATION_FOLDS === fold).forEach(([text, label]) =>
      scores.push([predict(text).p, label]),
    );
  }
  resetModel(SMS_DATASET);
  return scores;
}

/** Counts true/false positives and negatives for a list of [probability, label]. */
function confusionCounts(scores) {
  let tp = 0,
    fp = 0,
    fn = 0,
    tn = 0;
  scores.forEach(([p, label]) => {
    if (p >= DECISION_THRESHOLD) label ? tp++ : fp++;
    else label ? fn++ : tn++;
  });
  return { tp, fp, fn, tn };
}

/**
 * Trains a small logistic regression (stochastic gradient descent, 15 passes)
 * and returns a function that gives the spam probability of a message.
 * Used only for the side-by-side comparison on the "How it works" tab.
 */
function trainLogisticRegression(examples) {
  const uniqueTokens = (text) => [...new Set(tokenize(text))];
  const weights = new Map();
  let bias = 0;
  const scale = (tokens) => 1 / Math.sqrt(tokens.length || 1);
  const probability = (tokens) => {
    let sum = bias;
    for (const token of tokens) sum += (weights.get(token) || 0) * scale(tokens);
    return 1 / (1 + Math.exp(-sum));
  };
  const prepared = examples.map(([text, label]) => [uniqueTokens(text), label]);
  for (let pass = 0; pass < 15; pass++) {
    for (const [tokens, label] of prepared) {
      const step = (label - probability(tokens)) * 0.5;
      bias += step;
      for (const token of tokens) {
        weights.set(token, (weights.get(token) || 0) + step * scale(tokens));
      }
    }
  }
  return (text) => probability(uniqueTokens(text));
}

/**
 * Runs both models through the same 5 folds.
 * Returns { naiveBayes, logistic }, each holding confusion counts.
 */
function compareModels() {
  const tally = () => ({ tp: 0, fp: 0, fn: 0, tn: 0 });
  const result = { naiveBayes: tally(), logistic: tally() };
  const record = (counts, predictedSpam, label) => {
    if (predictedSpam) label ? counts.tp++ : counts.fp++;
    else label ? counts.fn++ : counts.tn++;
  };
  for (let fold = 0; fold < CROSS_VALIDATION_FOLDS; fold++) {
    const training = SMS_DATASET.filter((_, i) => i % CROSS_VALIDATION_FOLDS !== fold);
    const logistic = trainLogisticRegression(training);
    resetModel(training);
    SMS_DATASET.filter((_, i) => i % CROSS_VALIDATION_FOLDS === fold).forEach(([text, label]) => {
      record(result.naiveBayes, predict(text).p >= DECISION_THRESHOLD, label);
      record(result.logistic, logistic(text) >= DECISION_THRESHOLD, label);
    });
  }
  resetModel(SMS_DATASET);
  return result;
}
