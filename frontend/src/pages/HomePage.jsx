import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  FileUp,
  Share2,
  BrainCircuit,
  Stethoscope,
  ShieldCheck,
  Activity,
  FileSearch,
  ArrowRight,
  Award,
  Languages,
  UserRound,
  UserPlus,
  History,
  Lock,
  Gauge,
  Eye,
  CheckCircle2,
} from 'lucide-react';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import Reveal from '../components/Reveal';
import { apiFetch } from '../services/api';

const QUICK_ACCESS = [
  { to: '/login', icon: UserRound, title: 'Patient Portal', desc: 'Records, inbox & sharing' },
  { to: '/login', icon: Stethoscope, title: 'Doctor Portal', desc: 'Screening & audit trail' },
  { to: '/signup', icon: UserPlus, title: 'Create Account', desc: 'Join as patient or doctor' },
];

const WHY = [
  { icon: Eye, title: 'Explainable Results', desc: 'Heatmaps and parameter breakdowns show what drove each suggestion.' },
  { icon: Gauge, title: 'Confidence Aware', desc: 'Low, medium or high confidence, and abstention on poor image quality.' },
  { icon: Lock, title: 'Zero Retention', desc: 'Doctor access to reports ends as soon as a case is replied to or closed.' },
  { icon: History, title: 'Full Audit Trail', desc: 'Every screening run and action is timestamped for accountability.' },
];

const HOW_IT_WORKS = [
  { step: '01', icon: FileUp, title: 'Patient Uploads Reports', desc: 'Upload lab reports, prescriptions or imaging — or capture multi-page photos by camera — unified into a clean PDF.' },
  { step: '02', icon: Share2, title: 'Shares with a Doctor', desc: 'Select specific records and share them with a verified clinician by name, email or department.' },
  { step: '03', icon: BrainCircuit, title: 'Doctor Runs AI Screening', desc: 'Clinicians combine shared images with structured vitals for explainable, non-diagnostic decision support.' },
  { step: '04', icon: History, title: 'Every Step Is Logged', desc: 'Screening runs and actions are recorded in a timestamped audit trail for the doctor.' },
];

const FEATURES = [
  { icon: Activity, title: 'Explainable Results', desc: 'Approximate region heatmaps and clinical parameter risk breakdowns show what influenced each suggestion.' },
  { icon: ShieldCheck, title: 'Confidence & Abstention', desc: 'Every finding reports confidence with percentages, and abstains when image quality is poor.' },
  { icon: FileSearch, title: 'Patient Record Management', desc: 'Monthly grouped timelines, doctor visit summaries and optional AI autofill for effortless organisation.' },
  { icon: Share2, title: 'Secure Sharing', desc: 'Share only the reports you choose with a clinician you have verified by their profile details.' },
  { icon: Lock, title: 'Access Removed After Reply', desc: 'Report files are removed from doctor access once a case is replied to or closed.' },
  { icon: History, title: 'Complete Audit Trail', desc: 'Every AI screening run and action is timestamped and stored for accountability.' },
];

function initials(name = '') {
  return name.split(' ').slice(0, 2).map((p) => p[0]).join('');
}

export default function HomePage() {
  const [doctors, setDoctors] = useState([]);

  useEffect(() => {
    apiFetch('/api/public/doctors')
      .then(setDoctors)
      .catch(() => {});
  }, []);

  return (
    <div>
      <Navbar />

      {/* Hero */}
      <section className="hero">
        <div className="container hero-grid">
          <div className="page-fade">
            <span className="badge badge-sage">Multimodal Clinical Decision Support</span>
            <h1>
              Smarter screening that <span>supports clinicians</span>, never replaces them.
            </h1>
            <p className="hero-sub">
              MedLink connects patients and doctors through structured medical records, secure
              sharing, and vision-plus-vitals decision support with transparent confidence and
              human review.
            </p>
            <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}>
              <Link to="/signup" className="btn btn-primary">
                Get Started <ArrowRight size={16} />
              </Link>
              <Link to="/login" className="btn btn-secondary">
                Sign In to Portal
              </Link>
            </div>
          </div>

          <div className="hero-visual" aria-hidden="true">
            <div className="float-card a">
              <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 14 }}>
                <div className="icon-bubble" style={{ width: 38, height: 38, borderRadius: 12 }}>
                  <BrainCircuit size={18} />
                </div>
                <div>
                  <div style={{ fontWeight: 700, fontSize: '0.95rem' }}>AI Screening</div>
                  <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
                    Possible findings · needs clinical confirmation
                  </div>
                </div>
              </div>
              {[['Image analysis', 78], ['Vitals correlation', 64], ['Confidence', 71]].map(([l, v]) => (
                <div key={l} style={{ marginBottom: 12 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.8rem', marginBottom: 5 }}>
                    <span style={{ color: 'var(--text-muted)' }}>{l}</span>
                    <strong>{v}%</strong>
                  </div>
                  <div className="mini-bar"><i style={{ width: `${v}%` }} /></div>
                </div>
              ))}
            </div>
            <div className="float-card b">
              <div style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
                <CheckCircle2 size={20} color="var(--primary)" />
                <div style={{ fontSize: '0.84rem', fontWeight: 600 }}>Report shared securely</div>
              </div>
            </div>
            <div className="float-card c">
              <div style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
                <History size={20} color="var(--primary)" />
                <div style={{ fontSize: '0.84rem', fontWeight: 600 }}>Audit trail updated</div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Quick access bar (glass, overlaps hero) */}
      <div className="container">
        <Reveal className="quick-bar">
          {QUICK_ACCESS.map((q) => {
            const Icon = q.icon;
            return (
              <Link key={q.title} to={q.to} className="quick-tile">
                <div className="icon-bubble"><Icon size={20} /></div>
                <div style={{ flex: 1 }}>
                  <div style={{ fontWeight: 700 }}>{q.title}</div>
                  <div style={{ fontSize: '0.82rem', color: 'var(--text-muted)' }}>{q.desc}</div>
                </div>
                <ArrowRight size={16} color="var(--primary)" />
              </Link>
            );
          })}
        </Reveal>
      </div>

      {/* About */}
      <section id="about" className="section">
        <div className="container">
          <Reveal
            className="card"
            style={{
              padding: '38px 34px',
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))',
              gap: 30,
              alignItems: 'center',
            }}
          >
            <div>
              <span className="eyebrow">About the platform</span>
              <h2 style={{ fontSize: '1.8rem', marginBottom: 12 }}>
                Built for clarity, privacy, and clinical confirmation.
              </h2>
              <p style={{ color: 'var(--text-muted)', margin: 0 }}>
                MedLink never issues definitive diagnoses. Every AI output uses cautious
                decision-support phrasing — highlighting possible findings, parameter
                disagreements and uncertainty — so clinicians stay firmly in control.
              </p>
            </div>
            <div className="grid-2" style={{ gap: 14 }}>
              <div className="card" style={{ padding: 18, background: 'var(--bg)' }}>
                <div style={{ fontSize: '1.3rem', fontWeight: 700, color: 'var(--primary)' }}>PDF-First</div>
                <div style={{ fontSize: '0.86rem', color: 'var(--text-muted)' }}>
                  Images &amp; camera captures unified into portable PDFs
                </div>
              </div>
              <div className="card" style={{ padding: 18, background: 'var(--bg)' }}>
                <div style={{ fontSize: '1.3rem', fontWeight: 700, color: 'var(--primary)' }}>Zero Retention</div>
                <div style={{ fontSize: '0.86rem', color: 'var(--text-muted)' }}>
                  Doctor access ends immediately after reply or Done
                </div>
              </div>
            </div>
          </Reveal>
        </div>
      </section>

      {/* Why choose */}
      <section className="why-strip">
        <div className="container">
          <Reveal>
            <span className="eyebrow">Why choose MedLink</span>
          </Reveal>
          <div className="why-grid" style={{ marginTop: 10 }}>
            {WHY.map((w, i) => {
              const Icon = w.icon;
              return (
                <Reveal key={w.title} delay={i * 80} className="why-item">
                  <div className="icon-bubble"><Icon size={20} /></div>
                  <div>
                    <h4>{w.title}</h4>
                    <p>{w.desc}</p>
                  </div>
                </Reveal>
              );
            })}
          </div>
        </div>
      </section>

      {/* How it works */}
      <section id="how-it-works" className="section">
        <div className="container">
          <Reveal className="section-head">
            <div>
              <span className="eyebrow">Simple by design</span>
              <h2>How it works</h2>
              <p>A clear clinical loop from patient upload to verified clinician review.</p>
            </div>
          </Reveal>
          <div className="grid-4">
            {HOW_IT_WORKS.map((item, i) => {
              const Icon = item.icon;
              return (
                <Reveal key={item.step} delay={i * 90} className="card lift step-card">
                  <div className="step-art">
                    <span className="step-num">STEP {item.step}</span>
                    <Icon size={40} strokeWidth={1.6} />
                  </div>
                  <div className="step-body">
                    <h3 style={{ fontSize: '1.05rem', marginBottom: 6 }}>{item.title}</h3>
                    <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem', margin: 0 }}>{item.desc}</p>
                  </div>
                </Reveal>
              );
            })}
          </div>
        </div>
      </section>

      {/* Clinicians */}
      <section id="doctors" className="section">
        <div className="container">
          <Reveal className="section-head">
            <div>
              <span className="eyebrow">Verified clinicians</span>
              <h2>Meet the specialists on MedLink</h2>
            </div>
            <Link to="/signup" className="btn btn-secondary btn-sm">
              Join as a Doctor
            </Link>
          </Reveal>

          {doctors.length === 0 ? (
            <Reveal className="card" style={{ color: 'var(--text-muted)' }}>
              Registered clinicians will appear here.
            </Reveal>
          ) : (
            <div className="grid-3">
              {doctors.map((doc, i) => (
                <Reveal key={doc._id} delay={(i % 3) * 80} className="card lift doc-card">
                  <div className="doc-top">
                    <div style={{ display: 'flex', alignItems: 'center', gap: 14, marginBottom: 14 }}>
                      <div className="avatar">
                        {doc.profilePicture ? (
                          <img
                            src={doc.profilePicture}
                            alt={doc.name}
                            style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                          />
                        ) : (
                          initials(doc.name)
                        )}
                      </div>
                      <div>
                        <h3 style={{ fontSize: '1.06rem', marginBottom: 4 }}>{doc.name}</h3>
                        <span className="badge badge-blue">{doc.department || 'General'}</span>
                      </div>
                    </div>
                    <p style={{ fontSize: '0.9rem', color: 'var(--text-muted)', marginBottom: 16 }}>
                      {doc.bio ||
                        'Experienced clinician providing structured report review and decision-support screening.'}
                    </p>
                  </div>
                  <div
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      padding: '13px 22px',
                      borderTop: '1px solid var(--border)',
                      background: 'var(--bg)',
                      fontSize: '0.82rem',
                      color: 'var(--text-muted)',
                    }}
                  >
                    <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5 }}>
                      <Award size={14} /> {doc.experienceYears || 6}+ yrs exp
                    </span>
                    <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5 }}>
                      <Languages size={14} /> {(doc.languages || ['English']).join(', ')}
                    </span>
                  </div>
                </Reveal>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Features */}
      <section id="features" className="section">
        <div className="container">
          <Reveal className="section-head">
            <div>
              <span className="eyebrow">Core capabilities</span>
              <h2>Designed around safety and explainability</h2>
              <p>Strict role-based data boundaries with a human always in the loop.</p>
            </div>
          </Reveal>
          <div className="grid-3">
            {FEATURES.map((f, i) => {
              const Icon = f.icon;
              return (
                <Reveal key={f.title} delay={(i % 3) * 80} className="card lift">
                  <div className="icon-bubble" style={{ marginBottom: 14 }}>
                    <Icon size={20} />
                  </div>
                  <h3 style={{ fontSize: '1.05rem', marginBottom: 6 }}>{f.title}</h3>
                  <p style={{ fontSize: '0.9rem', color: 'var(--text-muted)', margin: 0 }}>{f.desc}</p>
                </Reveal>
              );
            })}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="section">
        <div className="container">
          <Reveal className="cta-banner">
            <div style={{ position: 'relative', zIndex: 1 }}>
              <h2>Ready to simplify your records and reviews?</h2>
              <p>Create a free account as a patient or a doctor and explore the demo portal.</p>
            </div>
            <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}>
              <Link to="/signup" className="btn btn-white">
                Create Account
              </Link>
              <Link to="/login" className="btn btn-outline-white">
                Sign In
              </Link>
            </div>
          </Reveal>
        </div>
      </section>

      <Footer />
    </div>
  );
}
