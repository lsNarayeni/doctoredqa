
import { useEffect, useState } from 'react'
import { initiatePayment } from './services/paymentServices'
import Crossword from './components/Crossword'
import Leaderboard from './components/LeaderBoard'
import './App.css'

const products = [
  {
    number: '01',
    title: 'ATS Resume Store',
    description:
      'Professionally structured resumes for experienced QA Engineers, SDETs and Test Architects.',
    tag: 'Available first',
    icon: '01',
    status: 'available',
  },
  {
    number: '02',
    title: 'SQL Practice Playground',
    description:
      'Practise SQL through real-world challenges, interactive exercises and interview scenarios.',
    tag: 'Launching soon',
    icon: '02',
    status: 'soon',
  },
  {
    number: '03',
    title: 'API Testing Playground',
    description:
      'Learn API testing through guided exercises and practical hands-on scenarios.',
    tag: 'Launching soon',
    icon: '03',
    status: 'soon',
  },
]

function App() {
  const [theme, setTheme] = useState(() => {
    return localStorage.getItem('doctor-qa-theme') || 'light'
  })

  const [paymentLoading, setPaymentLoading] = useState(false)
  const [paymentError, setPaymentError] = useState('')
  const [paymentSuccess, setPaymentSuccess] = useState('')

  useEffect(() => {
    localStorage.setItem('doctor-qa-theme', theme)
  }, [theme])

  const toggleTheme = () => {
    setTheme((currentTheme) =>
      currentTheme === 'light' ? 'dark' : 'light'
    )
  }

  const handlePurchase = async () => {
    try {
      setPaymentLoading(true)
      setPaymentError('')
      setPaymentSuccess('')

      const result = await initiatePayment('atsResumeKit')

      if (result?.success) {
        setPaymentSuccess(
          'Payment verified successfully. Thank you for your purchase!'
        )
      }
    } catch (error) {
      setPaymentError(
        error.message || 'Unable to process payment. Please try again.'
      )
    } finally {
      setPaymentLoading(false)
    }
  }

  return (
    <div className="app" data-theme={theme}>
      <header className="navbar">
        <a className="brand" href="#home">
          DOCTORED<span>QA.</span>
        </a>

        <nav>
          <a href="#home">Home</a>
          <a href="#about">About</a>
          <a href="#resources">Resources</a>
          <a href="#crossword">Crossword</a>
          <a href="#youtube">YouTube</a>
        </nav>

        <div className="nav-actions">
          <button
            className="theme-toggle"
            onClick={toggleTheme}
            aria-label={`Switch to ${theme === 'light' ? 'dark' : 'light'} mode`}
            title={`Switch to ${theme === 'light' ? 'dark' : 'light'} mode`}
          >
            {theme === 'light' ? '☾' : '☀'}
          </button>

          <a className="nav-cta" href="#resources">
            Explore resources <span>↗</span>
          </a>
        </div>
      </header>

      <main>
        {/* HERO SECTION */}
        <section className="hero-section" id="home">
          <div className="hero-content">
            <div className="eyebrow">
              <span className="status-dot" />
              FOR THE NEXT GENERATION OF QA LEADERS
            </div>

            <h1>
              Your next career move
              <br />
              deserves <span>better preparation.</span>
            </h1>

            <p className="hero-description">
              Practical resources for QA Engineers, SDETs and Test Architects.
              Build your skills, strengthen your profile and prepare for what
              comes next.
            </p>

            <div className="hero-actions">
              <a className="primary-button" href="#resources">
                Explore resources <span>→</span>
              </a>
              <a className="secondary-button" href="#about">
                Discover Doctor QA
              </a>
            </div>

            <div className="hero-proof">
              <span>ATS Resume Kits</span>
              <span>SQL Practice</span>
              <span>API Testing</span>
            </div>
          </div>

          <div className="hero-visual">
            <div className="visual-glow" />

            <div className="visual-card">
              <div className="visual-card-top">
                <span>CAREER DEVELOPMENT</span>
                <span className="visual-indicator">● LIVE LEARNING</span>
              </div>

              <div className="visual-heading">
                <span className="visual-icon">DQ</span>
                <div>
                  <h3>Quality Engineering</h3>
                  <p>Build skills that move you forward.</p>
                </div>
              </div>

              <div className="skill-row">
                <span>SQL & Database Testing</span>
                <span>01</span>
              </div>
              <div className="skill-row">
                <span>Automation Engineering</span>
                <span>02</span>
              </div>
              <div className="skill-row">
                <span>API Testing</span>
                <span>03</span>
              </div>
              <div className="skill-row">
                <span>Test Architecture</span>
                <span>04</span>
              </div>

              <div className="visual-footer">
                <span>LEARN. PRACTISE. PROGRESS.</span>
                <span>DOCTOR QA.</span>
              </div>
            </div>

            <div className="floating-label">
              Designed for working professionals
            </div>
          </div>
        </section>

        {/* ABOUT SECTION */}
        <section className="about-section" id="about">
          <div className="about-heading">
            <span className="section-label">ABOUT DOCTOR QA</span>

            <h2>
              We believe better QA professionals
              <br />
              <span>build better technology.</span>
            </h2>

            <p>
              Doctor QA is a learning and career development initiative focused
              on helping Quality Assurance professionals strengthen their
              technical skills, prepare for career opportunities and grow into
              advanced engineering roles.
            </p>
          </div>

          <div className="about-grid">
            <article>
              <span>01 / LEARN</span>
              <h3>Build your foundation.</h3>
              <p>
                Structured preparation material and practical learning
                resources.
              </p>
            </article>

            <article>
              <span>02 / PRACTISE</span>
              <h3>Learn by doing.</h3>
              <p>
                Real-world SQL, automation and API testing exercises.
              </p>
            </article>

            <article>
              <span>03 / PREPARE</span>
              <h3>Be interview ready.</h3>
              <p>
                Career-focused resumes and technical interview preparation.
              </p>
            </article>

            <article>
              <span>04 / PROGRESS</span>
              <h3>Move beyond the basics.</h3>
              <p>
                Build towards SDET, Senior QA and Test Architect roles.
              </p>
            </article>
          </div>
        </section>

        {/* RESOURCES SECTION */}
        <section className="resources-section" id="resources">
          <div className="section-heading">
            <div>
              <span className="section-label">EXPLORE OUR RESOURCES</span>
              <h2>Invest in your next move.</h2>
            </div>

            <p>
              Carefully structured resources and practical learning
              experiences to help you prepare with confidence.
            </p>
          </div>

          <div className="product-grid">
            {products.map((product) => (
              <article className="product-card" key={product.number}>
                <div className="product-card-top">
                  <span className="product-number">{product.number}</span>
                  <span className="product-tag">{product.tag}</span>
                </div>

                <div className="product-symbol">{product.icon}</div>

                <h3>{product.title}</h3>
                <p>{product.description}</p>

                {product.status === 'available' ? (
                  <button
                    type="button"
                    className="product-link"
                    onClick={handlePurchase}
                    disabled={paymentLoading}
                  >
                    {paymentLoading
                      ? 'Processing...'
                      : 'Explore resume kits →'}
                  </button>
                ) : (
                  <span className="coming-soon">Launching soon</span>
                )}
              </article>
            ))}
          </div>

          {paymentError && (
            <p className="payment-error" role="alert">
              {paymentError}
            </p>
          )}

          {paymentSuccess && (
            <p className="payment-success" role="status">
              {paymentSuccess}
            </p>
          )}
        </section>

        {/* CROSSWORD SECTION */}
        <section id="crossword">
          <Crossword />
          </section>

          {/* LEADERBOARD SECTION */}
          <Leaderboard />

        {/* YOUTUBE SECTION */}
        <section className="youtube-section" id="youtube">
          <div>
            <span className="section-label">LEARN WITH US</span>

            <h2>
              Continue learning. <span>One video at a time.</span>
            </h2>

            <p>
              Explore our YouTube tutorials, technical discussions and
              practical learning sessions.
            </p>
          </div>

          <a
            className="youtube-button"
            href="#"
            target="_blank"
            rel="noreferrer"
          >
            <span>▶</span> Visit our YouTube channel
          </a>
        </section>

        {/* UPCOMING SECTION */}
        <section className="upcoming-section">
          <span className="section-label">WHAT'S NEXT</span>

          <h2>More ways to grow.</h2>

          <div className="upcoming-list">
            <span>Selenium with Java</span>
            <span>Selenium with Python</span>
            <span>Playwright with TypeScript</span>
            <span>Interactive SQL Playground</span>
            <span>API Testing Playground</span>
          </div>

          <p>
            We're building practical learning experiences. Stay tuned for
            upcoming launches.
          </p>
        </section>
      </main>

      {/* FOOTER */}
      <footer id="contact">
        <a className="brand" href="#home">
          DOCTORED<span>QA.</span>
        </a>

        <p>
          Practical learning for the future of Quality Engineering.
        </p>

        <span>
          © {new Date().getFullYear()} Doctor QA. All rights reserved.
        </span>
      </footer>
    </div>
  )
}

export default App
