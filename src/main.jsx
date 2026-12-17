
import React, { useEffect, useState } from "react";
import { createRoot } from "react-dom/client";
import "./styles.css";

// ========================================
// D Deepzz - SERVICES
// ========================================

const services = [
  {
    number: "01",
    title: "AI Automation",
    desc: "Stop losing hours to repeat work. Build connected workflows that move tasks forward with less manual effort.",
    tags: ["Workflow design", "Time savings", "System integration"]
  },
  {
    number: "02",
    title: "AI Agents",
    desc: "Give capable work to a focused AI teammate—while people stay in control of the decisions that matter.",
    tags: ["Intelligent assistants", "Tool access", "Human oversight"]
  },
  {
    number: "03",
    title: "Chatbots",
    desc: "Turn every conversation into a useful next step: faster answers, stronger leads and timely human escalation.",
    tags: ["Customer conversations", "Lead capture", "Smart escalation"]
  },
  {
    number: "04",
    title: "Web Development",
    desc: "Create digital experiences that are easy to trust, easy to use and built to turn attention into action.",
    tags: ["Responsive builds", "Web applications", "Conversion-focused UX"]
  },
  {
    number: "05",
    title: "QMS",
    desc: "Make quality visible, records traceable and corrective action follow-through clear across every team.",
    tags: ["Quality workflows", "Document control", "Audit readiness"]
  },
  {
    number: "06",
    title: "Production Planning",
    desc: "See constraints, priorities and delivery risk sooner—before schedule pressure becomes a customer problem.",
    tags: ["Capacity planning", "Live dashboards", "Progress tracking"]
  }
];

// ========================================
// CONFIGURATION
// ========================================

// Leave empty if frontend and backend use
// the same domain.
//
// For separate hosting, add VITE_API_URL
// to your frontend environment.

const API_BASE_URL = (
  import.meta.env.VITE_API_URL || ""
).replace(/\/+$/, "");

const INITIAL_FORM = {
  name: "",
  email: "",
  company: "",
  service: "AI Automation",
  budget: "",
  message: "",
  companyWebsite: ""
};

const slugify = (value) =>
  value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");

const serviceDetails = {
  "AI Automation": {
    intro: "Remove repetitive work from your business with reliable automations designed around your existing tools and team.",
    promise: "Turn a manual, repetitive workflow into a controlled system that gives your team time back.",
    includes: ["Process discovery and workflow mapping", "Task and approval automation", "CRM, email and spreadsheet integrations", "Monitoring and handover"],
    outcomes: ["Less manual work", "Fewer repetitive errors", "Faster daily operations"],
    process: ["We map one high-value workflow.", "We build and test the automation.", "We deploy, document and refine it."],
    bestFor: "Teams with repeatable admin, approval or cross-tool work.",
    firstStep: "Identify one frequent workflow and the tools involved.",
    deliverables: ["Workflow map", "Automation build", "Integration setup", "Handover guide"],
    engagement: "Discovery, focused build, user testing and handover.",
    questions: ["What happens repeatedly?", "Which tools are involved?", "Where do delays or errors occur?"],
    whyNow: "When work depends on spreadsheets, inboxes and repeated handoffs, small delays and missed steps compound quickly.",
    successSignals: ["The workflow completes consistently", "Exceptions are visible", "Teams spend less time on handoffs"],
    decisionGuide: "Start with automation when the process is frequent, reasonably stable and the desired outcome is clear."
  },
  "AI Agents": {
    intro: "Put focused AI assistants to work on repeatable business tasks while keeping people in control of important decisions.",
    promise: "Give your team an informed assistant that can prepare, route and accelerate work—without handing over critical decisions.",
    includes: ["Agent role and guardrail design", "Knowledge and tool integration", "Task routing and human review", "Usage and quality monitoring"],
    outcomes: ["Faster team response", "Consistent task execution", "More time for complex work"],
    process: ["We define the agent's responsibilities.", "We connect approved knowledge and tools.", "We test, launch and improve performance."],
    bestFor: "Teams that need structured help with research, routing or recurring tasks.",
    firstStep: "Choose one task the assistant should own and where human review is required.",
    deliverables: ["Agent role and guardrails", "Knowledge integration", "Tool workflows", "Quality dashboard"],
    engagement: "Use-case definition, approved knowledge setup, testing and launch.",
    questions: ["Which task needs an assistant?", "What knowledge can it use?", "Which decisions need approval?"],
    whyNow: "High-volume knowledge and coordination work can slow decisions even when teams have the right expertise.",
    successSignals: ["Responses are consistent", "Sources and actions are traceable", "People review only where needed"],
    decisionGuide: "An agent fits when a task has clear inputs, acceptable outcomes and defined boundaries for human review."
  },
  Chatbots: {
    intro: "Offer clear, helpful customer and employee support with chatbot journeys tailored to your questions and operations.",
    promise: "Make every conversation useful: answer faster, capture stronger leads and route complex cases to the right people.",
    includes: ["Conversation and fallback design", "Website and messaging integration", "Lead qualification flows", "Knowledge and escalation setup"],
    outcomes: ["Always-available first response", "Better lead capture", "Fewer repetitive support requests"],
    process: ["We identify priority conversations.", "We design, train and test journeys.", "We launch and monitor unanswered questions."],
    bestFor: "Businesses with repeated customer questions or lead qualification needs.",
    firstStep: "List the top questions and the teams that handle escalations.",
    deliverables: ["Conversation journeys", "Knowledge setup", "Lead qualification", "Escalation rules"],
    engagement: "Journey discovery, chatbot build, channel integration and review.",
    questions: ["What do customers ask most?", "What should happen with a lead?", "When should a person take over?"],
    whyNow: "Customers expect a useful response quickly, while teams should not spend repeat capacity answering the same questions.",
    successSignals: ["Common questions resolve quickly", "Qualified leads arrive complete", "Escalations include useful context"],
    decisionGuide: "A chatbot is most valuable when conversations follow recognizable patterns and complex cases have a clear handoff."
  },
  "Web Development": {
    intro: "Create fast, accessible websites and web applications that make a strong first impression and work for real users.",
    promise: "Create a digital experience that earns attention, makes action obvious and gives your team a platform that is easy to maintain.",
    includes: ["Responsive website development", "Custom dashboards and applications", "Content management", "Performance, SEO and accessibility"],
    outcomes: ["A consistent professional presence", "Clearer conversion journeys", "A maintainable digital platform"],
    process: ["We align content and user journeys.", "We design and build in reviewable stages.", "We test, launch and support improvements."],
    bestFor: "Organizations needing a professional web presence or a custom application.",
    firstStep: "Define the primary audience, user action and essential content.",
    deliverables: ["Responsive interface", "Application features", "Content setup", "Launch and handover"],
    engagement: "Content and journey workshops, staged build, quality checks and launch.",
    questions: ["Who is visiting?", "What action should they take?", "Which content or features are essential?"],
    whyNow: "A strong first impression matters, but so do speed, accessibility and a journey that makes the next step obvious.",
    successSignals: ["Visitors understand the offer quickly", "Key actions work on every device", "The platform is easy to maintain"],
    decisionGuide: "Choose a new or redesigned platform when your current experience creates friction for users or your team."
  },
  QMS: {
    intro: "Bring quality checks, documents and corrective actions into one clear digital process your team can use.",
    promise: "Replace scattered records and follow-ups with a visible quality system people can trust and use every day.",
    includes: ["Quality workflow digitization", "Document and record management", "Checklists and approvals", "Audit and corrective-action tracking"],
    outcomes: ["Clear accountability", "Better record visibility", "More consistent quality reviews"],
    process: ["We document current quality processes.", "We configure roles, records and workflows.", "We test with your team and roll out."],
    bestFor: "Teams managing checks, controlled documents or corrective actions.",
    firstStep: "Choose a priority process and the records it must retain.",
    deliverables: ["Digital workflows", "Controlled records", "Checklists and approvals", "Audit visibility"],
    engagement: "Process mapping, system configuration, team validation and rollout.",
    questions: ["Which process needs control?", "Who approves or reviews work?", "What records must be retained?"],
    whyNow: "When evidence is scattered across email, shared folders and personal trackers, accountability and review become harder.",
    successSignals: ["Owners and due dates are clear", "Evidence is easy to find", "Issues are closed with follow-up"],
    decisionGuide: "Digital quality works best where processes, responsibilities and required records are already understood enough to standardize."
  },
  "Production Planning": {
    intro: "Improve daily production visibility with practical planning tools for orders, resources, schedules and progress.",
    promise: "See priorities, constraints and delivery risks sooner—so decisions happen before problems reach the customer.",
    includes: ["Production and capacity planning", "Order and resource dashboards", "Schedule and progress tracking", "Reporting and exception alerts"],
    outcomes: ["Clearer priorities", "Better resource coordination", "Earlier delivery risk signals"],
    process: ["We understand your planning inputs.", "We build the workflow and dashboards.", "We validate it against real operations."],
    bestFor: "Operations teams coordinating orders, capacity, resources or schedules.",
    firstStep: "Gather current planning inputs and the main scheduling bottleneck.",
    deliverables: ["Planning workflows", "Operational dashboards", "Schedule views", "Exception reporting"],
    engagement: "Operations discovery, system build, scenario testing and team rollout.",
    questions: ["What limits capacity?", "How are priorities decided?", "Which risks need early warning?"],
    whyNow: "Planning based on fragmented updates makes it harder to see overload, missed inputs and delivery risk early.",
    successSignals: ["Priorities are visible", "Capacity constraints are understood", "Risks trigger timely action"],
    decisionGuide: "Planning tools are valuable when current decisions rely on multiple inputs and teams need one practical operating view."
  }
};

// ========================================
// REUSABLE COMPONENTS
// ========================================

function Arrow({ diagonal = false }) {
  return (
    <span className="arrow" aria-hidden="true">
      {diagonal ? "↗" : "→"}
    </span>
  );
}

function Eyebrow({ children }) {
  return (
    <div className="eyebrow">
      <span className="eyebrow-line" />
      {children}
    </div>
  );
}

function ServicePage({ service, onDiscuss, onBack, onPrevious, onNext }) {
  const details = serviceDetails[service.title];
  const [selectedQuestions, setSelectedQuestions] = useState([]);

  const toggleQuestion = (question) => {
    setSelectedQuestions((current) =>
      current.includes(question)
        ? current.filter((item) => item !== question)
        : [...current, question]
    );
  };

  const startDiscussion = () => {
    const discussion = selectedQuestions.join("\n");

    onDiscuss(discussion);
  };

  return (
    <main className="service-detail" id="service-detail">
      <section className="service-detail-hero">
        <div className="section-wrap">
          <button className="back-link" type="button" onClick={onBack}>
            <Arrow /> Back to services
          </button>
          <div className="service-detail-heading">
            <div>
              <Eyebrow>SERVICE</Eyebrow>
              <h1>{service.title}</h1>
            </div>
            <div>
              <p>{details.intro}</p>
              <strong className="service-promise">{details.promise}</strong>
            </div>
          </div>
        </div>
      </section>

      <section className="service-detail-content section-wrap">
        <div className="detail-why-now">
          <Eyebrow>WHY THIS MATTERS NOW</Eyebrow>
          <p>{details.whyNow}</p>
        </div>

        <div className="detail-deliverables">
          <Eyebrow>WHAT WE CAN BUILD</Eyebrow>
          <div>
            {details.deliverables.map((item) => <span key={item}>{item}</span>)}
          </div>
        </div>

        <div className="detail-fit">
          <div>
            <Eyebrow>BEST FIT</Eyebrow>
            <p>{details.bestFor}</p>
          </div>
          <div>
            <Eyebrow>GOOD FIRST STEP</Eyebrow>
            <p>{details.firstStep}</p>
          </div>
        </div>

        <div className="detail-discovery">
          <div>
            <Eyebrow>ENGAGEMENT</Eyebrow>
            <p>{details.engagement}</p>
          </div>
          <div>
            <Eyebrow>QUESTIONS TO UNLOCK THE RIGHT SOLUTION</Eyebrow>
            <ul>
              {details.questions.map((item) => <li key={item}>{item}</li>)}
            </ul>
          </div>
        </div>

        <div className="detail-success">
          <Eyebrow>WHAT GOOD LOOKS LIKE</Eyebrow>
          <ul>
            {details.successSignals.map((item) => <li key={item}>{item}</li>)}
          </ul>
        </div>

        <div className="detail-guide">
          <Eyebrow>IS THIS THE RIGHT FIRST MOVE?</Eyebrow>
          <p>{details.decisionGuide}</p>
        </div>

        <div className="detail-questionnaire">
          <Eyebrow>START YOUR DISCUSSION</Eyebrow>
          <p className="questionnaire-intro">
            Choose the questions you'd like us to discuss.
          </p>

          <div className="questionnaire-options">
            {details.questions.map((question) => (
              <label key={question}>
                <input
                  type="checkbox"
                  checked={selectedQuestions.includes(question)}
                  onChange={() => toggleQuestion(question)}
                />
                <span>{question}</span>
              </label>
            ))}
          </div>
          <button
            className="button button-primary questionnaire-submit"
            type="button"
            onClick={startDiscussion}
            disabled={selectedQuestions.length === 0}
          >
            Continue to discussion <Arrow diagonal />
          </button>
          {selectedQuestions.length === 0 && (
            <p className="questionnaire-helper">Choose at least one question to continue.</p>
          )}
        </div>

        <div className="detail-panel">
          <Eyebrow>WHAT'S INCLUDED</Eyebrow>
          <ul className="detail-list">
            {details.includes.map((item) => <li key={item}>{item}</li>)}
          </ul>
        </div>

        <div className="detail-panel">
          <Eyebrow>EXPECTED OUTCOMES</Eyebrow>
          <ul className="outcome-list">
            {details.outcomes.map((item) => <li key={item}><span>✓</span>{item}</li>)}
          </ul>
        </div>

        <div className="detail-process">
          <Eyebrow>HOW IT WORKS</Eyebrow>
          <div className="detail-process-grid">
            {details.process.map((item, index) => (
              <div key={item}>
                <p>{item}</p>
              </div>
            ))}
          </div>
        </div>

        <nav className="service-pagination" aria-label="Browse services">
          <button type="button" onClick={onPrevious}>
            <Arrow /> Previous service
          </button>
          <button type="button" onClick={onNext}>
            Next service <Arrow diagonal />
          </button>
        </nav>
      </section>
    </main>
  );
}

// ========================================
// MAIN APP
// ========================================

function App() {

  // ======================================
  // STATE
  // ======================================

  const [activeForm, setActiveForm] = useState("service");

  const [form, setForm] = useState({
    ...INITIAL_FORM
  });

  const [status, setStatus] = useState({
    loading: false,
    error: "",
    success: ""
  });

  const [menuOpen, setMenuOpen] = useState(false);
  const [route, setRoute] = useState(window.location.hash || "#home");
  const [openFaq, setOpenFaq] = useState(null);

  useEffect(() => {
    const handleRouteChange = () => {
      const nextRoute = window.location.hash || "#home";
      setRoute(nextRoute);

      if (!nextRoute.startsWith("#/service/")) {
        const sectionId = nextRoute.replace("#", "");
        const scrollToRouteSection = () => {
          document.getElementById(sectionId)?.scrollIntoView({
            behavior: "smooth",
            block: "start"
          });
        };

        window.requestAnimationFrame(() => {
          window.requestAnimationFrame(scrollToRouteSection);
        });
        window.setTimeout(scrollToRouteSection, 100);
      } else {
        window.scrollTo({ top: 0, behavior: "smooth" });
      }
    };

    handleRouteChange();
    window.addEventListener("hashchange", handleRouteChange);
    return () => window.removeEventListener("hashchange", handleRouteChange);
  }, []);

  const serviceSlug = route.startsWith("#/service/")
    ? route.split("/")[2]?.split("?")[0]
    : "";
  const activeService = services.find(
    (service) => slugify(service.title) === serviceSlug
  );
  const isServiceRoute = route.startsWith("#/service/");

  const navigateToService = (serviceTitle) => {
    closeMenu();
    window.location.hash = `#/service/${slugify(serviceTitle)}`;
  };

  const navigateToSection = (event, sectionId) => {
    event?.preventDefault();
    closeMenu();

    if (window.location.hash !== `#${sectionId}`) {
      window.location.hash = `#${sectionId}`;
    }

    const scrollToSection = () => {
      document.getElementById(sectionId)?.scrollIntoView({
        behavior: "smooth",
        block: "start"
      });
    };

    window.requestAnimationFrame(() => {
      window.requestAnimationFrame(scrollToSection);
    });
    window.setTimeout(scrollToSection, 100);
  };

  // ======================================
  // CLOSE MOBILE MENU
  // ======================================

  const closeMenu = () => {
    setMenuOpen(false);
  };

  // ======================================
  // SCROLL ANIMATIONS
  // ======================================

  useEffect(() => {

    const elements = document.querySelectorAll(".reveal");

    if (
      !("IntersectionObserver" in window) ||
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      elements.forEach((element) => {
        element.classList.add("is-visible");
      });

      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {

        entries.forEach((entry) => {

          if (entry.isIntersecting) {

            entry.target.classList.add("is-visible");

            observer.unobserve(entry.target);

          }

        });

      },
      {
        threshold: 0.12
      }
    );

    elements.forEach((element) => {
      observer.observe(element);
    });

    return () => observer.disconnect();

  }, [route]);

  // ======================================
  // FORM INPUTS
  // ======================================

  const update = (event) => {

    const { name, value } = event.target;

    setForm((previous) => ({
      ...previous,
      [name]: value
    }));

    if (status.error || status.success) {

      setStatus({
        loading: false,
        error: "",
        success: ""
      });

    }

  };

  // ======================================
  // SWITCH FORM
  // ======================================

  const switchForm = (type) => {

    if (status.loading) return;

    setActiveForm(type);

    setStatus({
      loading: false,
      error: "",
      success: ""
    });

  };

  // ======================================
  // FORM SUBMISSION
  // ======================================

  async function submit(event) {

    event.preventDefault();

    if (status.loading) return;

    const name = form.name.trim();
    const email = form.email.trim();
    const message = form.message.trim();

    // Check required fields

    if (!name || !email || !message) {

      setStatus({
        loading: false,
        error: "Please fill in all required fields.",
        success: ""
      });

      return;

    }

    // Check email

    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!emailPattern.test(email)) {

      setStatus({
        loading: false,
        error: "Please enter a valid email address.",
        success: ""
      });

      return;

    }

    setStatus({
      loading: true,
      error: "",
      success: ""
    });

    try {

      const response = await fetch(
        `${API_BASE_URL}/api/contact`,
        {
          method: "POST",

          headers: {
            "Content-Type": "application/json"
          },

          body: JSON.stringify({
            ...form,
            name,
            email,
            message,
            type: activeForm
          })
        }
      );

      const result = await response.json().catch(() => ({}));

      if (!response.ok) {

        throw new Error(
          result.message || "Unable to send your message."
        );

      }

      setStatus({
        loading: false,
        error: "",
        success:
          result.message ||
          "Your message has been sent successfully."
      });

      setForm({
        ...INITIAL_FORM
      });

    } catch (error) {

      setStatus({
        loading: false,
        error:
          error.message ||
          "Something went wrong. Please try again.",
        success: ""
      });

    }

  }

  // ======================================
  // SERVICE SELECTION
  // ======================================

  const chooseService = (service, discussion = "") => {

    setForm((previous) => ({
      ...previous,
      service,
      message: discussion || previous.message
    }));

    setActiveForm("service");

    setStatus({
      loading: false,
      error: "",
      success: ""
    });

    closeMenu();

    const showContact = () => {
      document.getElementById("contact")?.scrollIntoView({
        behavior: "smooth",
        block: "start"
      });
    };

    if (window.location.hash !== "#contact") {
      window.location.hash = "#contact";
      window.setTimeout(showContact, 250);
    } else {
      showContact();
    }

  };

  // ======================================
  // OPEN CUSTOMER SUPPORT
  // ======================================

  const openSupport = () => {

    if (status.loading) return;

    setActiveForm("support");

    setStatus({
      loading: false,
      error: "",
      success: ""
    });

    closeMenu();

    if (window.location.hash !== "#contact") {
      window.location.hash = "#contact";
    }

    window.setTimeout(() => {
      document.getElementById("contact")?.scrollIntoView({
        behavior: "smooth"
      });
    }, 100);

  };

  // ======================================
  // WEBSITE UI
  // ======================================

  return (
    <>

      {/* ==================================
          HEADER AND NAVIGATION
      ================================== */}

      <header className="header">

        {/* LOGO */}

        <a
          href="#home"
          className="brand"
          aria-label="D Deepzz home"
          onClick={(event) => navigateToSection(event, "home")}
        >

          <img
            src="/dlogo.png"
            alt="D Deepzz logo"
          />

          <span>D Deepzz</span>

        </a>

        {/* MOBILE MENU BUTTON */}

        <button
          className={`menu-toggle ${menuOpen ? "menu-active" : ""}`}
          type="button"
          onClick={() => setMenuOpen((previous) => !previous)}
          aria-label={menuOpen ? "Close navigation" : "Open navigation"}
          aria-expanded={menuOpen}
          aria-controls="main-navigation"
        >

          <i />
          <i />
          <i />

        </button>

        {/* NAVIGATION LINKS */}

        <nav
          id="main-navigation"
          className={`nav ${menuOpen ? "nav-open" : ""}`}
        >

          <a
            href="#home"
            onClick={(event) => navigateToSection(event, "home")}
          >
            Home
          </a>

          <a
            href="#services"
            onClick={(event) => navigateToSection(event, "services")}
          >
            Services
          </a>

          <a
            href="#approach"
            onClick={(event) => navigateToSection(event, "approach")}
          >
            Our Approach
          </a>

          <a
            href="#about"
            onClick={(event) => navigateToSection(event, "about")}
          >
            About
          </a>

          <a
            href="#faq"
            onClick={(event) => navigateToSection(event, "faq")}
          >
            FAQ
          </a>

          <a
            href="#contact"
            onClick={(event) => navigateToSection(event, "contact")}
          >
            Contact
          </a>

          <a
            href="#contact"
            className="nav-cta"
            onClick={(event) => {
              event.preventDefault();
              chooseService("Not sure yet");
            }}
          >
            Build With Us
            <Arrow diagonal />
          </a>

        </nav>

      </header>

      {/* ==================================
          MAIN CONTENT
      ================================== */}

      {activeService ? (
        <ServicePage
          service={activeService}
          onDiscuss={(discussion) => chooseService(activeService.title, discussion)}
          onBack={() => navigateToSection(null, "services")}
          onPrevious={() => {
            const index = services.findIndex((item) => item.title === activeService.title);
            const previous = services[(index - 1 + services.length) % services.length];
            navigateToService(previous.title);
          }}
          onNext={() => {
            const index = services.findIndex((item) => item.title === activeService.title);
            const next = services[(index + 1) % services.length];
            navigateToService(next.title);
          }}
        />
      ) : isServiceRoute ? (
        <main className="service-detail" id="service-detail">
          <section className="service-detail-hero">
            <div className="section-wrap">
              <button className="back-link" type="button" onClick={() => navigateToSection(null, "services")}>
                <Arrow /> Back to services
              </button>
              <div className="service-detail-heading">
                <div>
                  <Eyebrow>SERVICE NOT FOUND</Eyebrow>
                  <h1>That service isn't available.</h1>
                </div>
                <p>The link may be outdated. Browse our services or start with your project goal.</p>
              </div>
            </div>
          </section>
        </main>
      ) : (
      <main id="home">

        {/* ==================================
            HERO SECTION
        ================================== */}

        <section className="hero section-wrap">

          <div className="hero-copy">

            <Eyebrow>
              PRACTICAL TECHNOLOGY. MEASURABLE IMPACT.
            </Eyebrow>

            <h1>
              Turn complex work into{" "}
              <span className="gradient-text">
                simpler systems.
              </span>
            </h1>

            <p className="hero-lede">
              D Deepzz designs and delivers AI, software and digital workflows around the way your team actually works.
            </p>

            <div className="hero-actions">

              <a
                href="#contact"
                className="button button-primary"
              >
                Unlock Your Project
                <Arrow diagonal />
              </a>

              <a
                href="#services"
                className="text-link"
              >
                Find the Right Solution
              </a>

            </div>

          </div>

        </section>

        <section className="value-strip" aria-label="What to expect">
          <div className="section-wrap value-strip-grid">
            <div><strong>Practical</strong><span>Solutions built around real workflows</span></div>
            <div><strong>Collaborative</strong><span>Clear reviews and regular communication</span></div>
            <div><strong>Supportive</strong><span>Documentation, handover and ongoing help</span></div>
          </div>
        </section>

        {/* ==================================
            SERVICES SECTION
        ================================== */}

        <section
          className="services section-wrap"
          id="services"
        >

          <div className="section-heading reveal">

            <div>

              <Eyebrow>
                OUR SERVICES
              </Eyebrow>

              <h2>
                Solutions built to
                <br />

                <span className="muted-heading">
                  move work forward.
                </span>

              </h2>

            </div>

            <p>
              Choose a focused service, or bring us the problem—we'll help define the right technology and delivery approach.
            </p>

          </div>

          <div className="service-grid">

            {services.map((service) => (

              <article
                className="service-card reveal"
                key={service.number}
              >

                <h3>
                  {service.title}
                </h3>

                <p>
                  {service.desc}
                </p>

                <div className="tag-row">

                  {service.tags.map((tag) => (

                    <span key={tag}>
                      {tag}
                    </span>

                  ))}

                </div>

                <button
                  className="service-link"
                  type="button"
                  onClick={() => navigateToService(service.title)}
                >

                  Explore {service.title}

                  <Arrow diagonal />

                </button>

              </article>

            ))}

          </div>

        </section>

        {/* ==================================
            OUR APPROACH
        ================================== */}

        <section
          className="approach"
          id="approach"
        >

          <div className="section-wrap approach-inner">

            <div className="approach-intro reveal">

              <Eyebrow>
                HOW WE WORK
              </Eyebrow>

              <h2>
                Clear process.
                <br />

                <span className="gradient-text">
                  Shared ownership.
                </span>
              </h2>

              <p>
                From discovery to handover, we work openly and in short reviewable stages.
              </p>

              <a
                href="#contact"
                className="button button-outline"
              >
                Move Your Idea Forward

              </a>

            </div>

            <div className="steps">

              <div className="step reveal">

                <div>

                  <h3>
                    Discover What Matters
                  </h3>

                  <p>
                    We uncover the friction, goals and success measures that make a solution worth building.
                  </p>

                </div>

              </div>

              <div className="step reveal">

                <div>

                  <h3>
                    Shape a Focused Roadmap
                  </h3>

                  <p>
                    We turn your priority into a practical scope, clear milestones and a confident investment plan.
                  </p>

                </div>

              </div>

              <div className="step reveal">

                <div>

                  <h3>
                    Build, Launch and Scale
                  </h3>

                  <p>
                    We deliver, test and hand over a usable solution designed to improve after launch.
                  </p>

                </div>

              </div>

            </div>

          </div>

        </section>

        {/* ==================================
            ABOUT SECTION
        ================================== */}

        <section
          className="about section-wrap"
          id="about"
        >

          <div className="about-copy reveal">

            <Eyebrow>
              ABOUT D Deepzz
            </Eyebrow>

            <h2>
              We make technology useful by solving{" "}
              <span className="gradient-text">
                specific problems.
              </span>
            </h2>

            <p>
              D Deepzz partners with teams to turn operational friction and ambitious ideas into dependable digital solutions.
            </p>

            <p>
              Our work spans AI, web applications, automation and quality or production systems.
            </p>

            <p>
              Every engagement is shaped around usability, maintainability and outcomes—not technology for its own sake.
            </p>

            <a
              href="#contact"
              className="text-link"
            >
            Start With Your Biggest Challenge
            </a>

          </div>

        </section>

        <section className="faq section-wrap" id="faq">
          <div className="faq-heading reveal">
            <Eyebrow>COMMON QUESTIONS</Eyebrow>
            <h2>Important details, <span className="gradient-text">before we begin.</span></h2>
          </div>
          <div className="faq-grid">
            {[
              ["How does an engagement start?", "We start with a focused discovery conversation to understand the problem, users, systems and success measures."],
              ["Can you integrate our existing tools?", "Yes. We assess current systems and plan integrations around the tools and data your team already relies on."],
              ["What determines project timing?", "Scope, integrations and availability of decisions or information determine timing. We set out phases and milestones before build work begins."],
              ["What happens after launch?", "We provide the agreed handover, documentation and support package, and can continue with monitoring or improvements."]
            ].map(([question, answer]) => (
              <div className={`faq-item ${openFaq === question ? "faq-open" : ""}`} key={question}>
                <button
                  type="button"
                  id={`faq-button-${question.toLowerCase().replace(/[^a-z0-9]+/g, "-")}`}
                  aria-expanded={openFaq === question}
                  aria-controls={`faq-answer-${question.toLowerCase().replace(/[^a-z0-9]+/g, "-")}`}
                  onClick={() => setOpenFaq((current) => current === question ? null : question)}
                >
                  <span>{question}</span>
                  <b aria-hidden="true">+</b>
                </button>
                <p
                  id={`faq-answer-${question.toLowerCase().replace(/[^a-z0-9]+/g, "-")}`}
                  hidden={openFaq !== question}
                >
                  {answer}
                </p>
              </div>
            ))}
          </div>
        </section>

        {/* ==================================
            CONTACT SECTION
        ================================== */}

        <section
          className="contact-section"
          id="contact"
        >

          <div className="section-wrap contact-layout">

            {/* CONTACT INFORMATION */}

            <div className="contact-copy reveal">

              <Eyebrow>
                GET IN TOUCH
              </Eyebrow>

              <h2>
                Build what
                <br />
                comes{" "}
                <span className="gradient-text">
                  next.
                </span>
              </h2>

              <p>
                Share the challenge, goal or system you want to improve. We'll respond with a clear next step.
              </p>

              <div className="contact-detail">

                <span className="detail-label">
                  EMAIL US
                </span>

                <a href="mailto:ddeepzz000@gmail.com">

                  ddeepzz000@gmail.com

                  <Arrow diagonal />

                </a>

              </div>

              <div className="contact-detail">

                <span className="detail-label">
                  WHAT HAPPENS NEXT
                </span>

                <p>
                  We will read your message and reply
                  to the email address you provide.
                </p>

              </div>

            </div>

            {/* CONTACT FORM */}

            <div className="form-panel reveal">

              {/* FORM TABS */}

              <div
                className="form-tabs"
                role="tablist"
                aria-label="Choose enquiry type"
              >

                <button
                  type="button"
                  role="tab"
                  aria-selected={activeForm === "service"}
                  className={
                    activeForm === "service" ? "active" : ""
                  }
                  onClick={() => switchForm("service")}
                >

                  Service Request

                </button>

                <button
                  type="button"
                  role="tab"
                  aria-selected={activeForm === "support"}
                  className={
                    activeForm === "support" ? "active" : ""
                  }
                  onClick={() => switchForm("support")}
                >

                  Customer Support

                </button>

              </div>

              <form onSubmit={submit}>

                <div className="form-intro">

                  <span>
                    {activeForm === "service"
                      ? "START A PROJECT"
                      : "CUSTOMER SUPPORT"}
                  </span>

                  <p>
                    {activeForm === "service"
                      ? "Tell us a little about your project."
                      : "Tell us how we can help you."}
                  </p>

                </div>

                {/* NAME AND EMAIL */}

                <div className="form-row">

                  <label>

                    Your Name

                    <input
                      name="name"
                      type="text"
                      value={form.name}
                      onChange={update}
                      placeholder="Enter your name"
                      autoComplete="name"
                      required
                      maxLength={100}
                    />

                  </label>

                  <label>

                    Email Address

                    <input
                      name="email"
                      type="email"
                      value={form.email}
                      onChange={update}
                      placeholder="Enter your email"
                      autoComplete="email"
                      required
                      maxLength={180}
                    />

                  </label>

                </div>

                {/* COMPANY */}

                <label>

                  Company

                  <span className="optional">
                    OPTIONAL
                  </span>

                  <input
                    name="company"
                    type="text"
                    value={form.company}
                    onChange={update}
                    placeholder="Enter your company name"
                    autoComplete="organization"
                    maxLength={160}
                  />

                </label>

                {/* SERVICE REQUEST FIELDS */}

                {activeForm === "service" && (

                  <div className="form-row">

                    <label>

                      Choose a Service

                      <select
                        name="service"
                        value={form.service}
                        onChange={update}
                        required
                      >

                        {services.map((service) => (

                          <option
                            key={service.title}
                            value={service.title}
                          >
                            {service.title}
                          </option>

                        ))}

                        <option value="Not sure yet">
                          Not sure yet
                        </option>

                      </select>

                    </label>

                    <label>

                      Your Budget

                      <span className="optional">
                        OPTIONAL
                      </span>

                      <select
                        name="budget"
                        value={form.budget}
                        onChange={update}
                      >

                        <option value="">
                          Choose your budget
                        </option>

                        <option value="Under ₹25,000">
                          Under ₹25,000
                        </option>

                        <option value="₹25,000 – ₹75,000">
                          ₹25,000 – ₹75,000
                        </option>

                        <option value="₹75,000 – ₹2,00,000">
                          ₹75,000 – ₹2,00,000
                        </option>

                        <option value="₹2,00,000+">
                          ₹2,00,000+
                        </option>

                        <option value="To be discussed">
                          Not decided yet
                        </option>

                      </select>

                    </label>

                  </div>

                )}

                {/* MESSAGE */}

                <label>

                  {activeForm === "service"
                    ? "Ask a Question or Describe Your Project"
                    : "How Can We Help?"}

                  <textarea
                    name="message"
                    value={form.message}
                    onChange={update}
                    placeholder={
                      activeForm === "service"
                        ? "Ask a question or tell us what you want to build or improve..."
                        : "Write your question or explain the problem..."
                    }
                    required
                    maxLength={4000}
                    rows={5}
                  />

                </label>

                {/* HONEYPOT */}

                <div
                  className="honeypot"
                  aria-hidden="true"
                >

                  <label>

                    Leave this field empty

                    <input
                      name="companyWebsite"
                      value={form.companyWebsite}
                      onChange={update}
                      tabIndex={-1}
                      autoComplete="off"
                    />

                  </label>

                </div>

                {/* ERROR MESSAGE */}

                {status.error && (

                  <div
                    className="form-status error"
                    role="alert"
                  >

                    {status.error}

                  </div>

                )}

                {/* SUCCESS MESSAGE */}

                {status.success && (

                  <div
                    className="form-status success"
                    role="status"
                  >

                    {status.success}

                  </div>

                )}

                {/* SUBMIT BUTTON */}

                <button
                  className="button button-primary submit-button"
                  type="submit"
                  disabled={status.loading}
                >

                  {status.loading
                    ? "Sending..."
                    : activeForm === "service"
                      ? "Send Service Request"
                      : "Send Support Message"}

                  <Arrow diagonal />

                </button>

                <p className="privacy-note">
                  Your details will only be used to reply
                  to your message.
                </p>

              </form>

            </div>

          </div>

        </section>

      </main>
      )}

      {/* ==================================
          FOOTER
      ================================== */}

      <footer className="footer">

        <div className="footer-top">

          <a
            href="#home"
            className="brand"
            onClick={(event) => navigateToSection(event, "home")}
          >

            <img
              src="/dlogo.png"
              alt="D Deepzz logo"
            />

            <span>D Deepzz</span>

          </a>

          <p>
            Turning business challenges
            <br />
            into tech solutions.
          </p>

          <a
            className="back-top"
            href="#home"
            onClick={(event) => navigateToSection(event, "home")}
          >

            BACK TO TOP

          </a>

        </div>

        <div className="footer-bottom">

          <a href="https://www.ddeepzz.com">
            www.ddeepzz.com
          </a>

          <span>
            © {new Date().getFullYear()} D Deepzz.
            All rights reserved.
          </span>

        </div>

      </footer>

      {/* ==================================
          FLOATING CUSTOMER SUPPORT
      ================================== */}

      <button
        className="support-float"
        type="button"
        onClick={openSupport}
        aria-label="Open customer support form"
      >

        <span className="support-pulse" />

        Customer Support

        <Arrow diagonal />

      </button>

    </>
  );

}

// ========================================
// RENDER APPLICATION
// ========================================

createRoot(
  document.getElementById("root")
).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
