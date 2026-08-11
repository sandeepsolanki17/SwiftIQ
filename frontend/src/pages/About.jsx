// SwiftIQ — About page
import React from 'react';
import { Eyebrow } from '../components/common/UI.jsx';
import {
  IconClock, IconBolt, IconTruck, IconBarChart, IconBrain,
  IconTarget, IconLayers, IconCode, IconArrow, IconZap,
  IconDatabase, IconPackage, IconServer, IconGithub,
} from '../components/common/Icons.jsx';

// ── Capability card ────────────────────────────────────────────────────────────
function CapabilityCard({ icon: Icon, title, body }) {
  return (
    <div className="about-cap-card">
      <div className="about-cap-icon"><Icon s={22} /></div>
      <h4>{title}</h4>
      <p>{body}</p>
    </div>
  );
}

// ── Tech badge ────────────────────────────────────────────────────────────────
function TechBadge({ icon: Icon, name, note }) {
  return (
    <div className="tech-badge">
      <div className="tech-icon"><Icon s={18} /></div>
      <div>
        <b>{name}</b>
        {note && <small>{note}</small>}
      </div>
    </div>
  );
}

// ── Flow step ─────────────────────────────────────────────────────────────────
function Step({ num, label, color = 'var(--accent)' }) {
  return (
    <div className="pipeline-step">
      <div className="pipeline-num" style={{ borderColor: color, color }}>{num}</div>
      <span>{label}</span>
    </div>
  );
}

// ── Section wrapper ───────────────────────────────────────────────────────────
function AboutSection({ id, eyebrow, title, children }) {
  return (
    <section id={id} className="about-section">
      <Eyebrow>{eyebrow}</Eyebrow>
      <h2 className="about-h2">{title}</h2>
      {children}
    </section>
  );
}

export default function About() {
  return (
    <div className="page-content about-page fade-in">

      {/* Hero */}
      <div className="about-hero">
        <div className="about-hero-badge">AI DELIVERY INTELLIGENCE · ML SYSTEM</div>
        <h1 className="about-hero-title">About SwiftIQ</h1>
        <p className="about-hero-sub">
          AI-powered intelligence for faster, smarter quick-commerce delivery operations.
        </p>
        <div className="about-hero-tags">
          <span>PREDICT</span>
          <span>ANALYZE</span>
          <span>OPTIMIZE</span>
        </div>
      </div>

      {/* ── Section 1: What is SwiftIQ? ──────────────────────────────────────── */}
      <AboutSection id="what" eyebrow="OVERVIEW" title="What is SwiftIQ?">
        <p className="about-body">
          SwiftIQ is a full-stack AI delivery intelligence platform built for quick-commerce operations.
          It predicts <strong>delivery ETA</strong> using a trained XGBoost model, evaluates real-time
          <strong> surge pressure</strong> through a bounded demand/supply signal, and
          <strong> optimises rider–order allocation</strong> using linear assignment — all exposed through
          a professional React dashboard connected to a FastAPI REST service.
        </p>
        <p className="about-body">
          The system demonstrates end-to-end machine-learning engineering: from raw synthetic data through feature engineering, model training,
          API design, and production-style frontend development.
        </p>
      </AboutSection>

      {/* ── Section 2: The Problem ────────────────────────────────────────────── */}
      <AboutSection id="problem" eyebrow="THE CHALLENGE" title="The problem">
        <div className="problem-grid">
          {[
            { title: 'Unpredictable ETA',        body: 'Delivery time depends on distance, traffic, weather, and available riders — all varying in real time. Static time estimates fail customers.' },
            { title: 'Demand/supply imbalance',  body: 'Peak hours create more orders than available riders, driving delays and deteriorating service quality without proactive intervention.' },
            { title: 'Surge pricing opacity',    body: 'Surge signals without clear logic erode trust. Operations need a bounded, explainable multiplier linked directly to actual conditions.' },
            { title: 'Suboptimal dispatch',      body: 'Naive first-come-first-served allocation misses the global minimum. Even small improvements in dispatch compound across thousands of deliveries.' },
          ].map(p => (
            <div key={p.title} className="problem-card">
              <h4>{p.title}</h4>
              <p>{p.body}</p>
            </div>
          ))}
        </div>
      </AboutSection>

      {/* ── Section 3: Solution ───────────────────────────────────────────────── */}
      <AboutSection id="solution" eyebrow="THE SOLUTION" title="How SwiftIQ solves it">
        <p className="about-body">
          SwiftIQ addresses each challenge with a distinct, composable capability:
        </p>
        <div className="about-caps-grid">
          <CapabilityCard icon={IconClock}    title="ETA Prediction"       body="XGBoost regressor trained on 124,013 delivery records predicts time in real time using 24 engineered features." />
          <CapabilityCard icon={IconBolt}     title="Surge Intelligence"   body="A deterministic, bounded formula converts demand/supply imbalance and delay pressure into a transparent operational signal." />
          <CapabilityCard icon={IconTruck}    title="Rider Optimization"   body="Hungarian algorithm (scipy.optimize.linear_sum_assignment) minimises total dispatch time across available rider–order pairs." />
          <CapabilityCard icon={IconBarChart} title="Analytics"            body="Historical patterns surface from the dataset — ETA by city, weather, and hour — computed live from the backend." />
          <CapabilityCard icon={IconBrain}    title="Model Transparency"   body="Feature contract, hyperparameters, eval metrics, and the end-to-end architecture are fully visible in the dashboard." />
        </div>
      </AboutSection>

      {/* ── Section 4: Technical pipeline ────────────────────────────────────── */}
      <AboutSection id="pipeline" eyebrow="TECHNICAL PIPELINE" title="How SwiftIQ works">
        <p className="about-body">
          The complete data flow from browser input to model output:
        </p>
        <div className="pipeline-flow">
          <Step num="01" label="User configures delivery scenario in React dashboard" />
          <div className="pipeline-connector" aria-hidden="true"><IconArrow s={16} /></div>
          <Step num="02" label="FastAPI receives JSON body, validates with Pydantic" />
          <div className="pipeline-connector" aria-hidden="true"><IconArrow s={16} /></div>
          <Step num="03" label="Feature engineering: encoding, cyclic transforms, ratios" />
          <div className="pipeline-connector" aria-hidden="true"><IconArrow s={16} /></div>
          <Step num="04" label="XGBoost artifact predicts ETA in <1 ms" />
          <div className="pipeline-connector" aria-hidden="true"><IconArrow s={16} /></div>
          <Step num="05" label="Surge formula calculates bounded multiplier" />
          <div className="pipeline-connector" aria-hidden="true"><IconArrow s={16} /></div>
          <Step num="06" label="Risk classification + operational recommendation generated" />
          <div className="pipeline-connector" aria-hidden="true"><IconArrow s={16} /></div>
          <Step num="07" label="JSON response displayed in React with animations" />
        </div>
      </AboutSection>

      {/* ── Section 5: Dataset ────────────────────────────────────────────────── */}
      <AboutSection id="dataset" eyebrow="DATASET" title="Training data">
        <div className="dataset-grid">
          <div className="dataset-stat"><span className="dataset-num">124,013</span><span>delivery orders</span></div>
          <div className="dataset-stat"><span className="dataset-num">24</span><span>production features</span></div>
          <div className="dataset-stat"><span className="dataset-num">4</span><span>Indian cities</span></div>
          <div className="dataset-stat"><span className="dataset-num">5</span><span>weather conditions</span></div>
        </div>
        <p className="about-body" style={{ marginTop: 20 }}>
          The dataset is <strong>fully synthetic</strong> — generated to simulate realistic quick-commerce
          delivery operations across Ahmedabad, Bengaluru, Delhi, and Mumbai dark-store networks.
          It captures variability in distance, traffic, weather, demand density, rider availability,
          time-of-day patterns, and festival effects. No personally identifiable or commercially sensitive
          data is included.
        </p>
      </AboutSection>

      {/* ── Section 6: Tech stack ─────────────────────────────────────────────── */}
      <AboutSection id="stack" eyebrow="TECHNOLOGY STACK" title="Built with">
        <div className="tech-section">
          <div className="tech-group">
            <div className="tech-group-title">Frontend</div>
            <TechBadge icon={IconCode}     name="React 18"    note="Component-based UI" />
            <TechBadge icon={IconZap}      name="Vite 5"      note="Fast build tooling" />
            <TechBadge icon={IconLayers}   name="Vanilla CSS" note="Design system" />
          </div>
          <div className="tech-group">
            <div className="tech-group-title">Backend</div>
            <TechBadge icon={IconServer}   name="FastAPI"     note="REST API framework" />
            <TechBadge icon={IconCode}     name="Python 3.14" note="Runtime" />
            <TechBadge icon={IconPackage}  name="Pydantic v2" note="Data validation" />
          </div>
          <div className="tech-group">
            <div className="tech-group-title">Machine Learning</div>
            <TechBadge icon={IconBrain}    name="XGBoost 3.4" note="ETA regression" />
            <TechBadge icon={IconDatabase} name="Pandas 3"    note="Data processing" />
            <TechBadge icon={IconTarget}   name="SciPy"       note="Linear assignment" />
          </div>
          <div className="tech-group">
            <div className="tech-group-title">Infrastructure</div>
            <TechBadge icon={IconPackage}  name="Docker"      note="Containerisation" />
            <TechBadge icon={IconServer}   name="Nginx"       note="Static serving" />
            <TechBadge icon={IconGithub}   name="GitHub"      note="Version control" />
          </div>
        </div>
      </AboutSection>

      {/* ── Section 7: Developer ─────────────────────────────────────────────── */}
      <AboutSection id="developer" eyebrow="DEVELOPER" title="Developed by">
        <div className="dev-card">
          <div className="dev-avatar" aria-hidden="true">
            <span>SS</span>
          </div>
          <div className="dev-info">
            <h3 className="dev-name">Solanki Sandeep</h3>
            <p className="dev-bio">
              Designed and developed as a full-stack machine-learning project combining predictive
              analytics, intelligent delivery operations, and modern web engineering.
              The system demonstrates end-to-end ML product thinking — from dataset generation and
              model training through API design, Dockerization, and professional frontend development.
            </p>
            <div className="dev-tags">
              <span>Machine Learning</span>
              <span>Full-Stack Development</span>
              <span>Operations Analytics</span>
              <span>Docker</span>
            </div>
          </div>
        </div>
      </AboutSection>

      {/* Footer */}
      <div className="about-footer">
        <div className="about-footer-brand">SwiftIQ</div>
        <p>AI-Powered Delivery Intelligence &amp; Optimization Platform</p>
        <small>Developed by Solanki Sandeep</small>
      </div>
    </div>
  );
}
