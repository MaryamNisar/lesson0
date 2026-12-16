import { existsSync, readFileSync } from "node:fs";
import type { DatabaseSync } from "node:sqlite";
const descriptions = [
  "Explore what makes a good life, from the practice of Stoicism to questions of truth and duty.",
  "Find small ways to cultivate resilience, patience and a clearer sense of purpose.",
  "Look closely at the habits, impulses and biases that shape how we see each other.",
  "Consider how people make things together, lead with care and decide what deserves investment.",
  "Follow curiosity from a first question to a lifetime of learning.",
  "Discover how observation, imagination and experiment change our picture of the world.",
  "Explore the give and take of friendship, family and our wider communities.",
  "Spend time with questions of faith, generosity and the inner life.",
  "Learn to weigh evidence and choose a course through uncertainty.",
  "Read voices from across history on freedom, justice and the responsibilities of power.",
  "Wander beyond the main shelves into art, work, nature, health and the use of time.",
];
// Each row identifies one edition. Quotation topics use category and topic numbers from taxonomy.json.
const works: [number, string, string, string, string, string, string][] = [
  [
    2680,
    "Marcus Aurelius",
    "121–180",
    "Roman Empire",
    "Emperor and Stoic philosopher",
    "He ruled Rome from 161 until his death. His private notes in Greek became known as the Meditations.",
    "Meditations, trans. Meric Casaubon",
  ],
  [
    2944,
    "Ralph Waldo Emerson",
    "1803–1882",
    "United States",
    "Essayist and lecturer",
    "A central figure in American Transcendentalism, Emerson wrote about nature and individual judgment.",
    "Essays, First Series · Self-Reliance",
  ],
  [
    58585,
    "Kahlil Gibran",
    "1883–1931",
    "Lebanon and United States",
    "Poet and artist",
    "Born in Bsharri, Gibran wrote in Arabic and English. His book The Prophet takes the form of parting conversations.",
    "The Prophet",
  ],
  [
    148,
    "Benjamin Franklin",
    "1706–1790",
    "United States",
    "Printer, entrepreneur and scientist",
    "Franklin ran a printing business in Philadelphia, investigated electricity and served as a diplomat in France.",
    "The Autobiography of Benjamin Franklin · Thirteen virtues",
  ],
  [
    1342,
    "Jane Austen",
    "1775–1817",
    "England",
    "Novelist",
    "Austen examined money, marriage and social judgment through the lives of English families.",
    "Pride and Prejudice",
  ],
  [
    5000,
    "Leonardo da Vinci",
    "1452–1519",
    "Renaissance Italy",
    "Artist and engineer",
    "Leonardo recorded observations on anatomy, water, optics and machines alongside studies for paintings.",
    "The Notebooks of Leonardo da Vinci, ed. Jean Paul Richter",
  ],
  [
    1661,
    "Arthur Conan Doyle",
    "1859–1930",
    "Scotland",
    "Writer and physician",
    "Born in Edinburgh, Conan Doyle trained in medicine before creating the detective Sherlock Holmes.",
    "The Adventures of Sherlock Holmes · A Scandal in Bohemia, Holmes speaking",
  ],
  [
    23,
    "Frederick Douglass",
    "c. 1818–1895",
    "United States",
    "Abolitionist and orator",
    "Douglass escaped slavery in Maryland, published The North Star and argued for abolition and equal rights.",
    "Narrative of the Life of Frederick Douglass · Chapter VI",
  ],
  [
    7164,
    "Rabindranath Tagore",
    "1861–1941",
    "Bengal, India",
    "Poet and educator",
    "Tagore founded a school at Santiniketan and received the 1913 Nobel Prize in Literature.",
    "Gitanjali · 35, excerpt",
  ],
  [
    174,
    "Oscar Wilde",
    "1854–1900",
    "Ireland",
    "Playwright and novelist",
    "Dublin-born Wilde explored art and social convention in works including The Importance of Being Earnest.",
    "The Picture of Dorian Gray",
  ],
  [
    205,
    "Henry David Thoreau",
    "1817–1862",
    "United States",
    "Naturalist and writer",
    "Thoreau lived for two years by Walden Pond in Massachusetts. His account explores work, solitude and the natural world.",
    "Walden",
  ],
  [
    84,
    "Mary Shelley",
    "1797–1851",
    "England",
    "Novelist",
    "Shelley published Frankenstein anonymously in 1818. The novel explores creation, accountability and loneliness.",
    "Frankenstein · Letter I, Robert Walton speaking, excerpt",
  ],
  [
    132,
    "Sun Tzu",
    "Traditionally 5th century BCE",
    "Ancient China",
    "Strategist",
    "The Art of War is traditionally attributed to Sun Tzu. The details of his life and the dating of the text remain uncertain.",
    "The Art of War · III.18, trans. Lionel Giles",
  ],
  [
    7370,
    "John Locke",
    "1632–1704",
    "England",
    "Political philosopher",
    "Locke wrote about the origins of knowledge and the conditions under which government is legitimate.",
    "Second Treatise of Government · §57, excerpt",
  ],
];
const entries: [number, string, string, string, string, string][] = [
  [
    2680,
    "Such as thy thoughts and ordinary cogitations are, such will thy mind be in time.",
    "1.3 2.4 3.4 3.7 8.8",
    "A single thought can pass unnoticed. The ones we rehearse become familiar ways of seeing.",
    "Write down a recurring thought and try a fairer version of it.",
    "Which thought have you been practicing lately?",
  ],
  [
    2944,
    "Trust thyself: every heart vibrates to that iron string.",
    "1.7 2.2 2.6 4.1",
    "Emerson asks us to listen to our own judgment before the room fills with other voices.",
    "Record your first considered view before asking for advice.",
    "Where do you already know what you want?",
  ],
  [
    58585,
    "Work is love made visible.",
    "4.5 7.1 8.6 11.2",
    "Care becomes visible through the small details of what we make for others.",
    "Choose one task and improve it for the person who receives it.",
    "Who benefits from your quietest work?",
  ],
  [
    148,
    "Let all your things have their places; let each part of your business have its time.",
    "4.6 9.5 11.7 2.5",
    "A place for each task can spare you a dozen small decisions.",
    "Reserve the first half hour tomorrow for one important task.",
    "What deserves a regular place on your calendar?",
  ],
  [
    1342,
    "Till this moment, I never knew myself.",
    "2.2 3.6 7.5 11.3",
    "Elizabeth Bennet recognizes how pride shaped her reading of another person.",
    "Revisit one first impression in light of newer evidence.",
    "Who have you been too quick to judge?",
  ],
  [
    5000,
    "Experience does not err; only your judgments err by expecting from her what is not in her power.",
    "6.1 6.6 5.7 9.6 3.6 1.6",
    "An observation and our interpretation of it can be surprisingly far apart.",
    "Make two columns for what happened and what you inferred.",
    "What other explanation fits the same facts?",
  ],
  [
    1661,
    "It is a capital mistake to theorise before one has data.",
    "5.4 6.1 9.2 4.4 3.6",
    "Holmes warns Watson how easily a favorite theory can bend the evidence.",
    "Before a decision, seek one fact that could change your mind.",
    "What evidence are you missing?",
  ],
  [
    23,
    "From that moment, I understood the pathway from slavery to freedom.",
    "10.4 10.8 5.2 11.9",
    "Douglass recalls realizing why his enslaver opposed his learning to read. Literacy gave him a means to resist.",
    "Find a local literacy program and learn what barriers its readers face.",
    "Who controls access to knowledge in your community?",
  ],
  [
    7164,
    "Where the mind is without fear and the head is held high",
    "5.2 8.1 10.4 11.3",
    "Tagore opens a prayer for a country where people can think and speak freely.",
    "Make room for a hesitant voice in your next discussion.",
    "What would you ask if you felt completely safe?",
  ],
  [
    174,
    "Nowadays people know the price of everything and the value of nothing.",
    "11.1 4.8 1.4 7.7",
    "Lord Henry’s quip invites us to question the habit of measuring worth in money.",
    "Describe the value of a recent purchase without mentioning its price.",
    "What do you value that nobody can sell you?",
  ],
  [
    205,
    "Simplify, simplify.",
    "2.4 9.3 11.7",
    "Thoreau sees a life crowded with details as a threat to attention.",
    "Remove one low-value commitment from this week.",
    "What would you notice with an extra hour?",
  ],
  [
    84,
    "nothing contributes so much to tranquillise the mind as a steady purpose—a point on which the soul may fix its intellectual eye.",
    "1.8 2.4 8.6 6.6",
    "Walton takes comfort in his expedition’s purpose. His story also asks when focus becomes obsession.",
    "Name one goal and one limit you will honor while pursuing it.",
    "What steadies you when circumstances change?",
  ],
  [
    132,
    "If you know the enemy and know yourself, you need not fear the result of a hundred battles.",
    "9.1 9.4 4.4 10.1",
    "The passage pairs outward research with an honest inventory of your limits.",
    "Before a negotiation, list what each side needs.",
    "Which of your own assumptions have you overlooked?",
  ],
  [
    7370,
    "where there is no law, there is no freedom",
    "10.3 10.4 1.4 7.7",
    "Locke argues that rules can protect people from the arbitrary will of others.",
    "Examine a shared rule and identify whose freedom it protects.",
    "What makes a rule fair?",
  ],
  [
    2680,
    "The best kind of revenge is, not to become like unto them.",
    "1.3 7.8 8.3 3.3",
    "The conduct of someone who hurts us can quietly set the standard for our reply.",
    "Wait before replying to a harsh message. Reread your answer in a calmer moment.",
    "What response would reflect your own values?",
  ],
  [
    58585,
    "Your friend is your needs answered.",
    "7.2 3.9 8.2",
    "Gibran describes a friendship sustained by mutual care.",
    "Thank a friend for a specific way they have helped you.",
    "When did a friend last understand what you needed?",
  ],
  [
    58585,
    "It is when you give of yourself that you truly give.",
    "7.9 8.4 2.8",
    "Attention takes time, a resource that cannot be returned.",
    "Give someone ten minutes of undivided attention.",
    "Who could use your presence today?",
  ],
  [
    148,
    "Lose no time; be always employ'd in something useful; cut off all unnecessary actions.",
    "2.5 4.9 11.7 9.5",
    "Franklin treats subtraction as a tool for useful work. Rest can be useful too.",
    "Stop doing one routine task long enough to test its value.",
    "Which part of your day runs on habit alone?",
  ],
  [
    2944,
    "Nothing is at last sacred but the integrity of your own mind.",
    "1.5 2.6 5.4 4.2",
    "Emerson asks what remains when approval and conviction part ways.",
    "State a disagreement gently and give your reasons.",
    "What belief would you keep even in an empty room?",
  ],
  [
    1342,
    "Pride relates more to our opinion of ourselves; vanity to what we would have others think of us.",
    "3.1 7.7 2.2 11.3",
    "Mary Bennet distinguishes our self-image from the image we present to others.",
    "Do something worthwhile today without announcing it.",
    "Would you still choose this if nobody knew?",
  ],
];
export function seed(db: DatabaseSync) {
  const insert = (sql: string, ...args: (number | string)[]) =>
    Number(db.prepare("INSERT INTO " + sql).run(...args).lastInsertRowid);
  const topics: Record<string, number> = {};
  const taxonomy: string[][] = JSON.parse(
    readFileSync("taxonomy.json", "utf8"),
  );
  taxonomy.forEach(([name, ...subs], i) => {
    const c = insert(
      "categories(name,description,art,position) VALUES(?,?,?,?)",
      name,
      descriptions[i],
      "/" + (i + 1) + ".webp",
      i + 1,
    );
    subs.forEach(
      (s, j) =>
        (topics[c + "." + (j + 1)] = insert(
          "subcategories(name,category) VALUES(?,?)",
          s,
          c,
        )),
    );
  });
  const authors: Record<number, number> = {};
  for (const [id, name, period, country, job, bio] of works) {
    const slug = name.replaceAll(" ", "_"),
      pic = "/" + slug + ".webp";
    authors[id] = insert(
      "authors(name,bio,period,country,profession,reference,portrait) VALUES(?,?,?,?,?,?,?)",
      name,
      bio,
      period,
      country,
      job,
      "https://en.wikipedia.org/wiki/" + slug,
      existsSync("public" + pic) ? pic : "",
    );
  }
  for (const [book, body, tags, explanation, practice, question] of entries) {
    const q = insert(
      "quotations(author,body,source,url,explanation,practice,question) VALUES(?,?,?,?,?,?,?)",
      authors[book],
      body,
      works.find((x) => x[0] === book)![6],
      "https://www.gutenberg.org/ebooks/" + book,
      explanation,
      practice,
      question,
    );
    for (const tag of tags.split(" ")) {
      db.prepare("INSERT OR IGNORE INTO quotation_categories VALUES(?,?)").run(
        q,
        parseInt(tag),
      );
      insert("quotation_topics VALUES(?,?)", q, topics[tag]);
    }
  }
}
