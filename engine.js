const WEIGHTS = {
    falseUrgency: 20,
    basketSneaking: 25,
    confirmShaming: 15,
    subscriptionTrap: 25,
    dripPricing: 15,
    nagging: 10,
    roachMotel: 25,
};

function findMatches(text, patterns) {
    const hits = [];
    for (const { regex, label } of patterns) {
        const found = text.match(regex);
        if (found) {
            hits.push({ label, example: found[0].trim() });
        }
    }
    return hits;
}

function detectFalseUrgency(html,text) {
    const patterns = [
        { regex: /\bhurry\b/i, label: "Uses urgency word 'hurry'" },
        {regex: /offer ends? in/i, label: "Countdown-style phrase ('offer ends in'" },
        {regex: /only \d+\s*(left|remaining|in stock)/i, label: "Fake scarcity ('only X left')" },
        {regex: /limited time (only|offer)/i, label: "Limited time pressure phrase" },
        {regex: /deal ends? (today|soon|tonight)/i, label: "Deal ending soon phrase" },
    ];
    const textHits = findMatches(text, patterns);
    const hasCountdownScript = /setInterval/i.test(html) && /countdown|timer/i.test(html);
    if (hasCountdownScript) {
        textHits.push({ label: "Countdown timer script detected (setInterval + timer", example: "<script>...setInterval...</script>" });
    }
    return textHits;
}

function detectBasketSneaking(html) {
    const hits = [];
    const checkedInputRegex = /<input[^>]*checked[^>]*>/gi;
  const matches = html.match(checkedInputRegex) || [];
  for (const m of matches) {
    const context = getSurroundingText(html, m, 60);
    if (/insurance|protection|warranty|donation|add[- ]?on|premium|coverage/i.test(context)) {
      hits.push({ label: "Pre-checked add-on checkbox found", example: context.trim() });
    }
  }
  return hits;
}

function detectConfirmShaming(text) {
  const patterns = [
    { regex: /no(,?\s*thanks)?,?\s*i (don't|do not) (want|like) to (save|get)/i, label: "Classic guilt-trip decline phrasing" },
    { regex: /no thanks,? i (prefer|like) to (pay full price|overpay|miss out)/i, label: "Shaming decline option" },
    { regex: /i('| a)?m not interested in (saving|savings)/i, label: "Shaming decline option" },
    { regex: /no,? i don'?t want (free|discount|savings)/i, label: "Shaming decline option" },
  ];
  return findMatches(text, patterns);
}

function detectSubscriptionTrap(text) {
  const hasFreeTrial = /free trial/i.test(text);
  const hasAutoRenew = /auto[- ]?renew|automatically (renew|charge|bill)/i.test(text);
  const mentionsCancel = /cancel (anytime|any time|before|within)/i.test(text);
  const hits = [];

  if (hasFreeTrial && hasAutoRenew) {
    hits.push({ label: "Free trial + auto-renewal language found together", example: "free trial ... auto-renew" });
  }
  if (hasFreeTrial && !mentionsCancel) {
    hits.push({ label: "Free trial mentioned with no clear cancellation instructions nearby", example: "free trial (no 'cancel anytime' found)" });
  }
  return hits;
}

function detectDripPricing(text) {
  const patterns = [
    { regex: /\+\s*(service|convenience|handling|processing)\s*fee/i, label: "Extra fee added on top of shown price" },
    { regex: /price (shown |displayed )?does not include/i, label: "Disclaimer that displayed price excludes charges" },
    { regex: /taxes? and fees? (calculated|added|applied) at checkout/i, label: "Fees revealed only at checkout" },
    { regex: /excl(uding|\.)\s*(tax|fees)/i, label: "Price excludes tax/fees" },
  ];
  return findMatches(text, patterns);
}

function detectNagging(text) {
  const patterns = [
    { regex: /enable notifications/i, label: "Notification permission prompt" },
    { regex: /turn on notifications/i, label: "Notification permission prompt" },
    { regex: /allow notifications to stay updated/i, label: "Guilt-framed notification prompt" },
    { regex: /don'?t ask again/i, label: "'Don't ask again' option present (check if it's actually honored)" },
  ];
  return findMatches(text, patterns);
}

function detectRoachMotel(text) {
  const patterns = [
    { regex: /call (us|customer service|support) to cancel/i, label: "Cancellation requires a phone call" },
    { regex: /to cancel,? (please )?call/i, label: "Cancellation requires a phone call" },
    { regex: /cancel(lation)? (requires|only) (a )?(phone call|calling)/i, label: "Cancellation gated behind a phone call" },
  ];
  return findMatches(text, patterns);
}

function getSurroundingText(html, snippet, radius) {
  const idx = html.indexOf(snippet);
  if (idx === -1) return snippet;
  const start = Math.max(0, idx - radius);
  const end = Math.min(html.length, idx + snippet.length + radius);
  return html.slice(start, end).replace(/<[^>]+>/g, " ").replace(/\s+/g, " ");
}

function runAllChecks(rawInput) {
  const html = rawInput;
  const text = rawInput.replace(/<[^>]+>/g, " "); // strip tags for text-only checks

  const results = {
    falseUrgency: detectFalseUrgency(html, text),
    basketSneaking: detectBasketSneaking(html),
    confirmShaming: detectConfirmShaming(text),
    subscriptionTrap: detectSubscriptionTrap(text),
    dripPricing: detectDripPricing(text),
    nagging: detectNagging(text),
    roachMotel: detectRoachMotel(text),
  };

  let score = 0;
  const flags = [];

  for (const [key, hits] of Object.entries(results)) {
    if (hits.length > 0) {
      score += WEIGHTS[key];
      flags.push({
        type: key,
        weight: WEIGHTS[key],
        hits,
      });
    }
  }
  score = Math.min(score, 100);
  let band = "Low";
  if (score >= 70) band = "High";
  else if (score >= 40) band = "Medium";

  return {
    score,
    band,
    flaggedCount: flags.length,
    flags,
    checkedPatterns: Object.keys(WEIGHTS).length,
  };
}

module.exports = { runAllChecks, WEIGHTS };
