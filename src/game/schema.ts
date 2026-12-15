/**
 * Describes what each file in content/en/christmas-game/ must contain.
 * The build checks the files with these rules. The game itself only uses the types.
 */
import { z } from "zod";

const text = z.string().min(1, "must not be empty");
const list = <T extends z.ZodType>(item: T) => z.array(item).default([]);
const some = <T extends z.ZodType>(item: T) => z.array(item).min(1);

const fact = z.strictObject({
  text,
  sourceLabel: text,
  sourceUrl: text.regex(/^https:\/\//, 'must start with "https://"'),
  reviewed: z.boolean().default(false),
  reviewedBy: text.optional(),
  lastReviewed: text.regex(/^\d{4}-\d{2}-\d{2}$/, "must look like 2026-12-18").optional(),
});

const card = z.strictObject({ text, from: text.optional() });

/** A place without cards is a decoy: nothing belongs there. */
const place = z
  .strictObject({ name: text, cards: list(card), why: text.optional() })
  .refine((value) => value.cards.length === 0 || value.why !== undefined, {
    path: ["why"],
    message: "must explain why the cards belong here",
  });

const round = z.strictObject({ title: text, instruction: text, places: z.array(place).min(2) });
const step = z.strictObject({ text, why: text });

/** What every room has in common. */
const room = {
  name: text,
  idea: text,
  task: text,
  silas: text,
  done: text,
  facts: some(fact),
};

const delivery = z.strictObject({ label: text, hint: text, why: text });

const request = z
  .strictObject({
    applicant: text,
    purpose: text,
    detail: text,
    permitted: z.boolean().default(false),
    delivery: z.enum(["statistics", "secure"]).optional(),
    why: text,
  })
  .refine((value) => !value.permitted || value.delivery !== undefined, {
    path: ["delivery"],
    message: "a permitted request needs its safest delivery",
  });

const points = z.number().min(0);

export const gameSchemas = {
  story: z.strictObject({
    title: text,
    subtitle: text,
    premise: text,
    greetings: z.strictObject({ christmas: text, newYear: text }),
    howItWorks: some(text),
    panels: some(z.strictObject({ title: text, text })),
    silas: z.strictObject({ welcome: text, nextRoom: z.array(text).length(4), returning: text }),
    ending: some(
      z.strictObject({
        speaker: z.enum(["silas", "elf"]),
        mood: z.enum(["grumpy", "shocked", "soft", "happy", "calm"]),
        text,
      }),
    ),
    learnMore: some(z.strictObject({ label: text, url: text })),
  }),

  sorting: z.strictObject({ ...room, rounds: some(round) }),

  border: z.strictObject({
    ...room,
    steps: z.strictObject({ title: text, instruction: text, items: z.array(step).min(2) }),
    sorting: round,
  }),

  rights: z.strictObject({
    ...room,
    instruction: text,
    pairs: z.array(z.strictObject({ right: text, scenario: text, why: text })).min(2),
  }),

  access: z.strictObject({
    ...room,
    question: text,
    deliveryQuestion: text,
    perGame: z.number().int().min(1),
    delivery: z.strictObject({ statistics: delivery, secure: delivery, copy: delivery }),
    badAdvice: some(text),
    requests: z.array(request).min(1),
  }),

  finale: z.strictObject({ ...room, instruction: text, steps: z.array(step).min(2) }),

  sharing: z.strictObject({
    pageTitle: text,
    pageDescription: text,
    ranks: z
      .array(
        z.strictObject({
          id: text.regex(/^[a-z]+(-[a-z]+)*$/, "must be small letters and hyphens"),
          name: text,
          from: points,
          text,
          shareTitle: text,
        }),
      )
      .min(1)
      .refine((ranks) => ranks[0]!.from === 0, "the first rank must start from 0 points")
      .refine(
        (ranks) => ranks.every((rank, i) => i === 0 || rank.from > ranks[i - 1]!.from),
        "the ranks must go from the lowest to the highest score",
      ),
    shareDescription: text,
    captions: some(z.strictObject({ name: text, text })),
  }),

  scoring: z.strictObject({
    hints: z.number().int().min(0),
    room: z.strictObject({
      pointsPerStar: points,
      threeStars: z.strictObject({ mistakes: points }),
      twoStars: z.strictObject({ mistakes: points }),
    }),
    finale: z.strictObject({ points, lessPerMistake: points, atLeast: points }),
    time: z.strictObject({ points, fullUntilMinutes: points, zeroFromMinutes: points }),
    noHintBonus: some(points),
  }),

  texts: z.strictObject({
    start: text,
    continue: text,
    startAgain: text,
    startAgainConfirm: text,
    howItWorks: text,
    close: text,
    soundOn: text,
    soundOff: text,
    backToSite: text,
    skip: text,
    next: text,
    toHealthCentre: text,
    back: text,
    backToHub: text,
    hubTitle: text,
    hubText: text,
    hubReady: text,
    keys: text,
    hints: text,
    hintButton: text,
    hintUsed: text,
    noHintsLeft: text,
    roomLocked: text,
    roomNext: text,
    roomDone: text,
    vaultLocked: text,
    vaultReady: text,
    vaultDone: text,
    round: text,
    nextRound: text,
    cards: text,
    places: text,
    selected: text,
    chooseCardFirst: text,
    standardRecord: text,
    nextStep: text,
    waiting: text,
    loading: text,
    loadFailed: text,
    wrong: some(text),
    nice: text,
    naughty: text,
    swipe: text,
    request: text,
    wantsTo: text,
    deliveredAs: text,
    refused: text,
    rightNice: text,
    wrongNice: text,
    wrongNaughty: text,
    nextRequest: text,
    keyFound: text,
    stars: text,
    factsTitle: text,
    source: text,
    disclaimer: text,
    reviewed: text,
    notReviewed: text,
    takeKey: text,
    openVault: text,
    midnight: text,
    toResults: text,
    resultTitle: text,
    score: text,
    ofPoints: text,
    vaultPoints: text,
    timePoints: text,
    hintPoints: text,
    shareTitle: text,
    shareText: text,
    shareLinkedIn: text,
    shareDevice: text,
    downloadCard: text,
    captionLabel: text,
    copyCaption: text,
    copyLink: text,
    copied: text,
    copyFailed: text,
    cardFailed: text,
    cardAlt: text,
    shareOn: text,
    learnMore: text,
    playAgain: text,
    noScript: text,
    rankContinue: text,
  }),
} as const;

export type GameFile = keyof typeof gameSchemas;
export type GameContent = { [K in GameFile]: z.infer<(typeof gameSchemas)[K]> };
export type Fact = z.infer<typeof fact>;
export type Round = z.infer<typeof round>;
export type Step = z.infer<typeof step>;
export type Request = z.infer<typeof request>;
export type Delivery = keyof GameContent["access"]["delivery"];
export type Scoring = GameContent["scoring"];
export type Rank = GameContent["sharing"]["ranks"][number];
export type Texts = GameContent["texts"];
export type Mood = GameContent["story"]["ending"][number]["mood"];
