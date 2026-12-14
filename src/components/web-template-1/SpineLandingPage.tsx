'use client';

import Image from 'next/image';
import { useId, useState } from 'react';
import {
  Activity,
  ArrowRight,
  ArrowUpRight,
  Bell,
  Check,
  ChevronLeft,
  ChevronRight,
  CircleHelp,
  Fingerprint,
  Globe2,
  LockKeyhole,
  Menu,
  PieChart,
  Search,
  ShieldCheck,
  Sparkles,
  TrendingUp,
  X,
  Zap,
} from 'lucide-react';
import styles from './SpineLandingPage.module.css';

const reviews = [
  {
    quote: 'Spine transformed how I manage my retirement assets.',
    name: 'Marcus Vance',
    role: 'Retail investor',
    initials: 'MV',
    color: 'blue',
  },
  {
    quote: 'The AI risk assessment alone has saved me from major downturns.',
    name: 'Elena Rostova',
    role: 'Financial advisor',
    initials: 'ER',
    color: 'peach',
  },
  {
    quote: 'Clean UI, accurate predictions, and seamless broker sync.',
    name: 'David K.',
    role: 'Day trader',
    initials: 'DK',
    color: 'green',
  },
  {
    quote: 'I finally understand where my portfolio is going and why.',
    name: 'Priya Shah',
    role: 'Long-term investor',
    initials: 'PS',
    color: 'lilac',
  },
];

const plans = [
  {
    name: 'Starter',
    monthly: 0,
    yearly: 0,
    details: ['Essential tracking', 'Basic insights', '1 connected account'],
    action: 'Get started',
  },
  {
    name: 'Pro',
    monthly: 29,
    yearly: 24,
    details: ['Advanced AI predictions', 'Unlimited accounts', 'Priority risk analysis'],
    action: 'Start free trial',
    popular: true,
  },
  {
    name: 'Enterprise',
    monthly: 99,
    yearly: 79,
    details: ['Custom AI models', '1-on-1 advisor consultation', 'Institutional-grade tools'],
    action: 'Contact sales',
  },
];

const questions = [
  {
    question: "How does Spine's AI analyze investments?",
    answer:
      'Spine combines portfolio history, market signals, and your stated goals to surface clear, explainable insights. You stay in control of every decision.',
  },
  {
    question: 'Can I link multiple brokerage accounts?',
    answer:
      'Yes. Connect supported brokerage accounts in one place to see a consolidated view of your holdings, performance, and allocation.',
  },
  {
    question: 'What are the fees associated with Spine?',
    answer:
      'Start with the free Starter plan. Pro and Enterprise features are clearly priced, with no hidden platform fees.',
  },
  {
    question: 'Is my financial data safe?',
    answer:
      'Your data is encrypted in transit and at rest. Spine never sells personal financial data, and account connections are read-only.',
  },
];

function HeroLandscape() {
  return <div className={styles.landscapeBackdrop} aria-hidden="true" />;
}

function PortfolioChart() {
  const gradientId = `portfolio-fill-${useId().replace(/:/g, '')}`;

  return (
    <svg viewBox="0 0 560 150" className={styles.chart} role="img" aria-label="Portfolio performance chart trending upward">
      <defs>
        <linearGradient id={gradientId} x1="0" x2="0" y1="0" y2="1">
          <stop offset="0" stopColor="#4c83f3" stopOpacity=".25" />
          <stop offset="1" stopColor="#4c83f3" stopOpacity="0" />
        </linearGradient>
      </defs>
      {[30, 65, 100, 135].map((y) => (
        <line key={y} x1="0" x2="560" y1={y} y2={y} stroke="#e9edf4" strokeWidth="1" />
      ))}
      <path d="M0 120 C36 115 45 93 76 101 S125 94 151 81 192 99 224 76 279 68 309 54 360 73 390 48 438 58 469 33 519 44 560 16V150H0Z" fill={`url(#${gradientId})`} />
      <path d="M0 120 C36 115 45 93 76 101 S125 94 151 81 192 99 224 76 279 68 309 54 360 73 390 48 438 58 469 33 519 44 560 16" fill="none" stroke="#4779ed" strokeWidth="3" />
    </svg>
  );
}

function MiniDashboard() {
  return (
    <div className={styles.heroDashboard} aria-label="Preview of the Spine investment dashboard">
      <div className={styles.dashboardTopbar}>
        <span className={styles.dashboardBrand}>
          <span className={styles.logoMarkSmall}>✣</span> spine
        </span>
        <span className={styles.dashboardSearch}><Search size={11} /> Search portfolio...</span>
        <div className={styles.dashboardUser}>
          <Bell size={13} />
          <span className={styles.avatar}>DK</span>
        </div>
      </div>
      <div className={styles.dashboardBody}>
        <aside className={styles.dashboardSidebar}>
          <span className={styles.sidebarActive}><PieChart size={12} /> Overview</span>
          <span><TrendingUp size={12} /> Portfolio</span>
          <span><Activity size={12} /> Analytics</span>
          <span><Globe2 size={12} /> Markets</span>
          <span><LockKeyhole size={12} /> Accounts</span>
        </aside>
        <div className={styles.dashboardMain}>
          <div className={styles.dashboardHeading}>
            <div><small>MONDAY, MAY 20</small><strong>Good morning, David</strong></div>
            <button type="button" className={styles.dashboardRange}>Last 30 days⌄</button>
          </div>
          <div className={styles.metricRow}>
            <div className={styles.metricCard}><small>Total portfolio</small><strong>$82,460</strong><em>↗ 8.4%</em></div>
            <div className={styles.metricCard}><small>Invested assets</small><strong>$64,210</strong><em>↗ 5.2%</em></div>
            <div className={styles.metricCard}><small>Available cash</small><strong>$18,250</strong><em className={styles.mutedMetric}>22.1%</em></div>
          </div>
          <div className={styles.dashboardLower}>
            <div className={styles.dashboardChartCard}>
              <div className={styles.chartTitle}><span>Portfolio performance</span><strong>+$6,420 <em>+8.4%</em></strong></div>
              <PortfolioChart />
              <div className={styles.chartMonths}><span>APR 21</span><span>APR 28</span><span>MAY 05</span><span>MAY 12</span><span>MAY 20</span></div>
            </div>
            <div className={styles.allocationCard}>
              <small>Asset allocation</small>
              <div className={styles.allocationVisual}><span>Portfolio<br /><b>mix</b></span></div>
              <ul><li><i className={styles.legendBlue} /> Stocks <b>52%</b></li><li><i className={styles.legendGreen} /> ETFs <b>28%</b></li><li><i className={styles.legendOrange} /> Cash <b>20%</b></li></ul>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function MiniPhonePreview() {
  return (
    <div className={styles.heroPhone} aria-label="Mobile portfolio dashboard preview">
      <div className={styles.phoneNotch} />
      <div className={styles.phoneHeader}><span className={styles.logoMarkSmall}>✣</span><span>Spine</span><Bell size={9} /></div>
      <div className={styles.phoneGreeting}>Portfolio insights</div>
      <strong className={styles.phoneBalance}>$24,680</strong>
      <span className={styles.phoneChange}>↗ 4.8% this month</span>
      <PortfolioChart />
      <div className={styles.phoneRows}><span /><span /><span /></div>
    </div>
  );
}

function FeatureVisual({ type }: { type: 'risk' | 'market' | 'ai' | 'portfolio' }) {
  if (type === 'risk') {
    return (
      <div className={styles.riskVisual}>
        <div className={styles.shieldArt}><ShieldCheck size={52} strokeWidth={1.4} /><LockKeyhole size={19} /></div>
        <div className={styles.riskLines}><span>Risk score <b>83%</b></span><i><em style={{ width: '83%' }} /></i><span>Drawdown control <b>Low</b></span><i><em style={{ width: '38%' }} /></i></div>
      </div>
    );
  }
  if (type === 'market') {
    return (
      <div className={styles.marketVisual}>
        <div className={styles.marketSky} />
        <div className={styles.marketChart}>
          <span className={styles.liveTag}>LIVE&nbsp; +2.4%</span>
          <svg viewBox="0 0 300 110" role="img" aria-label="Market trend rising">
            <defs><linearGradient id="market-fill" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stopColor="#28c477" stopOpacity=".27" /><stop offset="1" stopColor="#28c477" stopOpacity="0" /></linearGradient></defs>
            <path d="M0 85 C24 78 28 63 48 69 S78 56 93 61 119 35 140 43 165 49 179 28 208 51 228 33 252 25 271 18 286 23 300 7V110H0Z" fill="url(#market-fill)" />
            <path d="M0 85 C24 78 28 63 48 69 S78 56 93 61 119 35 140 43 165 49 179 28 208 51 228 33 252 25 271 18 286 23 300 7" fill="none" stroke="#22b96d" strokeWidth="3" />
          </svg>
        </div>
        <div className={styles.marketGrass} />
      </div>
    );
  }
  if (type === 'ai') {
    return (
      <div className={styles.aiVisual}>
        <div className={styles.aiGrid} />
        <svg viewBox="0 0 300 120" className={styles.aiLine} aria-hidden="true">
          <path d="M0 100 C45 82 57 90 83 63 S124 84 150 55 189 60 214 28 248 45 300 2" fill="none" stroke="#e5b862" strokeWidth="2" />
        </svg>
        <strong>HOLD</strong>
        <span className={styles.aiSignal}><Sparkles size={11} /> AI RECOMMENDATION: BUY/HOLD</span>
      </div>
    );
  }
  return (
    <div className={styles.portfolioVisual}>
      <div className={styles.gainChip}><TrendingUp size={13} /> +8.4%</div>
      <div className={styles.portfolioCopy}><span>Portfolio tracking</span><small>Performance over time</small></div>
      <PortfolioChart />
      <div className={styles.portfolioLegend}><i /> Stocks <b>$38.9k</b><i /> ETFs <b>$17.8k</b><i /> Cash <b>$7.5k</b></div>
    </div>
  );
}

function DashboardPreview() {
  return (
    <div className={styles.fullDashboard}>
      <div className={styles.fullDashboardSidebar}>
        <div className={styles.dashboardBrand}><span className={styles.logoMarkSmall}>✣</span> Spine</div>
        <span className={styles.sidebarActive}><PieChart size={14} /> Dashboard</span>
        <span><TrendingUp size={14} /> Portfolio</span>
        <span><Activity size={14} /> Analytics</span>
        <span><Globe2 size={14} /> Markets</span>
        <span><LockKeyhole size={14} /> Accounts</span>
        <span><ShieldCheck size={14} /> Protection</span>
        <span className={styles.sidebarBottom}><span><Search size={14} /> Settings</span><span><ArrowUpRight size={14} /> Logout</span></span>
      </div>
      <div className={styles.fullDashboardContent}>
        <div className={styles.dashboardTopbar}>
          <span className={styles.dashboardSearch}><Search size={12} /> Search here...</span>
          <div className={styles.dashboardUser}><Bell size={14} /><span className={styles.avatar}>DK</span><span>David K.</span></div>
        </div>
        <div className={styles.fullDashboardTitle}><div><small>MONDAY, MAY 20</small><h3>Portfolio overview</h3></div><button type="button">Last 30 days⌄</button></div>
        <div className={styles.summaryCards}>
          <div><small>Total portfolio</small><strong>$82,460.00</strong><em>↗ 8.4% this month</em></div>
          <div><small>Net contributions</small><strong>$64,210.00</strong><em>↗ 5.2% this month</em></div>
          <div><small>Cash balance</small><strong>$18,250.00</strong><em className={styles.mutedMetric}>22.1% of portfolio</em></div>
          <div><small>Risk score</small><strong>Moderate</strong><em>✓ Within your target</em></div>
        </div>
        <div className={styles.fullDashboardGrid}>
          <div className={styles.fullChartPanel}>
            <div className={styles.chartTitle}><span>Portfolio performance</span><strong>$82,460 <em>+8.4%</em></strong></div>
            <PortfolioChart />
            <div className={styles.chartMonths}><span>JAN</span><span>FEB</span><span>MAR</span><span>APR</span><span>MAY</span><span>JUN</span></div>
          </div>
          <div className={styles.fullAllocationPanel}>
            <div className={styles.chartTitle}><span>Asset allocation</span><small>View all ↗</small></div>
            <div className={styles.allocationVisual}><span>82.4k<br /><b>total</b></span></div>
            <ul><li><i className={styles.legendBlue} /> Stocks <b>$42.8k</b></li><li><i className={styles.legendGreen} /> ETFs <b>$23.1k</b></li><li><i className={styles.legendOrange} /> Cash <b>$16.5k</b></li></ul>
          </div>
          <div className={styles.aiSuggestion}>
            <div><Sparkles size={15} /><strong>Predictive AI suggestions</strong></div>
            <p>Your portfolio is well positioned. Consider rebalancing your energy holdings to reduce volatility.</p>
            <a href="#features">Review suggestion <ArrowRight size={12} /></a>
          </div>
          <div className={styles.riskSummary}><strong>Risk tolerance</strong><small>Current risk is aligned with your profile.</small><div><span>Low</span><i><em /></i><span>High</span></div></div>
          <div className={styles.transactions}><strong>Recent transactions</strong><span>Index fund purchase <b>−$240.00</b></span><span>Dividend received <b className={styles.positive}>+$48.20</b></span><span>Monthly deposit <b className={styles.positive}>+$500.00</b></span></div>
        </div>
      </div>
    </div>
  );
}

export default function SpineLandingPage() {
  const [yearlyBilling, setYearlyBilling] = useState(false);
  const [reviewOffset, setReviewOffset] = useState(0);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const visibleReviews = [0, 1, 2].map((offset) => reviews[(reviewOffset + offset) % reviews.length]);

  const closeMenu = () => setMobileMenuOpen(false);

  return (
    <main className={styles.page} id="home">
      <section className={styles.hero}>
        <div className={styles.heroBackdrop}><HeroLandscape /></div>
        <div className={styles.heroWash} />
        <header className={styles.navbar}>
          <a className={styles.brand} href="#home" onClick={closeMenu} aria-label="Spine home">
            <span className={styles.logoMark}>✣</span><span>Spine</span>
          </a>
          <nav className={`${styles.navLinks} ${mobileMenuOpen ? styles.mobileNavOpen : ''}`} aria-label="Main navigation">
            <a href="#home" onClick={closeMenu}>Home</a>
            <a href="#features" onClick={closeMenu}>Features</a>
            <a href="#pricing" onClick={closeMenu}>Pricing</a>
            <a href="#stories" onClick={closeMenu}>Blog</a>
          </nav>
          <a className={styles.navCta} href="#pricing">Try it free <ArrowUpRight size={14} /></a>
          <button
            type="button"
            className={styles.menuToggle}
            aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileMenuOpen}
            aria-controls="spine-mobile-navigation"
            onClick={() => setMobileMenuOpen((open) => !open)}
          >
            {mobileMenuOpen ? <X size={20} /> : <Menu size={20} />}
          </button>
          <nav id="spine-mobile-navigation" className={styles.mobileNav} aria-label="Mobile navigation">
            {mobileMenuOpen && (
              <>
                <a href="#home" onClick={closeMenu}>Home</a>
                <a href="#features" onClick={closeMenu}>Features</a>
                <a href="#pricing" onClick={closeMenu}>Pricing</a>
                <a href="#stories" onClick={closeMenu}>Blog</a>
              </>
            )}
          </nav>
        </header>

        <div className={styles.heroCopy}>
          <h1>Digital <span className={styles.aiBadge}>AI</span> Investing</h1>
          <p>Optimize your investments with AI-driven analysis, real-time tracking, and intelligent recommendations.</p>
          <div className={styles.heroActions}>
            <a className={styles.primaryButton} href="#pricing">Get started now <ArrowRight size={16} /></a>
            <a className={styles.secondaryButton} href="#dashboard">View demo</a>
          </div>
          <div className={styles.heroProof}>
            <span><b className={styles.star}>★</b> 4.9/5 Rating</span>
            <i />
            <span><ShieldCheck size={13} className={styles.greenIcon} /> Bank-level security</span>
            <i />
            <span><Zap size={12} className={styles.orangeIcon} /> Real-time AI insights</span>
          </div>
        </div>

        <div className={styles.heroScene}>
          <div className={styles.heroPhoto}>
            <Image
              src="/web-template-1/woman-working-on-tablet.png"
              alt="Woman reviewing her finances on a tablet at a wooden garden table"
              fill
              preload
              sizes="(max-width: 620px) 52vw, 38vw"
            />
          </div>
          <MiniDashboard />
          <MiniPhonePreview />
          <div className={`${styles.floatCard} ${styles.floatCardLeft}`}>
            <span className={styles.floatIcon}><TrendingUp size={15} /></span>
            <small>Portfolio value</small><strong>$82.4k</strong><em>↗ 8.4%</em>
          </div>
          <div className={`${styles.floatCard} ${styles.floatCardRight}`}>
            <span className={styles.floatIcon}><Activity size={15} /></span>
            <small>Market pulse</small><strong>Looking good</strong><em>AI signal · Live</em>
          </div>
        </div>
        <div className={styles.heroBottomFade} />
      </section>

      <section className={styles.trusted} aria-label="Trusted by investors and financial teams">
        <p><span />Trusted by investors and financial teams<span /></p>
        <div className={styles.brandRow}>
          <span className={styles.logoEditorial}>Seoul</span>
          <span className={styles.logoHudson}><span /> Hudson</span>
          <span className={styles.logoBabylon}>baby<span>lo</span>n</span>
          <span className={styles.logoNome}>NØME</span>
          <span className={styles.logoPhoenix}>phoeniX</span>
          <span className={styles.logoNexter}>◀ Nexter</span>
          <span className={styles.logoLondon}>↗ London</span>
        </div>
      </section>

      <section className={styles.section} id="features">
        <div className={styles.sectionHeadingRow}>
          <div>
            <span className={styles.sectionKicker}>Core features</span>
            <h2>Everything you need to<br />invest confidently</h2>
          </div>
          <div className={styles.sectionAside}>
            <p>Professional tools designed for active traders and long-term investors managing diverse portfolios.</p>
            <a className={styles.darkButton} href="#dashboard">View all features <ArrowRight size={15} /></a>
          </div>
        </div>
        <div className={styles.featureGrid}>
          <article className={`${styles.featureCard} ${styles.riskCard}`}>
            <h3>Advanced risk analysis</h3>
            <FeatureVisual type="risk" />
            <p>Understand exposure and make confident decisions with a clear, real-time risk profile.</p>
          </article>
          <article className={`${styles.featureCard} ${styles.marketCard}`}>
            <h3>Market insights</h3>
            <FeatureVisual type="market" />
            <p>See market movement and key signals without the noise.</p>
          </article>
          <article className={`${styles.featureCard} ${styles.aiCard}`}>
            <h3>AI-powered insights</h3>
            <FeatureVisual type="ai" />
            <p>Real-time market data and predictive analysis, grounded in your goals.</p>
          </article>
          <article className={`${styles.featureCard} ${styles.portfolioCard}`}>
            <FeatureVisual type="portfolio" />
            <p>See your entire financial picture in one place with performance attribution and gain-loss analysis.</p>
          </article>
        </div>
      </section>

      <section className={styles.section} id="how-it-works">
        <div className={styles.centerHeading}>
          <span className={styles.sectionKicker}>How it works</span>
          <h2>Smart investing made simple</h2>
        </div>
        <div className={styles.stepsGrid}>
          <article className={styles.stepCard}>
            <div className={styles.stepVisual}>
              <div className={styles.accountRow}><span className={styles.bankIcon}>▦</span><span><b>Hudson Bank</b><small>Investment account</small></span><ArrowRight size={13} /></div>
              <div className={styles.accountRow}><span className={styles.exchangeIcon}>↗</span><span><b>Northstar</b><small>Brokerage account</small></span><ArrowRight size={13} /></div>
            </div>
            <div className={styles.stepCopy}><span>01</span><h3>Connect your accounts</h3><p>Securely connect your brokerage and bank accounts in minutes.</p></div>
          </article>
          <article className={styles.stepCard}>
            <div className={styles.stepVisual}>
              <div className={styles.aiDoc}><span /><span /><span /><span /></div>
              <div className={styles.aiTip}><Sparkles size={12} /> Portfolio health <b>+2.4%</b></div>
            </div>
            <div className={styles.stepCopy}><span>02</span><h3>AI analyzes & optimizes</h3><p>Spine’s AI scans market data and risk profiles tailored to your goals.</p></div>
          </article>
          <article className={styles.stepCard}>
            <div className={styles.stepVisual}>
              <div className={styles.growthArrow}><TrendingUp size={21} /></div>
              <div className={styles.growthValue}><small>Portfolio value</small><b>$22,960</b><em>↗ 12.8%</em></div>
              <PortfolioChart />
            </div>
            <div className={styles.stepCopy}><span>03</span><h3>Watch your wealth grow</h3><p>Get automated insights, smart rebalancing, and a real-time portfolio view.</p></div>
          </article>
        </div>
      </section>

      <section className={styles.dashboardSection} id="dashboard">
        <div className={styles.centerHeading}>
          <span className={styles.sectionKicker}>Your money, in focus</span>
          <h2>Powerful tools for modern investors</h2>
          <p>Everything you need to understand, manage, and grow your portfolio.</p>
        </div>
        <DashboardPreview />
      </section>

      <section className={styles.section} id="stories">
        <div className={styles.centerHeading}>
          <span className={styles.sectionKicker}>What our users say</span>
          <h2>Trusted by 250,000+ investors worldwide</h2>
        </div>
        <div className={styles.reviewWrap}>
          <button type="button" className={styles.carouselButton} aria-label="Show previous testimonials" onClick={() => setReviewOffset((value) => (value + reviews.length - 1) % reviews.length)}><ChevronLeft size={17} /></button>
          <div className={styles.reviewGrid} aria-live="polite">
            {visibleReviews.map((review) => (
              <article className={styles.reviewCard} key={review.name}>
                <div className={styles.reviewStars} aria-label="5 out of 5 stars">★★★★★</div>
                <p>“{review.quote}”</p>
                <div className={styles.reviewAuthor}><span className={`${styles.reviewAvatar} ${styles[review.color]}`}>{review.initials}</span><span><b>{review.name} <i>✓</i></b><small>{review.role}</small></span></div>
              </article>
            ))}
          </div>
          <button type="button" className={styles.carouselButton} aria-label="Show next testimonials" onClick={() => setReviewOffset((value) => (value + 1) % reviews.length)}><ChevronRight size={17} /></button>
        </div>
      </section>

      <section className={styles.pricingSection} id="pricing">
        <div className={styles.centerHeading}>
          <span className={styles.sectionKicker}>Simple, transparent pricing</span>
          <h2>Choose the right plan for your financial journey</h2>
          <p>Start free. Upgrade when you’re ready.</p>
          <div className={styles.billingToggle} role="group" aria-label="Billing period">
            <button type="button" className={!yearlyBilling ? styles.billingSelected : ''} aria-pressed={!yearlyBilling} onClick={() => setYearlyBilling(false)}>Monthly</button>
            <button type="button" className={yearlyBilling ? styles.billingSelected : ''} aria-pressed={yearlyBilling} onClick={() => setYearlyBilling(true)}>Yearly <span>Save 17%</span></button>
          </div>
        </div>
        <div className={styles.pricingGrid}>
          {plans.map((plan) => (
            <article key={plan.name} className={`${styles.planCard} ${plan.popular ? styles.popularPlan : ''}`}>
              {plan.popular && <span className={styles.popularBadge}>Most popular</span>}
              <h3>{plan.name}</h3>
              <p className={styles.planSummary}>{plan.name === 'Starter' ? 'For a confident start' : plan.name === 'Pro' ? 'For your next big move' : 'For teams and advisors'}</p>
              <div className={styles.planPrice}><strong>${yearlyBilling ? plan.yearly : plan.monthly}</strong><span>/mo</span></div>
              {yearlyBilling && plan.monthly > 0 && <p className={styles.billedNote}>Billed annually</p>}
              <ul>{plan.details.map((detail) => <li key={detail}><Check size={14} />{detail}</li>)}</ul>
              <a className={plan.popular ? styles.planPrimary : styles.planSecondary} href="mailto:hello@spine.example">{plan.action} <ArrowRight size={14} /></a>
            </article>
          ))}
        </div>
      </section>

      <section className={styles.section}>
        <div className={styles.centerHeading}>
          <span className={styles.sectionKicker}>Institutional-grade security</span>
          <h2>Your assets and data are always protected.</h2>
        </div>
        <div className={styles.securityGrid}>
          <article><LockKeyhole size={19} /><span>Bank-level 256-bit<br />encryption</span></article>
          <article><ShieldCheck size={19} /><span>SIPC / SEC compliance</span></article>
          <article><Fingerprint size={19} /><span>Biometric & 2FA<br />protection</span></article>
          <article><CircleHelp size={19} /><span>24/7 fraud monitoring</span></article>
        </div>
      </section>

      <section className={styles.faqSection}>
        <div className={styles.centerHeading}>
          <span className={styles.sectionKicker}>Frequently asked questions</span>
          <h2>Got questions? We have answers.</h2>
        </div>
        <div className={styles.faqList}>
          {questions.map(({ question, answer }) => (
            <details key={question} className={styles.faqItem}>
              <summary>{question}<span aria-hidden="true"><ChevronRight size={17} /></span></summary>
              <p>{answer}</p>
            </details>
          ))}
        </div>
      </section>

      <section className={styles.ctaSection}>
        <div className={styles.ctaContent}>
          <span>YOUR NEXT CHAPTER STARTS HERE</span>
          <h2>Ready to build your financial future?</h2>
          <p>Join over 250,000 investors who trust Spine to optimize their wealth.</p>
          <a href="#pricing">Get started free <ArrowRight size={15} /></a>
          <small>No credit card required · 14-day free trial</small>
        </div>
      </section>

      <footer className={styles.footer} id="footer">
        <div className={styles.footerMain}>
          <div className={styles.footerBrand}>
            <a className={styles.brand} href="#home"><span className={styles.logoMark}>✣</span><span>Spine</span></a>
            <p>Optimize your investments with AI-driven analysis, real-time tracking, and intelligent recommendations.</p>
            <small className={styles.templateNote}>Illustrative demo content; sample metrics, testimonials, pricing, and security details are placeholders.</small>
            <div className={styles.storeBadges}><a href="#pricing"><span>●</span><small>Download on the<strong>App Store</strong></small></a><a href="#pricing"><span>▶</span><small>GET IT ON<strong>Google Play</strong></small></a></div>
          </div>
          <div className={styles.footerColumn}><h3>Product</h3><a href="#home">Home</a><a href="#features">Features</a><a href="#pricing">Pricing</a><a href="#stories">Stories</a><a href="#dashboard">Analytics</a></div>
          <div className={styles.footerColumn}><h3>Company</h3><a href="#footer">About</a><a href="#footer">Careers</a><a href="#footer">Press</a><a href="#footer">Contact</a></div>
          <div className={styles.footerColumn}><h3>Resources</h3><a href="#footer">Market brief</a><a href="#footer">Documentation</a><a href="#footer">Tutorials</a><a href="#footer">Investor guide</a></div>
          <div className={styles.footerColumn}><h3>Legal</h3><a href="#footer">Privacy policy</a><a href="#footer">Terms of service</a><a href="#footer">Disclosures</a><a href="#footer">Security</a></div>
        </div>
        <div className={styles.footerBottom}>
          <span>© 2026 Spine Technologies Inc. All rights reserved.</span>
          <div><a href="#footer">Regulatory disclosures</a><a href="#footer" aria-label="Spine on Facebook">f</a><a href="#footer" aria-label="Spine on X">𝕏</a><a href="#footer" aria-label="Spine on LinkedIn">in</a><a href="#footer" aria-label="Spine on YouTube">▶</a></div>
        </div>
      </footer>
    </main>
  );
}
