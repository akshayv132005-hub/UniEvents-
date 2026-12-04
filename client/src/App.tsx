import { ReactNode, useContext, useEffect, useMemo, useState } from "react"
import Login from "./Login"
import Register from "./Register"
import { HOME_FOR_ROLE, Role, Session, api, clearSession, loadSession, saveSession } from "./api"
import AdminDashboard from "./dashboard/AdminDashboard"
import ClubDashboard from "./dashboard/ClubDashboard"
import { DashKind, NAV, ROLE_LABEL } from "./dashboard/DashboardLayout"
import StudentDashboard from "./dashboard/StudentDashboard"
import { AuthContext, Button, Icon, IconName, Logo, Navigate, QRCode, Toaster, toast } from "./ui"

type Route = "home" | "explore" | "categories" | "about" | "event" | "booking" | "login" | "signup" | "student"

const photos = {
  students:
    "https://images.unsplash.com/photo-1529156069898-49953e39b3ac?auto=format&fit=crop&w=1400&q=85",
  workshop:
    "https://images.unsplash.com/photo-1531482615713-2afd69097998?auto=format&fit=crop&w=900&q=80",
  culture:
    "https://images.unsplash.com/photo-1663471984093-5925e87e72d5?auto=format&fit=crop&w=900&q=80",
  cricket:
    "https://images.unsplash.com/photo-1745180267166-71548e92f7ec?auto=format&fit=crop&w=900&q=80",
  lecture:
    "https://images.unsplash.com/photo-1758270704524-596810e891b5?auto=format&fit=crop&w=900&q=80",
  tech: "https://images.unsplash.com/photo-1517048676732-d65bc937f952?auto=format&fit=crop&w=900&q=80",
  music:
    "https://images.unsplash.com/photo-1506157786151-b8491531f063?auto=format&fit=crop&w=900&q=80",
}

const events = [
  {
    id: 1,
    title: "Campus Innovation Summit 2025",
    category: "Workshops",
    date: "12 Sep 2025",
    time: "9:00 AM",
    venue: "Main Auditorium, University of Colombo",
    price: "LKR 1,500",
    image: photos.workshop,
    seats: 28,
  },
  {
    id: 2,
    title: "Future Campus Walk",
    category: "Student Clubs",
    date: "18 Sep 2025",
    time: "3:30 PM",
    venue: "University of Moratuwa",
    price: "Free",
    image: photos.students,
    seats: 42,
  },
  {
    id: 3,
    title: "Rhythms of Campus",
    category: "Cultural",
    date: "21 Sep 2025",
    time: "6:00 PM",
    venue: "Nelum Pokuna Open Air",
    price: "LKR 2,000",
    image: photos.culture,
    seats: 16,
  },
  {
    id: 4,
    title: "Inter-University Cricket Cup",
    category: "Sports",
    date: "27 Sep 2025",
    time: "8:30 AM",
    venue: "University Grounds, Peradeniya",
    price: "LKR 500",
    image: photos.cricket,
    seats: 84,
  },
  {
    id: 5,
    title: "AI for Tomorrow Seminar",
    category: "Seminars",
    date: "03 Oct 2025",
    time: "10:00 AM",
    venue: "Faculty of Computing, SLIIT",
    price: "LKR 750",
    image: photos.lecture,
    seats: 31,
  },
  {
    id: 6,
    title: "Battle of the Bands",
    category: "Competitions",
    date: "08 Oct 2025",
    time: "5:00 PM",
    venue: "NIBM Green, Colombo 07",
    price: "LKR 1,200",
    image: photos.music,
    seats: 22,
  },
]

const categories = [
  [
    "Workshops",
    "Build practical skills with industry experts.",
    photos.workshop,
  ],
  [
    "Seminars",
    "Ideas, research and conversations that matter.",
    photos.lecture,
  ],
  [
    "Competitions",
    "Challenge yourself and represent your campus.",
    photos.tech,
  ],
  [
    "Cultural",
    "Celebrate the colour and creativity of campus life.",
    photos.culture,
  ],
  [
    "Sports",
    "Cheer, compete and connect through university sport.",
    photos.cricket,
  ],
  [
    "Student Clubs",
    "Find your people and grow your community.",
    photos.students,
  ],
]

function Header({
  route,
  navigate,
}: {
  route: Route
  navigate: Navigate
}) {
  const [open, setOpen] = useState(false)
  const { session, logout } = useContext(AuthContext)
  const links: [string, Route][] = [
    ["Home", "home"],
    ["Explore Events", "explore"],
    ["Categories", "categories"],
    ["About Us", "about"],
  ]
  return (
    <header className="site-header">
      <div className="nav-shell">
        <Logo navigate={navigate} />
        <button
          className="mobile-menu"
          onClick={() => setOpen(!open)}
          aria-label="Toggle navigation"
        >
          <Icon name="menu" />
        </button>
        <nav className={open ? "nav-links open" : "nav-links"}>
          {links.map(([label, target]) => (
            <button
              key={target}
              className={route === target ? "active" : ""}
              onClick={() => {
                navigate(target)
                setOpen(false)
              }}
            >
              {label}
            </button>
          ))}
          <button
            className={
              route === "student" ? "active mobile-only" : "mobile-only"
            }
            onClick={() => navigate("student/bookings")}
          >
            My Bookings
          </button>
        </nav>
        <div className="nav-actions">
          {session ? (
            <div className="nav-user">
              <span title={session.user.email}>Hi, {session.user.name.split(" ")[0]}</span>
              <button className="nav-logout" onClick={logout}>
                Log out
              </button>
            </div>
          ) : (
            <button className="nav-login" onClick={() => navigate("login")}>
              Log in
            </button>
          )}
          <button
            className="notification"
            onClick={() => navigate("student")}
            aria-label="Notifications"
          >
            <Icon name="bell" size={17} />
            <span />
          </button>
        </div>
      </div>
    </header>
  )
}

function Footer({ navigate }: { navigate: Navigate }) {
  return (
    <footer className="footer">
      <div className="footer-shell">
        <div>
          <Logo navigate={navigate} />
          <p>
            Your campus. Your events.
            <br />A student-first event experience across Sri Lanka.
          </p>
        </div>
        <div className="footer-links">
          <button onClick={() => navigate("about")}>About</button>
          <button onClick={() => navigate("explore")}>Explore</button>
          <button onClick={() => navigate("categories")}>Categories</button>
          <button onClick={() => navigate("club")}>Organizer Access</button>
          <button onClick={() => navigate("super")}>Admin</button>
        </div>
        <p className="copyright">© 2025 UniEvent Hub · Privacy & terms</p>
      </div>
    </footer>
  )
}

function Page({
  route,
  navigate,
  children,
  bare = false,
}: {
  route: Route
  navigate: Navigate
  children: ReactNode
  bare?: boolean
}) {
  return (
    <div className="app">
      {!bare && <Header route={route} navigate={navigate} />}
      <main>{children}</main>
      {!bare && <Footer navigate={navigate} />}
    </div>
  )
}

function SectionHeading({
  eyebrow,
  title,
  text,
  centered = false,
}: {
  eyebrow?: string
  title: string
  text?: string
  centered?: boolean
}) {
  return (
    <div className={`section-heading${centered ? " centered" : ""}`}>
      {eyebrow && <span className="eyebrow">{eyebrow}</span>}
      <h2>{title}</h2>
      {text && <p>{text}</p>}
    </div>
  )
}

function EventCard({
  event,
  navigate,
}: {
  event: typeof events[number]
  navigate: Navigate
}) {
  return (
    <article className="event-card">
      <div className="event-image">
        <img src={event.image} alt="" />
        <span>{event.category}</span>
      </div>
      <div className="event-body">
        <h3>{event.title}</h3>
        <div className="event-meta">
          <span>
            <Icon name="calendar" size={15} />
            {event.date} · {event.time}
          </span>
          <span>
            <Icon name="pin" size={15} />
            {event.venue}
          </span>
        </div>
        <div className="event-price">
          <div>
            <small>From</small>
            <strong>{event.price}</strong>
          </div>
          <small>{event.seats} spots left</small>
        </div>
        <div className="card-actions">
          <Button variant="secondary" onClick={() => navigate("event")}>
            View details
          </Button>
          <Button onClick={() => navigate("booking")}>Register now</Button>
        </div>
      </div>
    </article>
  )
}

function Home({ navigate }: { navigate: Navigate }) {
  return (
    <Page route="home" navigate={navigate}>
      <section className="hero">
        <div className="hero-inner">
          <div className="hero-copy">
            <span className="eyebrow">One campus community</span>
            <h1>Discover what’s happening across Sri Lanka’s universities.</h1>
            <p>
              Explore workshops, competitions, cultural nights and more—all in
              one student-first event hub.
            </p>
            <div className="hero-actions">
              <Button onClick={() => navigate("explore")}>
                Explore events
              </Button>
              <Button variant="secondary" onClick={() => navigate("signup")}>
                Create student account
              </Button>
            </div>
            <div className="hero-trust">
              <div>
                <strong>50+</strong>
                <span>University clubs</span>
              </div>
              <div>
                <strong>120+</strong>
                <span>Events this term</span>
              </div>
              <div>
                <strong>8,000+</strong>
                <span>Students connected</span>
              </div>
            </div>
          </div>
          <div className="hero-visual">
            <img
              src={photos.students}
              alt="University students enjoying campus life"
            />
            <div className="floating-event">
              <span className="date-tile">
                <strong>21</strong>SEP
              </span>
              <div>
                <strong>Rhythms of Campus</strong>
                <small>
                  <Icon name="pin" size={13} /> Colombo · 6:00 PM
                </small>
              </div>
            </div>
          </div>
        </div>
      </section>
      <section className="section">
        <div className="shell">
          <div className="heading-row">
            <SectionHeading
              eyebrow="Featured this week"
              title="Events worth showing up for"
              text="Hand-picked experiences from university clubs across the island."
            />
            <Button variant="ghost" onClick={() => navigate("explore")}>
              View all events →
            </Button>
          </div>
          <div className="event-grid three">
            {events.slice(0, 3).map((e) => (
              <EventCard key={e.id} event={e} navigate={navigate} />
            ))}
          </div>
        </div>
      </section>
      <section className="section tint">
        <div className="shell">
          <SectionHeading
            centered
            eyebrow="Find your community"
            title="Explore by category"
            text="Whatever you’re into, there’s a campus experience waiting."
          />
          <div className="category-strip">
            {categories.slice(0, 6).map(([name], i) => (
              <button
                key={name}
                onClick={() => {
                  sessionStorage.setItem("category", name)
                  navigate("explore")
                }}
              >
                <span>
                  <Icon
                    name={
                      ([
                        "plus",
                        "user",
                        "chart",
                        "ticket",
                        "calendar",
                        "users",
                      ] as IconName[])[i]
                    }
                  />
                </span>
                <strong>{name}</strong>
                <small>Explore events</small>
              </button>
            ))}
          </div>
        </div>
      </section>
      <section className="section">
        <div className="shell about-split">
          <img
            src={photos.lecture}
            alt="Students attending a university lecture"
          />
          <div>
            <SectionHeading
              eyebrow="About UniEvent Hub"
              title="One place for the moments that shape campus life."
              text="We help students discover meaningful experiences and give university clubs simple tools to bring those experiences to life."
            />
            <ul className="check-list">
              <li>
                <Icon name="check" />
                Verified university communities
              </li>
              <li>
                <Icon name="check" />
                Simple registrations and digital tickets
              </li>
              <li>
                <Icon name="check" />
                Built for Sri Lankan campus life
              </li>
            </ul>
            <Button variant="secondary" onClick={() => navigate("about")}>
              Learn about us
            </Button>
          </div>
        </div>
      </section>
    </Page>
  )
}

function Explore({ navigate }: { navigate: Navigate }) {
  const initialCategory = sessionStorage.getItem("category") || "All categories"
  const [category, setCategory] = useState(initialCategory)
  const [query, setQuery] = useState("")
  const [freeOnly, setFreeOnly] = useState(false)
  const filtered = useMemo(
    () =>
      events.filter(
        (e) =>
          (category === "All categories" || e.category === category) &&
          (!freeOnly || e.price === "Free") &&
          e.title.toLowerCase().includes(query.toLowerCase()),
      ),
    [category, freeOnly, query],
  )
  return (
    <Page route="explore" navigate={navigate}>
      <section className="explore-head">
        <div className="shell">
          <span className="eyebrow">Explore events</span>
          <h1>Find your next campus experience</h1>
          <p>
            Discover events created by university clubs and communities across
            Sri Lanka.
          </p>
          <div className="search-box">
            <Icon name="search" />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search by event, university or location"
            />
            <Button>Search</Button>
          </div>
        </div>
      </section>
      <section className="section compact">
        <div className="shell explore-layout">
          <aside className="filters">
            <div className="filter-head">
              <h3>Refine your search</h3>
              <button
                onClick={() => {
                  setCategory("All categories")
                  setFreeOnly(false)
                }}
              >
                Clear
              </button>
            </div>
            <label>
              Category
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
              >
                <option>All categories</option>
                {categories.map((c) => (
                  <option key={c[0]}>{c[0]}</option>
                ))}
              </select>
            </label>
            <label>
              Date
              <select>
                <option>Any date</option>
                <option>This week</option>
                <option>This month</option>
              </select>
            </label>
            <label>
              Location
              <select>
                <option>All locations</option>
                <option>Colombo</option>
                <option>Kandy</option>
                <option>Moratuwa</option>
              </select>
            </label>
            <label className="check-row">
              <input
                type="checkbox"
                checked={freeOnly}
                onChange={(e) => setFreeOnly(e.target.checked)}
              />{" "}
              Free events only
            </label>
            <Button full>Apply filters</Button>
          </aside>
          <div className="results">
            <div className="results-head">
              <div>
                <strong>{filtered.length} events found</strong>
                <span>Showing upcoming university events</span>
              </div>
              <select aria-label="Sort events">
                <option>Recommended</option>
                <option>Soonest first</option>
                <option>Price: low to high</option>
              </select>
            </div>
            <div className="event-grid">
              {filtered.map((e) => (
                <EventCard key={e.id} event={e} navigate={navigate} />
              ))}
            </div>
            {filtered.length === 0 && (
              <div className="empty">
                <Icon name="search" size={30} />
                <h3>No events found</h3>
                <p>Try changing your search or filters.</p>
              </div>
            )}
          </div>
        </div>
      </section>
    </Page>
  )
}

function Categories({ navigate }: { navigate: Navigate }) {
  return (
    <Page route="categories" navigate={navigate}>
      <section className="page-hero">
        <div className="shell">
          <span className="eyebrow">Browse your way</span>
          <h1>There’s something for every student.</h1>
          <p>
            From skill-building workshops to unforgettable cultural nights, find
            events that feel like you.
          </p>
        </div>
      </section>
      <section className="section">
        <div className="shell category-grid">
          {categories.map(([name, description, image]) => (
            <article className="category-card" key={name}>
              <img src={image} alt="" />
              <div>
                <span>{name}</span>
                <h2>{name}</h2>
                <p>{description}</p>
                <Button
                  variant="secondary"
                  onClick={() => {
                    sessionStorage.setItem("category", name)
                    navigate("explore")
                  }}
                >
                  Explore {name.toLowerCase()}
                </Button>
              </div>
            </article>
          ))}
        </div>
      </section>
    </Page>
  )
}

function About({ navigate }: { navigate: Navigate }) {
  return (
    <Page route="about" navigate={navigate}>
      <section className="page-hero">
        <div className="shell">
          <span className="eyebrow">About us</span>
          <h1>Making campus life easier to discover.</h1>
          <p>
            UniEvent Hub connects students with the experiences, people and
            communities that make university memorable.
          </p>
        </div>
      </section>
      <section className="section">
        <div className="shell about-split">
          <img
            src={photos.students}
            alt="A connected group of university students"
          />
          <div>
            <SectionHeading
              eyebrow="Our purpose"
              title="The campus connection layer."
              text="Great university experiences should never be hidden in scattered posts and group chats. We bring events into one trusted, accessible place."
            />
            <p>
              Students can discover, register and keep every ticket handy.
              Student clubs can publish events, understand attendance and reach
              the right campus communities.
            </p>
          </div>
        </div>
      </section>
      <section className="section tint">
        <div className="shell">
          <SectionHeading
            centered
            eyebrow="How it works"
            title="From discovery to the door in three steps"
          />
          <div className="steps">
            {[
              [
                "01",
                "Discover",
                "Explore verified events by interest, campus or date.",
              ],
              ["02", "Register", "Choose your ticket and reserve your place."],
              [
                "03",
                "Show up",
                "Use your secure QR ticket at the event entrance.",
              ],
            ].map(([n, t, d]) => (
              <article key={n}>
                <span>{n}</span>
                <h3>{t}</h3>
                <p>{d}</p>
              </article>
            ))}
          </div>
        </div>
      </section>
      <section className="section">
        <div className="shell benefits">
          <div>
            <SectionHeading
              eyebrow="For students"
              title="More of campus, less searching."
            />
            <p>
              One account, trusted event details, simple bookings and tickets
              always within reach.
            </p>
          </div>
          <div>
            <SectionHeading
              eyebrow="For student clubs"
              title="Tools that help great ideas grow."
            />
            <p>
              Publish confidently, manage registrations, track attendance and
              learn from every event.
            </p>
          </div>
        </div>
      </section>
    </Page>
  )
}

function EventDetails({ navigate }: { navigate: Navigate }) {
  const event = events[0]
  return (
    <Page route="event" navigate={navigate}>
      <section className="section compact">
        <div className="shell">
          <button className="back" onClick={() => history.back()}>
            <Icon name="arrow" />
            Back to events
          </button>
          <div className="detail-banner">
            <img
              src={event.image}
              alt="Students collaborating at the Campus Innovation Summit"
            />
            <span>{event.category}</span>
          </div>
          <div className="detail-layout">
            <article className="detail-copy">
              <span className="eyebrow">
                University of Colombo Innovation Club
              </span>
              <h1>{event.title}</h1>
              <p className="lead">
                A full-day gathering for students who want to turn meaningful
                ideas into real-world impact.
              </p>
              <h2>About this event</h2>
              <p>
                Meet student founders, industry mentors and creators from
                universities across Sri Lanka. The day includes hands-on
                workshops, practical panels and a campus innovation showcase.
              </p>
              <h2>What to expect</h2>
              <ul className="check-list">
                <li>
                  <Icon name="check" />
                  Three practical innovation workshops
                </li>
                <li>
                  <Icon name="check" />
                  Student startup showcase and networking
                </li>
                <li>
                  <Icon name="check" />
                  Lunch and event materials included
                </li>
              </ul>
              <div className="organizer-card">
                <div className="avatar">UC</div>
                <div>
                  <small>Organized by</small>
                  <strong>UoC Innovation Club</strong>
                  <span>Verified university organizer</span>
                </div>
                <Button variant="secondary">View profile</Button>
              </div>
            </article>
            <aside className="booking-card">
              <h3>Event details</h3>
              <div className="detail-row">
                <Icon name="calendar" />
                <div>
                  <small>Date</small>
                  <strong>Friday, 12 September 2025</strong>
                </div>
              </div>
              <div className="detail-row">
                <Icon name="clock" />
                <div>
                  <small>Time</small>
                  <strong>9:00 AM – 4:30 PM</strong>
                </div>
              </div>
              <div className="detail-row">
                <Icon name="pin" />
                <div>
                  <small>Venue</small>
                  <strong>Main Auditorium, University of Colombo</strong>
                </div>
              </div>
              <hr />
              <div className="ticket-option">
                <div>
                  <strong>Student pass</strong>
                  <small>Includes all sessions & lunch</small>
                </div>
                <strong>LKR 1,500</strong>
              </div>
              <div className="availability">
                <span>
                  <i style={{ width: "72%" }} />
                </span>
                <small>28 of 120 tickets remaining</small>
              </div>
              <p className="deadline">
                Registration closes 10 September, 11:59 PM
              </p>
              <Button full onClick={() => navigate("booking")}>
                Register now
              </Button>
              <button className="text-link" onClick={() => navigate("explore")}>
                Back to Explore Events
              </button>
            </aside>
          </div>
        </div>
      </section>
    </Page>
  )
}

function Booking({ navigate }: { navigate: Navigate }) {
  const [qty, setQty] = useState(1)
  const [pay, setPay] = useState("now")
  const [confirmed, setConfirmed] = useState(false)
  if (confirmed)
    return (
      <Page route="booking" navigate={navigate}>
        <section className="confirmation section">
          <div className="confirmation-card">
            <span className="success-icon">
              <Icon name="check" size={28} />
            </span>
            <span className="eyebrow">Booking confirmed</span>
            <h1>You’re going to the Innovation Summit.</h1>
            <p>
              Your booking is confirmed. A copy of this demo ticket has been
              added to your student dashboard.
            </p>
            <div className="ticket-preview">
              <div>
                <small>BOOKING ID</small>
                <strong>UEH-250912-084</strong>
                <small>FRI · 12 SEP · 9:00 AM</small>
              </div>
              <QRCode />
            </div>
            <div className="notice">
              Payment status:{" "}
              <strong>
                {pay === "now" ? "Demo payment approved" : "Pay at venue"}
              </strong>
              . No real payment was processed.
            </div>
            <div className="button-row">
              <Button onClick={() => navigate("ticket")}>
                View full ticket
              </Button>
              <Button variant="secondary" onClick={() => navigate("student")}>
                Go to dashboard
              </Button>
            </div>
          </div>
        </section>
      </Page>
    )
  return (
    <Page route="booking" navigate={navigate}>
      <section className="section compact">
        <div className="shell">
          <button className="back" onClick={() => history.back()}>
            <Icon name="arrow" />
            Back
          </button>
          <div className="booking-layout">
            <div>
              <SectionHeading
                eyebrow="Secure your place"
                title="Complete your booking"
                text="Choose your ticket and review the booking before confirming."
              />
              <article className="booking-event">
                <img src={events[0].image} alt="" />
                <div>
                  <span>Campus Innovation Summit 2025</span>
                  <small>
                    <Icon name="calendar" size={14} />
                    12 Sep 2025 · 9:00 AM
                  </small>
                  <small>
                    <Icon name="pin" size={14} />
                    University of Colombo
                  </small>
                </div>
              </article>
              <div className="selection-card">
                <h3>Select tickets</h3>
                <div className="ticket-select">
                  <div>
                    <strong>Student pass</strong>
                    <small>LKR 1,500 each</small>
                  </div>
                  <div className="stepper">
                    <button onClick={() => setQty(Math.max(1, qty - 1))}>
                      −
                    </button>
                    <strong>{qty}</strong>
                    <button onClick={() => setQty(Math.min(4, qty + 1))}>
                      +
                    </button>
                  </div>
                </div>
                <h3>Payment preference</h3>
                <label
                  className={`pay-option${pay === "now" ? " selected" : ""}`}
                >
                  <input
                    type="radio"
                    name="pay"
                    checked={pay === "now"}
                    onChange={() => setPay("now")}
                  />
                  <div>
                    <strong>Pay now</strong>
                    <small>Prototype checkout—no charge will be made</small>
                  </div>
                </label>
                <label
                  className={`pay-option${pay === "later" ? " selected" : ""}`}
                >
                  <input
                    type="radio"
                    name="pay"
                    checked={pay === "later"}
                    onChange={() => setPay("later")}
                  />
                  <div>
                    <strong>Pay at venue</strong>
                    <small>Reserve now and pay before entry</small>
                  </div>
                </label>
              </div>
            </div>
            <aside className="summary-card">
              <h3>Booking summary</h3>
              <div>
                <span>Student pass × {qty}</span>
                <strong>LKR {(1500 * qty).toLocaleString()}</strong>
              </div>
              <div>
                <span>Service fee</span>
                <strong>LKR 0</strong>
              </div>
              <hr />
              <div className="total">
                <span>Total</span>
                <strong>LKR {(1500 * qty).toLocaleString()}</strong>
              </div>
              <Button full onClick={() => setConfirmed(true)}>
                {pay === "now" ? "Confirm demo payment" : "Confirm booking"}
              </Button>
              <p>
                <Icon name="check" size={14} /> This is a prototype. No real
                payment will be processed.
              </p>
            </aside>
          </div>
        </div>
      </section>
    </Page>
  )
}

// ---------- hash routing: #/route or #/dashboard/sub-view ----------

const PUBLIC_ROUTES = ["home", "explore", "categories", "about", "event", "booking", "login", "signup"] as const
const DASHBOARDS: Record<DashKind, Role> = { student: "student", club: "club_admin", super: "super_admin" }
// Old Figma routes that now live inside a dashboard.
const ALIASES: Record<string, string> = { ticket: "student/tickets", profile: "student/profile", editor: "club/create" }

function readHash() {
  const [path] = window.location.hash.replace(/^#\/?/, "").split("?")
  const [base = "", sub = ""] = path.split("/")
  return { base, sub }
}

const isDashboard = (base: string): base is DashKind => base in DASHBOARDS

// Where the current URL should send this visitor instead, or null if it can be shown.
function redirectFor(base: string, sub: string, session: Session | null): { to: string; message?: string; kind?: "info" | "error" } | null {
  if (ALIASES[base]) return { to: ALIASES[base] }
  if (!isDashboard(base)) return null
  if (!session) return { to: "login", message: "Please log in to open your dashboard.", kind: "info" }
  const own = HOME_FOR_ROLE[session.user.role]
  if (DASHBOARDS[base] !== session.user.role)
    return { to: own, message: `That page is for ${ROLE_LABEL[DASHBOARDS[base]]}s. We've taken you to your own dashboard.`, kind: "error" }
  if (!NAV[base].some((n) => n.sub === sub)) return { to: base } // unknown sub-view
  return null
}

export default function App() {
  const [location, setLocation] = useState(readHash)
  useEffect(() => {
    const onHash = () => {
      setLocation(readHash())
      window.scrollTo(0, 0)
    }
    window.addEventListener("hashchange", onHash)
    return () => window.removeEventListener("hashchange", onHash)
  }, [])
  const navigate = (next: string) => {
    if (window.location.hash === `#/${next}`) window.scrollTo(0, 0)
    else window.location.hash = `/${next}`
  }

  const [session, setSession] = useState<Session | null>(loadSession)
  const handleLogin = (next: Session, remember: boolean) => {
    saveSession(next, remember)
    setSession(next)
    navigate(HOME_FOR_ROLE[next.user.role]) // student -> student, club_admin -> club, super_admin -> super
  }
  const logout = () => {
    clearSession()
    // Update the route in the same render as the session, so the guard never sees
    // "logged out on a dashboard" and redirects to the login page.
    window.location.hash = "/home"
    setLocation(readHash())
    setSession(null)
  }
  // On load, check the stored token is still valid (it expires after 1 day).
  useEffect(() => {
    if (!session) return
    api.me(session.token).catch((err) => {
      if (err.status === 401) {
        clearSession()
        setSession(null)
      }
    })
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  // Role guard (client side). replace() keeps the blocked URL out of history, so Back never loops.
  const { base, sub } = location
  const redirect = redirectFor(base, sub, session)
  useEffect(() => {
    if (!redirect) return
    if (redirect.message) toast(redirect.message, redirect.kind)
    window.location.replace(`#/${redirect.to}`)
  }, [redirect?.to, redirect?.message])

  let page: ReactNode = null
  if (redirect) page = null
  else if (base === "student") page = <StudentDashboard sub={sub} navigate={navigate} />
  else if (base === "club") page = <ClubDashboard sub={sub} navigate={navigate} />
  else if (base === "super") page = <AdminDashboard sub={sub} navigate={navigate} />
  else {
    const route: Route = (PUBLIC_ROUTES as readonly string[]).includes(base) ? (base as Route) : "home"
    const pages: Record<(typeof PUBLIC_ROUTES)[number], ReactNode> = {
      home: <Home navigate={navigate} />,
      explore: <Explore navigate={navigate} />,
      categories: <Categories navigate={navigate} />,
      about: <About navigate={navigate} />,
      event: <EventDetails navigate={navigate} />,
      booking: <Booking navigate={navigate} />,
      login: (
        <Page route="login" navigate={navigate}>
          <Login navigate={navigate} onLogin={handleLogin} />
        </Page>
      ),
      signup: (
        <Page route="signup" navigate={navigate}>
          <Register navigate={navigate} />
        </Page>
      ),
    }
    page = pages[route as (typeof PUBLIC_ROUTES)[number]]
  }

  return (
    <AuthContext.Provider value={{ session, logout }}>
      {page}
      <Toaster />
    </AuthContext.Provider>
  )
}
