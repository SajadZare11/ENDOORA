// English uncased WordPiece for the bundled MiniLM vocabulary.
function wordPiece(vocabulary) {
  const vocab = new Map(vocabulary.split(/\r?\n/).map((word, index) => [word, index]));
  return function tokenize(text) {
    const ids = [vocab.get("[CLS]")];
    const tokens = text.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase().match(/[a-z0-9]+|[^\s]/gu) ?? [];
    for (const token of tokens) {
      const pieces = [];
      let start = 0;
      while (start < token.length) {
        let end = Math.min(start + 100, token.length);
        while (end > start && !vocab.has((start ? "##" : "") + token.slice(start, end))) end--;
        if (end === start) {
          pieces.length = 0;
          pieces.push(vocab.get("[UNK]"));
          break;
        }
        pieces.push(vocab.get((start ? "##" : "") + token.slice(start, end)));
        start = end;
      }
      ids.push(...pieces);
      if (ids.length >= 127) break;
    }
    return [...ids.slice(0, 127), vocab.get("[SEP]")];
  };
}

export function createEncoder(ort, session, vocabulary) {
  const tokenize = wordPiece(vocabulary);
  return async function encode(texts) {
    const vectors = [];
    for (let i = 0; i < texts.length; i += 8) {
      const batch = texts.slice(i, i + 8).map(tokenize);
      const width = Math.max(...batch.map(ids => ids.length));
      const shape = [batch.length, width];
      const ids = new BigInt64Array(width * batch.length);
      const mask = new BigInt64Array(ids.length);
      batch.forEach((tokens, row) => {
        ids.set(tokens.map(BigInt), row * width);
        mask.fill(1n, row * width, row * width + tokens.length);
      });
      const { embedding } = await session.run({
        input_ids: new ort.Tensor("int64", ids, shape),
        attention_mask: new ort.Tensor("int64", mask, shape),
      });
      for (let j = 0; j < batch.length; j++) {
        vectors.push(embedding.data.slice(j * 384, (j + 1) * 384));
      }
      embedding.dispose();
    }
    return vectors;
  };
}

// MNLI expects [CLS] premise [SEP] hypothesis [SEP] with two segment IDs.
export function createNli(ort, session, vocabulary) {
  const tokenize = wordPiece(vocabulary);
  return async function classify(pairs) {
    const output = [];
    for (const [first, second] of pairs) {
      const a = tokenize(first);
      const b = tokenize(second);
      const row = [...a, ...b.slice(1)];
      const tensor = values => new ort.Tensor("int64", BigInt64Array.from(values, BigInt), [1, row.length]);
      const { probabilities } = await session.run({
        input_ids: tensor(row),
        attention_mask: tensor(row.map(() => 1)),
        token_type_ids: tensor(row.map((_, i) => Number(i >= a.length))),
      });
      output.push(Array.from(probabilities.data));
      probabilities.dispose();
    }
    return output;
  };
}

// Compare the most closely related statements, including distant pairs.
// Questions, different speakers and changes in circumstances need context.
export function selectPairs(lines, vectors) {
  const eligible = lines.map((s, i) => ({ s, i })).filter(({s}) =>
    s.length <= 280 && !/\?|\b(?:said|told|believes?|reported|claimed|according|if|may|might|could|previously|later|now|before|after|then|yesterday|today|initially|suppose|perhaps|while|although|however|used to|no longer)\b/i.test(s)
  ).slice(0, 64);
  const pairs = [];
  for (const {i} of eligible) {
    for (const {i:j} of eligible) {
      if (j >= i) break;
      if (lines[i].toLowerCase() === lines[j].toLowerCase()) continue;
      const similarity = vectors[i].reduce((sum, x, k) => sum + x * vectors[j][k], 0);
      if (similarity >= 0.53) pairs.push({ i:j, j:i, similarity });
    }
  }
  return pairs.sort((a,b) => b.similarity - a.similarity).slice(0, 5);
}

export async function inferRelations(lines, pairs, classify) {
  const results = [];
  for (const { i, j } of pairs) {
    const [forward, reverse] = await classify([[lines[i],lines[j]], [lines[j],lines[i]]]);
    results.push({ i, j, contradiction: Math.min(forward[2],reverse[2]), equivalent: Math.min(forward[0],reverse[0]) });
  }
  return results;
}
