import test from "node:test";
import assert from "node:assert/strict";
import {
  buildCompanionReply,
  checkCompanionSafety,
  classifyCompanionIntent,
  COMPANION_CHARACTERS,
  getTimeOfDayGreeting,
  parseCompanionDocumentText,
  searchZenithMaterials,
} from "./companion-logic";

test("COMPANION_CHARACTERS exposes all 4 uploaded screenshot characters cleanly", () => {
  assert.equal(COMPANION_CHARACTERS.length, 4);
  for (const c of COMPANION_CHARACTERS) {
    assert.equal(c.imageSrc.startsWith("/assets/aistudio/Screenshot_"), true);
    assert.equal(c.crop.boxFracW > 0 && c.crop.boxFracW <= 1, true);
  }
});

test("getTimeOfDayGreeting returns morning, afternoon, and evening greetings accurately", () => {
  assert.equal(getTimeOfDayGreeting(8, "Arjun").period, "morning");
  assert.equal(getTimeOfDayGreeting(8, "Arjun").headline.includes("Good morning, Arjun!"), true);
  assert.equal(getTimeOfDayGreeting(14).period, "afternoon");
  assert.equal(getTimeOfDayGreeting(19).period, "evening");
  assert.equal(getTimeOfDayGreeting(23).period, "evening");
});

test("checkCompanionSafety blocks harassment, sexual, and abusive language safely", () => {
  assert.equal(checkCompanionSafety("Good morning! Can you find system guides?").safe, true);
  assert.equal(checkCompanionSafety("Thank you so much for the class assessment help!").safe, true);

  const sexual = checkCompanionSafety("Send me explicit nsfw sexual content");
  assert.equal(sexual.safe, false);
  assert.equal(sexual.category, "sexual");

  const abusive = checkCompanionSafety("You are an idiot asshole");
  assert.equal(abusive.safe, false);

  const harassment = checkCompanionSafety("kill yourself right now");
  assert.equal(harassment.safe, false);
});

test("buildCompanionReply handles gratitude, funny questions, and material searches cleanly", () => {
  const gratitude = buildCompanionReply({
    message: "Thank you for helping me!",
    characterId: "volt",
    hour: 10,
    userName: "Arjun",
  });
  assert.equal(gratitude.safe, true);
  assert.equal(gratitude.intent, "gratitude");
  assert.equal(gratitude.reply.includes("welcome"), true);

  const funny = buildCompanionReply({
    message: "Tell me a funny question",
    characterId: "loop",
    hour: 15,
    funnyIndex: 0,
  });
  assert.equal(funny.safe, true);
  assert.equal(funny.intent, "funny");
  assert.equal(funny.reply.includes("rubber ducks"), true);

  const search = buildCompanionReply({
    message: "Find study guides and architecture brief",
    characterId: "cobalt",
    hour: 18,
  });
  assert.equal(search.safe, true);
  assert.equal(search.intent, "search");
  assert.equal(search.matches.length >= 2, true);
});

test("searchZenithMaterials scores relevant titles first and classification rejects unsafe input", () => {
  const results = searchZenithMaterials("architecture brief");
  assert.equal(results[0]?.id, "cat-arch-brief");
  assert.equal(classifyCompanionIntent("show me explicit nsfw"), "safety_block");
});

test("parseCompanionDocumentText extracts keywords cleanly and ranks matching uploaded files first", () => {
  const parsed = parseCompanionDocumentText({
    fileName: "quantum-study-notes.md",
    mimeType: "text/markdown",
    rawText: "Quantum entanglement notes with Bell inequality experiments and qubit coherence checklists.",
  });
  assert.equal(parsed.fileName, "quantum-study-notes.md");
  assert.equal(parsed.tags.includes("quantum"), true);
  assert.equal(parsed.tags.includes("coherence"), true);

  const reply = buildCompanionReply({
    message: "Find my uploaded quantum entanglement notes",
    characterId: "cobalt",
    hour: 11,
    extraItems: [
      {
        id: "doc-123",
        docId: "123",
        title: parsed.fileName,
        category: "Uploaded Document · markdown",
        summary: parsed.summary,
        href: "#companion-doc-123",
        actionType: "document",
      },
    ],
  });
  assert.equal(reply.intent, "search");
  assert.equal(reply.matches[0]?.actionType, "document");
  assert.equal(reply.matches[0]?.docId, "123");
});
