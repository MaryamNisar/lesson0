import { mobile, navigate, pagesBase, publicUrl } from "./platform.ts";
import React, {
  useEffect,
  useState,
  useContext,
  useRef,
  lazy,
  Suspense,
} from "react";
import {
  ArrowRight,
  ArrowLeft,
  ArrowUpRight,
  BookOpen,
  Bookmark,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Search,
  Sun,
  Moon,
  Shuffle,
  Menu,
  X,
  Share2,
  FolderPlus,
  PenLine,
  Compass,
  Feather,
  Download,
  Copy,
  Trash2,
  Sunrise,
  Sparkles,
  Lightbulb,
  Users,
  MessageCircleQuestion,
} from "lucide-react";
import { motion, MotionConfig } from "framer-motion";
import {
  dayIndex,
  type Catalog,
  type Library as Shelf,
  type Quote,
  type Author,
  type Category,
} from "./types.ts";
import { request } from "./api.ts";
import Admin from "./Admin.tsx";
const Scene = lazy(() => import("./Scene.tsx"));
const Context = React.createContext<{
  d: Catalog;
  l: Shelf;
  author: (q: Quote) => Author;
  save: (
    action: string,
    q?: number,
    id?: number,
    value?: string,
  ) => Promise<boolean>;
  panel: (name: string, q?: Quote) => void;
  random: (exclude?: number) => Quote;
  notify: (s: string) => void;
}>(null!);
const useSite = () => useContext(Context);
const empty: Shelf = {
  favorites: [],
  reflections: [],
  collections: [],
  history: [],
};
const route = (q: Quote) => "/wisdom/" + q.id;
function Header({ path }: { path: string }) {
  const { panel, random, d } = useSite();
  const [menu, setMenu] = useState(""),
    [dark, setDark] = useState(false);
  useEffect(() => {
    setDark(document.documentElement.dataset.theme === "dark");
    function close(e: Event) {
      if (!e.composedPath().includes(document.querySelector("header")!))
        setMenu("");
    }
    function key(e: KeyboardEvent) {
      if (e.key === "Escape") setMenu("");
    }
    document.addEventListener("click", close);
    document.addEventListener("keydown", key);
    return () => {
      document.removeEventListener("click", close);
      document.removeEventListener("keydown", key);
    };
  }, []);
  const links = [
    ["/", "Home"],
    ["/categories", "Categories"],
    ["/authors", "Great Minds"],
    ["/library", "My Library"],
  ];
  return (
    <header>
      <div className="wrap bar">
        <a href={publicUrl("/")} className="brand">
          <img src={publicUrl("/mark.svg")} alt="" />
          Life Lesson Zero
        </a>
        <nav className={menu === "mobile" ? "visibleNav" : ""}>
          {links.map(([url, label]) => (
            <div className="relative" key={url}>
              {url === "/categories" ? (
                <>
                  <button
                    className={
                      "catButton " + (path.startsWith(url) ? "active" : "")
                    }
                    aria-expanded={menu === "cats"}
                    onClick={() =>
                      innerWidth < 960
                        ? navigate(url)
                        : setMenu(menu === "cats" ? "" : "cats")
                    }
                  >
                    {label}
                    <ChevronDown size={14} />
                  </button>
                  {menu === "cats" && (
                    <div className="drop">
                      <a href={publicUrl(url)}>
                        All categories <ArrowRight size={16} />
                      </a>
                      {d.categories.map((c) => (
                        <a key={c.id} href={publicUrl(url + "/" + c.id)}>
                          {c.name}
                        </a>
                      ))}
                    </div>
                  )}
                </>
              ) : (
                <a
                  href={publicUrl(url)}
                  className={
                    path === url || path.startsWith(url + "/") ? "active" : ""
                  }
                >
                  {label}
                </a>
              )}
            </div>
          ))}
          <button className="mobile" onClick={() => navigate(route(random()))}>
            <Shuffle /> Random Wisdom
          </button>
        </nav>
        <div className="actions">
          <button
            aria-label="Search"
            onClick={() => {
              setMenu("");
              panel("Search");
            }}
          >
            <Search />
          </button>
          <button
            aria-label={dark ? "Light theme" : "Dark theme"}
            onClick={() => {
              const t = dark ? "light" : "dark";
              document.documentElement.dataset.theme = t;
              setDark(!dark);
              try {
                localStorage.theme = t;
              } catch {}
            }}
          >
            {dark ? <Sun /> : <Moon />}
          </button>
          <i />
          <button
            className="btn primary"
            onClick={() => navigate(route(random()))}
          >
            <Shuffle size={18} />
            Random Wisdom
          </button>
          <button
            aria-expanded={menu === "mobile"}
            aria-label="Menu"
            className="mobile"
            onClick={() => setMenu(menu ? "" : "mobile")}
          >
            {menu ? <X /> : <Menu />}
          </button>
        </div>
      </div>
    </header>
  );
}
class Fallback extends React.Component<{ children: React.ReactNode }> {
  state = { broken: false };
  static getDerivedStateFromError() {
    return { broken: true };
  }
  render() {
    return this.state.broken ? null : this.props.children;
  }
}
function HeroArt() {
  const { random, author } = useSite();
  const el = useRef<HTMLDivElement>(null);
  const [open, setOpen] = useState<Quote>(),
    [live, setLive] = useState(false);
  useEffect(() => {
    const m = matchMedia(
      "(min-width: 900px) and (prefers-reduced-motion: no-preference) and (hover:hover)",
    );
    let inView = false;
    function update() {
      setLive(inView && m.matches && !!window.WebGL2RenderingContext);
    }
    const io = new IntersectionObserver(([entry]) => {
      inView = entry.isIntersecting;
      update();
    });
    io.observe(el.current!);
    m.addEventListener("change", update);
    return () => {
      io.disconnect();
      m.removeEventListener("change", update);
    };
  }, []);
  return (
    <div
      className={"art " + (open ? "reading" : "")}
      ref={el}
      onPointerMove={tilt}
      onPointerLeave={reset}
    >
      <button
        className="still"
        aria-label={open ? "Close book" : "Open the book for a quotation"}
        onClick={() => setOpen(open ? undefined : random())}
      >
        <img
          width="1536"
          height="1024"
          src={publicUrl("/books.webp")}
          fetchPriority="high"
          alt="An open book and a golden armillary sphere among olive branches"
        />
        {live && (
          <Fallback>
            <Suspense fallback={null}>
              <div className="canvas">
                <Scene open={!!open} />
              </div>
            </Suspense>
          </Fallback>
        )}
      </button>
      {open && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="floating"
        >
          <button
            aria-label="Close quotation"
            onClick={() => setOpen(undefined)}
          >
            <X size={18} />
          </button>
          <a href={publicUrl(route(open))}>
            “{open.body}”
            <small>
              {author(open).name} <ArrowUpRight size={16} />
            </small>
          </a>
          <button onClick={() => setOpen(random(open.id))}>
            <Shuffle size={16} /> Another thought
          </button>
        </motion.div>
      )}
    </div>
  );
}
function tilt(e: React.PointerEvent<HTMLElement>) {
  if (e.pointerType !== "mouse") return;
  const r = e.currentTarget.getBoundingClientRect(),
    s = e.currentTarget.style;
  s.setProperty("--ry", ((e.clientX - r.x) / r.width - 0.5) * 6 + "deg");
  s.setProperty("--rx", ((e.clientY - r.y) / r.height - 0.5) * -6 + "deg");
}
function reset(e: React.PointerEvent<HTMLElement>) {
  e.currentTarget.style.removeProperty("--rx");
  e.currentTarget.style.removeProperty("--ry");
}
function QuoteTools({ q, full = false }: { q: Quote; full?: boolean }) {
  const { l, save, panel } = useSite(),
    saved = l.favorites.includes(q.id);
  return (
    <div className="tools">
      <button
        aria-label={saved ? "Unsave" : "Save"}
        aria-pressed={saved}
        onClick={() => save(saved ? "unsave" : "save", q.id)}
      >
        <Bookmark fill={saved ? "currentColor" : "none"} />
        {full && (saved ? "Saved" : "Save")}
      </button>
      <button aria-label="Share" onClick={() => panel("Share wisdom", q)}>
        <Share2 />
        {full && "Share"}
      </button>
      {full && (
        <>
          <button onClick={() => panel("Collections", q)}>
            <FolderPlus />
            Collect
          </button>
          <button onClick={() => panel("Reflection journal", q)}>
            <PenLine />
            Reflect
          </button>
        </>
      )}
    </div>
  );
}
function By({ q }: { q: Quote }) {
  const { author } = useSite();
  return (
    <a className="by" href={publicUrl("/authors/" + q.author)}>
      {author(q).name}
    </a>
  );
}
function Daily({ today }: { today: Quote }) {
  const { d, random } = useSite();
  const [q, set] = useState(today);
  const next = (n: number) =>
    set(
      d.quotations[
        (d.quotations.indexOf(q) + n + d.quotations.length) %
          d.quotations.length
      ],
    );
  return (
    <section
      id="daily"
      className="daily"
      onPointerMove={tilt}
      onPointerLeave={reset}
    >
      <div className="landscape" />
      <div className="stars" />
      <div className="dailyHead">
        <div className="over">
          <Sunrise size={21} />
          {q === today ? "Daily Wisdom" : "More Wisdom"}
        </div>
        <QuoteTools q={q} />
      </div>
      <div className="dailyBody">
        <button
          className="circle"
          aria-label="Previous wisdom"
          onClick={() => next(-1)}
        >
          <ChevronLeft />
        </button>
        <motion.div
          key={q.id}
          initial={false}
          animate={{ opacity: 1 }}
          aria-live="polite"
        >
          <a href={publicUrl(route(q))}>
            <blockquote>“{q.body}”</blockquote>
          </a>
          <By q={q} />
        </motion.div>
        <button
          className="circle"
          aria-label="Next wisdom"
          onClick={() => next(1)}
        >
          <ChevronRight />
        </button>
      </div>
      <div className="center">
        <a href={publicUrl(route(q))}>
          Read lesson <ArrowRight size={17} />
        </a>
        <button onClick={() => set(random(q.id))}>
          <Shuffle size={17} /> Random
        </button>
      </div>
    </section>
  );
}
function Home({ today }: { today: Quote }) {
  const { d, author } = useSite(),
    day = dayIndex(d.today),
    week = d.quotations[Math.floor(day / 7) % d.quotations.length],
    a = d.authors[day % d.authors.length];
  const truth = d.quotations.find((q) => q.id === 10) || week,
    lesson = d.quotations.find((q) => q.id === 15) || week;
  return (
    <>
      <section className="hero">
        <div className="intro">
          <div className="over">
            <span className="rule" />
            Life Lesson Zero
          </div>
          <h1>
            A Little Wisdom
            <br />
            Can Change Your
            <br />
            <em>
              Perspective.
              <svg viewBox="0 0 340 17" preserveAspectRatio="none">
                <path fill="currentColor" d="M1 14Q122 -9 339 10Q164 1 4 17Z" />
              </svg>
            </em>
          </h1>
          <p>
            Explore timeless wisdom, discover meaningful thoughts, and learn
            lessons from great minds across generations.
          </p>
          <div className="heroBtns">
            <a href={publicUrl("/wisdom")} className="btn primary">
              <BookOpen />
              Explore Wisdom
            </a>
            <a href={publicUrl(route(today))} className="btn">
              <Sun />
              Today’s Lesson
            </a>
          </div>
        </div>
        <HeroArt />
      </section>
      <Daily today={today} />
      <section className="blockSpace">
        <div className="line">
          <h2>Explore by category</h2>
          <a href={publicUrl("/categories")}>
            All categories <ArrowRight />
          </a>
        </div>
        <Categories items={d.categories.slice(0, 3)} />
      </section>
      <section className="blockSpace">
        <h2>Pause and reflect</h2>
        <div className="gridCards">
          {(
            [
              [Sparkles, "Wisdom of the Week", week.body, route(week)],
              [Users, "Author of the Day", a.name, "/authors/" + a.id],
              [
                MessageCircleQuestion,
                "One Question a Day",
                today.question,
                route(today) + "#reflection",
              ],
              [Compass, "The Uncomfortable Truth", truth.body, route(truth)],
              [
                Lightbulb,
                "Lessons Nobody Taught You",
                lesson.practice,
                route(lesson),
              ],
              [
                Feather,
                "Personal Reflection Journal",
                "Revisit your thoughts or start a new entry.",
                "/library?tab=Journal",
              ],
            ] as const
          ).map(([Icon, name, body, url]) => (
            <a key={name} href={publicUrl(url)} className="card">
              <strong>
                <Icon />
                {name}
              </strong>
              <p>{body}</p>
            </a>
          ))}
        </div>
      </section>
    </>
  );
}
function Categories({ items }: { items: Category[] }) {
  return (
    <div className="gridCards">
      {items.map((c) => (
        <motion.a
          key={c.id}
          href={publicUrl("/categories/" + c.id)}
          className="tile"
          whileInView={{ y: 0 }}
          viewport={{ once: true }}
          initial={{ y: 8 }}
        >
          <img src={publicUrl(c.art)} loading="lazy" alt="" />
          <h3>
            {c.name}
            <ArrowUpRight />
          </h3>
          <p>{c.description}</p>
        </motion.a>
      ))}
    </div>
  );
}
function Cards({ items }: { items: Quote[] }) {
  return items.length ? (
    <div className="gridCards">
      {items.map((q) => (
        <article
          className="card"
          key={q.id}
          onPointerMove={tilt}
          onPointerLeave={reset}
        >
          <a href={publicUrl(route(q))}>“{q.body}”</a>
          <div className="line">
            <By q={q} />
            <QuoteTools q={q} />
          </div>
        </article>
      ))}
    </div>
  ) : (
    <p className="empty">No quotations here yet.</p>
  );
}
function Portrait({ a }: { a: Author }) {
  return a.portrait ? (
    <img className="portrait" src={publicUrl(a.portrait)} alt={a.name} />
  ) : (
    <span className="portrait">
      {a.name
        .split(" ")
        .map((n) => n[0])
        .slice(0, 2)}
    </span>
  );
}
function People({ items }: { items: Author[] }) {
  return (
    <div className="people">
      {items.map((a) => (
        <a key={a.id} href={publicUrl("/authors/" + a.id)}>
          <Portrait a={a} />
          <div>
            {a.name}
            <small>{a.profession}</small>
          </div>
        </a>
      ))}
    </div>
  );
}
function Tags({ items }: { items: Category[] }) {
  return (
    <div className="row">
      {items.map((c) => (
        <a key={c.id} className="pill" href={publicUrl("/categories/" + c.id)}>
          {c.name}
        </a>
      ))}
    </div>
  );
}
function Browse({ c }: { c?: Category }) {
  const { d, author } = useSite();
  const base = d.quotations.filter((q) => !c || q.categories.includes(c.id)),
    authors = d.authors.filter((a) => base.some((q) => q.author === a.id));
  const [term, T] = useState(""),
    [writer, W] = useState(""),
    [sort, S] = useState("Featured"),
    [sub, U] = useState(""),
    [page, P] = useState(0),
    [date, D] = useState("");
  const popular = [...base].sort((a, b) => b.popularity - a.popularity);
  const list = (
    sort === "Popular"
      ? popular
      : sort === "Newest"
        ? [...base].reverse()
        : base
  ).filter(
    (q) =>
      (!sub || q.topics.includes(+sub)) &&
      (!date || q.created.startsWith(date)) &&
      (!writer || q.author === +writer) &&
      [q.body, q.source, author(q).name, q.explanation]
        .join(" ")
        .toLowerCase()
        .includes(term.trim().toLowerCase()),
  );
  const featured = base[0];
  return (
    <>
      {c ? (
        <>
          <div className="banner">
            <img src={publicUrl(c.art)} alt="" />
            <div>
              <a href={publicUrl("/categories")}>
                <ArrowLeft size={16} /> All categories
              </a>
              <h1>{c.name}</h1>
              <p>{c.description}</p>
            </div>
          </div>
          {featured && (
            <div className="feature">
              <div className="over">Featured wisdom</div>
              <a href={publicUrl(route(featured))}>“{featured.body}”</a>
              <By q={featured} />
            </div>
          )}
        </>
      ) : (
        <>
          <h1>Explore Wisdom</h1>
          <a href={publicUrl("/categories")}>
            Browse categories <ArrowRight />
          </a>
        </>
      )}
      <div className="filters" onChange={() => P(0)}>
        <label className="input">
          <Search />
          <input
            aria-label="Search quotations"
            placeholder="Search quotations"
            value={term}
            onChange={(e) => T(e.target.value)}
          />
        </label>
        <select
          aria-label="Author"
          value={writer}
          onChange={(e) => W(e.target.value)}
        >
          <option value="">All authors</option>
          {authors.map((a) => (
            <option key={a.id} value={a.id}>
              {a.name}
            </option>
          ))}
        </select>
        <select
          aria-label="Subcategory"
          value={sub}
          onChange={(e) => U(e.target.value)}
        >
          <option value="">All subcategories</option>
          {d.subcategories
            .filter((s) => !c || s.category === c.id)
            .map((s) => (
              <option key={s.id} value={s.id}>
                {s.name}
              </option>
            ))}
        </select>
        <select
          aria-label="Sort"
          value={sort}
          onChange={(e) => S(e.target.value)}
        >
          {["Featured", "Popular", "Newest", "Oldest"].map((s) => (
            <option key={s}>{s}</option>
          ))}
        </select>
        <input
          type="date"
          aria-label="Date added"
          title="Date added"
          value={date}
          onChange={(e) => D(e.target.value)}
        />
        <button
          onClick={() => {
            T("");
            W("");
            S("Featured");
            U("");
            D("");
            P(0);
          }}
        >
          Reset
        </button>
      </div>
      <h3>
        {list.length} quotation{list.length !== 1 ? "s" : ""}
      </h3>
      <Cards items={list.slice(page * 6, page * 6 + 6)} />
      {list.length > 6 && (
        <div className="center">
          <button disabled={!page} onClick={() => P(page - 1)}>
            <ChevronLeft />
            Previous
          </button>
          {page + 1} / {Math.ceil(list.length / 6)}
          <button
            disabled={(page + 1) * 6 >= list.length}
            onClick={() => P(page + 1)}
          >
            Next
            <ChevronRight />
          </button>
        </div>
      )}
      {c && !!base.length && (
        <>
          <h2>Popular authors in this category</h2>
          <People
            items={authors.sort(
              (a, b) =>
                popular.findIndex((q) => q.author === a.id) -
                popular.findIndex((q) => q.author === b.id),
            )}
          />
          <h2>Popular quotations</h2>
          <Cards items={popular.slice(0, 3)} />
        </>
      )}
    </>
  );
}
function Profile({ a }: { a: Author }) {
  const { d } = useSite(),
    items = d.quotations.filter((q) => q.author === a.id);
  return (
    <>
      <a href={publicUrl("/authors")}>
        <ArrowLeft /> Great Minds
      </a>
      <div className="profile">
        <Portrait a={a} />
        <div>
          <h1>{a.name}</h1>
          <b>
            {a.period} · {a.country} · {a.profession}
          </b>
          <p>{a.bio}</p>
          <a href={publicUrl(a.reference)}>
            Biography and references <ArrowUpRight />
          </a>
        </div>
      </div>
      <Tags
        items={d.categories.filter((c) =>
          items.some((q) => q.categories.includes(c.id)),
        )}
      />
      <h2>Quotations</h2>
      <Cards items={items} />
      <h3>Sources</h3>
      {[...new Set(items.map((q) => q.source))].map((s) => (
        <div key={s}>
          <a href={publicUrl(items.find((q) => q.source === s)!.url)}>
            {s} <ArrowUpRight size={16} />
          </a>
        </div>
      ))}
    </>
  );
}
function Lesson({ q, today }: { q: Quote; today: Quote }) {
  const { d, author, save, panel, random } = useSite();
  useEffect(() => {
    void save("read", q.id);
  }, [q.id]);
  const i = d.quotations.indexOf(q),
    n = d.quotations.length;
  return (
    <div className="lesson">
      <div className="line">
        <a href={publicUrl("/wisdom")}>
          <ArrowLeft /> Explore Wisdom
        </a>
        <button onClick={() => navigate(route(random()))}>
          <Shuffle />
          Random
        </button>
      </div>
      <div className="feature">
        <div className="over">
          <Sunrise />
          {q === today ? "Today’s Lesson" : "Life Lesson Zero"}
        </div>
        <h1>“{q.body}”</h1>
        <a className="authorLink" href={publicUrl("/authors/" + q.author)}>
          <Portrait a={author(q)} />
          {author(q).name}
          <ArrowUpRight size={16} />
        </a>
        <QuoteTools q={q} full />
      </div>
      <Tags items={d.categories.filter((c) => q.categories.includes(c.id))} />
      <h3>Behind the words</h3>
      <p>{q.explanation}</p>
      <h3>Put it into practice</h3>
      <p>{q.practice}</p>
      <h3 id="reflection">A question for reflection</h3>
      <p>{q.question}</p>
      <button
        className="btn primary"
        onClick={() => panel("Reflection journal", q)}
      >
        <Feather />
        Write a reflection
      </button>
      <p>
        <a href={publicUrl(q.url)}>
          Source · {q.source}
          <ArrowUpRight size={16} />
        </a>
      </p>
      <div className="line">
        <a href={publicUrl(route(d.quotations[(i + n - 1) % n]))}>
          <ChevronLeft /> Previous
        </a>
        <a href={publicUrl(route(d.quotations[(i + 1) % n]))}>
          Next <ChevronRight />
        </a>
      </div>
    </div>
  );
}
function Journal({ q }: { q: Quote }) {
  const { save, notify } = useSite(),
    [note, N] = useState("");
  return (
    <form
      onSubmit={async (e) => {
        e.preventDefault();
        if (await save("write", q.id, 0, note)) {
          N("");
          notify("Reflection saved to My Library");
        }
      }}
    >
      <p>{q.question}</p>
      <textarea
        required
        value={note}
        maxLength={5000}
        aria-label="Your reflection"
        onChange={(e) => N(e.target.value)}
        placeholder="Write your thoughts…"
      />
      <button className="btn primary">Save reflection</button>
    </form>
  );
}
function Collections({ q }: { q?: Quote }) {
  const { save, l, d } = useSite(),
    [name, N] = useState("");
  return (
    <>
      <form
        className="row"
        onSubmit={async (e) => {
          e.preventDefault();
          if (await save("create", 0, 0, name)) N("");
        }}
      >
        <input
          aria-label="New collection"
          required
          value={name}
          onChange={(e) => N(e.target.value)}
          placeholder="New collection"
        />
        <button className="btn primary">Create</button>
      </form>
      {l.collections.map((c) =>
        q ? (
          <button
            className="pill"
            key={c.id}
            onClick={() =>
              save(c.items.includes(q.id) ? "remove" : "collect", q.id, c.id)
            }
          >
            {c.items.includes(q.id) ? "✓ " : "+ "}
            {c.name}
          </button>
        ) : (
          <section key={c.id}>
            <div className="line">
              <h3>{c.name}</h3>
              <button
                aria-label="Delete collection"
                onClick={() =>
                  confirm("Delete this collection?") && save("delete", 0, c.id)
                }
              >
                <Trash2 />
              </button>
            </div>
            <Cards items={d.quotations.filter((q) => c.items.includes(q.id))} />
          </section>
        ),
      )}
    </>
  );
}
function MyLibrary({ today }: { today: Quote }) {
  const { l, d, save } = useSite(),
    [tab, T] = useState("Favorites");
  useEffect(() => {
    if (location.search === "?tab=Journal") T("Journal");
  }, []);
  const find = (id: number) => d.quotations.find((q) => q.id === id)!;
  return (
    <>
      <h1>My Library</h1>
      <p>
        {pagesBase
          ? "Saved in this browser only. Clearing site data removes your library."
          : mobile
            ? "Saved on this device. Removing the app or clearing its data can erase your library."
            : "Your library is linked to this browser. Clearing cookies will remove your access."}
      </p>
      <div className="row tabs">
        {["Favorites", "Collections", "Journal", "History"].map((s) => (
          <button
            key={s}
            className={"pill " + (tab === s ? "primary" : "")}
            onClick={() => T(s)}
          >
            {s}
          </button>
        ))}
      </div>
      {tab === "Journal" ? (
        <>
          <h3>One Question a Day</h3>
          <Journal q={today} />
          {l.reflections.map((r) => (
            <article key={r.id} className="feature">
              <div className="line">
                <a href={publicUrl("/wisdom/" + r.quotation)}>
                  {find(r.quotation)?.question}
                </a>
                <button
                  aria-label="Delete entry"
                  onClick={() =>
                    confirm("Delete this entry?") && save("erase", 0, r.id)
                  }
                >
                  <Trash2 />
                </button>
              </div>
              <p className="whitespace-pre-wrap">{r.body}</p>
              <small>{r.created} UTC</small>
            </article>
          ))}
        </>
      ) : tab === "Collections" ? (
        <Collections />
      ) : (
        <Cards
          items={(tab === "Favorites" ? l.favorites : l.history)
            .map(find)
            .filter(Boolean)}
        />
      )}
    </>
  );
}
function SearchPanel() {
  const { d } = useSite(),
    [s, S] = useState("");
  const match = (t: string) => t.toLowerCase().includes(s.trim().toLowerCase());
  const hits = [
    ...d.categories
      .filter((c) => match(c.name))
      .map((c) => ["/categories/" + c.id, c.name]),
    ...d.authors
      .filter((a) => match(a.name))
      .map((a) => ["/authors/" + a.id, a.name]),
    ...d.quotations.filter((q) => match(q.body)).map((q) => [route(q), q.body]),
  ];
  return (
    <>
      <input
        autoFocus
        type="search"
        value={s}
        placeholder="Quotes, authors and categories"
        aria-label="Search library"
        onChange={(e) => S(e.target.value)}
      />
      <div className="hits">
        {s.trim() ? (
          hits.length ? (
            hits.map(([href, name]) => (
              <a key={href} href={publicUrl(href)}>
                {name}
                <ArrowUpRight />
              </a>
            ))
          ) : (
            "No results found."
          )
        ) : (
          <a href={publicUrl("/wisdom")}>
            Explore all wisdom <ArrowRight />
          </a>
        )}
      </div>
    </>
  );
}
function shareImage(q: Quote, name: string) {
  const canvas = document.createElement("canvas"),
    ctx = canvas.getContext("2d")!;
  canvas.width = 1080;
  ctx.font = '52px "Source", Georgia';
  const lines = [""];
  for (const word of ("“" + q.body + "”").split(" ")) {
    const last = lines.length - 1,
      combined = (lines[last] + " " + word).trim();
    if (ctx.measureText(combined).width > 850) lines.push(word);
    else lines[last] = combined;
  }
  canvas.height = Math.max(1080, lines.length * 76 + 500);
  const h = canvas.height;
  ctx.fillStyle = "#073b30";
  ctx.fillRect(0, 0, 1080, h);
  ctx.strokeStyle = "#daba79";
  ctx.strokeRect(40, 40, 1000, h - 80);
  ctx.fillStyle = "#eaca89";
  ctx.textAlign = "center";
  ctx.font = "30px sans-serif";
  ctx.fillText("✦   LIFE LESSON ZERO   ✦", 540, 160);
  ctx.font = '52px "Source", Georgia';
  ctx.fillStyle = "#fff9ee";
  lines.forEach((s, i) =>
    ctx.fillText(s, 540, h / 2 + (i - lines.length / 2) * 76, 860),
  );
  ctx.fillStyle = "#eaca89";
  ctx.font = "italic 42px Georgia";
  ctx.fillText(name, 540, h - 190, 850);
  if (mobile)
    return mobile.share("“" + q.body + "” — " + name, canvas.toDataURL());
  const a = document.createElement("a");
  a.href = canvas.toDataURL();
  a.download = "life-lesson-zero.png";
  a.click();
}
function Dialog({
  name,
  q,
  close,
}: {
  name: string;
  q: Quote;
  close: () => void;
}) {
  const ref = useRef<HTMLDialogElement>(null),
    { author, notify } = useSite();
  useEffect(() => {
    ref.current?.showModal();
  }, []);
  return (
    <dialog
      ref={ref}
      onCancel={close}
      onClick={(e) => {
        if (e.target === ref.current) close();
      }}
    >
      <div>
        <div className="line">
          <h3>{name}</h3>
          <button aria-label="Close" onClick={close}>
            <X />
          </button>
        </div>
        {name === "Search" ? (
          <SearchPanel />
        ) : name === "Reflection journal" ? (
          <Journal q={q} />
        ) : name === "Collections" ? (
          <Collections q={q} />
        ) : (
          <>
            <p>
              “{q.body}” — {author(q).name}
            </p>
            <div className="row">
              <button
                className="btn"
                onClick={async () => {
                  if (mobile) {
                    try {
                      await mobile.share(
                        "“" + q.body + "” — " + author(q).name,
                      );
                    } catch {
                      notify("Sharing canceled or unavailable.");
                    }
                    return;
                  }
                  const url = location.origin + publicUrl(route(q));
                  try {
                    await navigator.clipboard.writeText(url);
                    notify("Link copied");
                  } catch {
                    prompt("Copy this link", url);
                  }
                }}
              >
                {mobile ? (
                  <>
                    <Share2 /> Share quote
                  </>
                ) : (
                  <>
                    <Copy /> Copy link
                  </>
                )}
              </button>
              <button
                className="btn primary"
                onClick={async () => {
                  try {
                    await shareImage(q, author(q).name);
                  } catch {
                    notify("Image sharing canceled or unavailable.");
                  }
                }}
              >
                <Download />
                {mobile ? "Share image" : "Save image"}
              </button>
            </div>
          </>
        )}
        <div id="dialogStatus" role="status" />
      </div>
    </dialog>
  );
}
export function App({
  data,
  path,
  handoff = false,
}: {
  data: Catalog;
  path: string;
  handoff?: boolean;
}) {
  const [d, update] = useState(data),
    [l, L] = useState(empty),
    [modal, M] = useState<{ name: string; q?: Quote }>(),
    [message, set] = useState(""),
    timer = useRef<number>(0);
  const [, , num] = path.split("/"),
    id = Number(num);
  const today =
    d.quotations.find(
      (q) => q.id === d.daily_wisdom.find((x) => x.date === d.today)?.quotation,
    ) || d.quotations[dayIndex(d.today) % d.quotations.length];
  function notify(s: string) {
    clearTimeout(timer.current);
    set(s);
    const status = document.querySelector("#dialogStatus");
    if (status) status.textContent = s;
    timer.current = window.setTimeout(() => {
      set("");
      if (status) status.textContent = "";
    }, 3200);
  }
  const queue = useRef(Promise.resolve());
  function load(body?: unknown) {
    let ok = false;
    queue.current = queue.current.then(async () => {
      try {
        L(await request("library", body));
        ok = true;
      } catch {
        notify(
          "Could not update your library. Check your connection or try another name.",
        );
      }
    });
    return queue.current.then(() => ok);
  }
  useEffect(() => {
    void load();
  }, []);
  const content =
    path === "/" ? (
      <Home today={today} />
    ) : path === "/categories" ? (
      <>
        <h1>Categories</h1>
        <Categories items={d.categories} />
      </>
    ) : path.startsWith("/categories/") ? (
      <Browse c={d.categories.find((c) => c.id === id)} />
    ) : path === "/authors" ? (
      <>
        <h1>Great Minds</h1>
        <People items={d.authors} />
      </>
    ) : path.startsWith("/authors/") ? (
      <Profile a={d.authors.find((a) => a.id === id)!} />
    ) : path === "/wisdom" ? (
      <Browse />
    ) : path.startsWith("/wisdom/") ? (
      <Lesson q={d.quotations.find((q) => q.id === id)!} today={today} />
    ) : path === "/library" ? (
      <MyLibrary today={today} />
    ) : path === "/admin" && !mobile ? (
      <Admin d={d} update={update} />
    ) : (
      <>
        <h1>Page not found</h1>
        <a href={publicUrl("/")}>Return home</a>
      </>
    );
  return (
    <Context.Provider
      value={{
        d,
        l,
        notify,
        panel: (name, q) => M({ name, q }),
        author: (q) => d.authors.find((a) => a.id === q.author)!,
        random: (exclude = id) => {
          const items = d.quotations.filter((q) => q.id !== exclude);
          return items[Math.floor(Math.random() * items.length)] || today;
        },
        save: (action, q, id, value) => load({ action, q, id, value }),
      }}
    >
      <MotionConfig reducedMotion="user">
        <a className="skip" href="#main">
          Skip to content
        </a>
        <Header path={path} />
        <main id="main" className={"wrap " + (path === "/" ? "" : "page")}>
          {content}
        </main>
        <footer className="wrap line">
          <a href={publicUrl("/")} className="brand">
            <img src={publicUrl("/mark.svg")} alt="" />
            Life Lesson Zero
          </a>
          <div className="row">
            {handoff && (
              <>
                <a href={publicUrl("/implementation.txt")}>
                  Implementation report
                </a>
                <a href={publicUrl("/life-lesson-zero.zip")} download>
                  Download source
                </a>
              </>
            )}
            <a href={publicUrl("/portrait-sources.txt")}>Portrait credits</a>
            {!pagesBase && <a href={publicUrl("/admin")}>Admin</a>}
          </div>
        </footer>
        {modal && (
          <Dialog
            name={modal.name}
            q={modal.q || today}
            close={() => M(undefined)}
          />
        )}
        {message && !modal && (
          <div className="toast" role="status">
            {message}
          </div>
        )}
      </MotionConfig>
    </Context.Provider>
  );
}
