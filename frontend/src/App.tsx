import { useState } from 'react'
import type { AnalysisResponse, DeleteResponse, GenerateResponse } from './types'

const API_BASE = import.meta.env.VITE_API_BASE_URL || ''

type TabKey = 'upload' | 'analysis' | 'evidence' | 'improve' | 'editor' | 'export' | 'privacy'

const DEMO_JD = `Senior Backend & ML Engineer (Python / FastAPI)

Required Qualifications
- 3+ years of software or ML engineering experience in Python.
- Strong production experience with FastAPI and REST APIs.
- Solid proficiency with PostgreSQL, SQL, and Docker.
- Hands-on experience building ML pipelines with scikit-learn and pandas.
- Experience deploying services on Kubernetes.
- Bachelor's degree in Computer Science or equivalent field.

Preferred Qualifications
- Familiarity with MLflow and LightGBM.
- AWS certification.

Key Responsibilities
- Design, build, and optimize low-latency Python REST APIs and microservices.
- Build reproducible ML evaluation and calibration pipelines.
- Maintain automated CI/CD workflows and unit/integration test suites.`

const DEMO_RESUME_TXT = `Alex Morgan (Synthetic Demo)
alex.morgan.demo@example.invalid | +1-555-010-2026 | Austin, TX

SUMMARY
Backend and Machine Learning Engineer with 3+ years building Python REST APIs and CPU-efficient NLP pipelines.

EXPERIENCE
Software Engineer | Northstar Analytics | Jan 2024 - Present
- Built FastAPI microservices serving 120 requests/sec with PostgreSQL and Docker, reducing p95 latency by 35%.
- Designed scikit-learn text classification pipelines with grouped cross-validation and calibration.
- Automated CI/CD test suites using GitHub Actions and pytest, raising test coverage to 88%.

Junior Data Engineer | Clearpath Systems | Jun 2022 - Dec 2023
- Developed Python ETL scripts in pandas processing 250,000 daily records with automated schema validation.

EDUCATION
B.S. in Computer Science | State Technical University | 2018 - 2022

SKILLS
Python, FastAPI, PostgreSQL, SQL, Docker, scikit-learn, pandas, Git, GitHub Actions, REST APIs, pytest`

export default function App() {
  const [activeTab, setActiveTab] = useState<TabKey>('upload')
  const [resumeFile, setResumeFile] = useState<File | null>(null)
  const [jdText, setJdText] = useState('')
  const [saveResume, setSaveResume] = useState(false)

  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [analysis, setAnalysis] = useState<AnalysisResponse | null>(null)

  const [confirmedSkills, setConfirmedSkills] = useState<string[]>([])
  const [summaryOverride, setSummaryOverride] = useState('')
  const [userApproved, setUserApproved] = useState(false)
  const [outputFormat, setOutputFormat] = useState<'latex' | 'docx' | 'pdf'>('latex')
  const [generated, setGenerated] = useState<GenerateResponse | null>(null)
  const [deleteResult, setDeleteResult] = useState<DeleteResponse | null>(null)

  const loadSyntheticDemo = () => {
    const file = new File([DEMO_RESUME_TXT], 'synthetic_demo_resume.txt', { type: 'text/plain' })
    setResumeFile(file)
    setJdText(DEMO_JD)
    setError(null)
    setActiveTab('upload')
  }

  const runAnalysis = async () => {
    if (!resumeFile) {
      setError('Please upload a PDF, DOCX, or TXT resume (or click Load Demo ↗).')
      return
    }
    if (!jdText.trim()) {
      setError('Please paste a job description.')
      return
    }
    setLoading(true)
    setError(null)
    setDeleteResult(null)
    setGenerated(null)

    try {
      const form = new FormData()
      form.append('file', resumeFile)
      form.append('jd_text', jdText)
      form.append('save_resume', String(saveResume))

      const resp = await fetch(`${API_BASE}/api/v1/analyses`, {
        method: 'POST',
        body: form,
      })
      const data = await resp.json()
      if (!resp.ok) {
        throw new Error(data.detail || 'Analysis request failed.')
      }
      setAnalysis(data as AnalysisResponse)
      setConfirmedSkills([])
      setUserApproved(false)
      setActiveTab('analysis')
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unexpected error during analysis.')
    } finally {
      setLoading(false)
    }
  }

  const toggleConfirmedSkill = (skill: string) => {
    setConfirmedSkills((prev) =>
      prev.includes(skill) ? prev.filter((s) => s !== skill) : [...prev, skill]
    )
  }

  const runRegenerate = async () => {
    if (!analysis?.resume_id) return
    if (!userApproved) {
      setError('Please confirm the truthfulness checkbox before generating a revised resume.')
      return
    }
    setLoading(true)
    setError(null)
    try {
      const resp = await fetch(`${API_BASE}/api/v1/resumes/${analysis.resume_id}/generate`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          output_format: outputFormat,
          user_confirmed_skills: confirmedSkills,
          approved_summary_override: summaryOverride.trim() || null,
          user_approved: userApproved,
        }),
      })
      const data = await resp.json()
      if (!resp.ok) {
        throw new Error(data.detail || 'Resume generation failed.')
      }
      setGenerated(data as GenerateResponse)
      setActiveTab('export')
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unexpected error generating resume.')
    } finally {
      setLoading(false)
    }
  }

  const downloadGeneratedFile = () => {
    if (!generated) return
    const binary = atob(generated.file_base64)
    const bytes = new Uint8Array(binary.length)
    for (let i = 0; i < binary.length; i++) {
      bytes[i] = binary.charCodeAt(i)
    }
    const mimeMap = {
      latex: 'application/x-tex',
      docx: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
      pdf: 'application/pdf',
    }
    const blob = new Blob([bytes], { type: mimeMap[generated.output_format] })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = generated.filename
    a.click()
    URL.revokeObjectURL(url)
  }

  const runDeleteResume = async () => {
    if (!analysis?.resume_id) return
    setLoading(true)
    setError(null)
    try {
      const resp = await fetch(`${API_BASE}/api/v1/resumes/${analysis.resume_id}`, {
        method: 'DELETE',
      })
      const data = await resp.json()
      if (!resp.ok) {
        throw new Error(data.detail || 'Deletion failed.')
      }
      setDeleteResult(data as DeleteResponse)
      setAnalysis(null)
      setGenerated(null)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unexpected deletion error.')
    } finally {
      setLoading(false)
    }
  }

  const tabs: Array<{ key: TabKey; num: string; label: string; disabled?: boolean }> = [
    { key: 'upload', num: '01', label: 'Upload' },
    { key: 'analysis', num: '02', label: 'Analysis', disabled: !analysis },
    { key: 'evidence', num: '03', label: 'Evidence', disabled: !analysis },
    { key: 'improve', num: '04', label: 'Improve', disabled: !analysis },
    { key: 'editor', num: '05', label: 'Editor', disabled: !analysis },
    { key: 'export', num: '06', label: 'Export', disabled: !generated },
    { key: 'privacy', num: '07', label: 'Privacy' },
  ]

  return (
    <>
      {/* Full-bleed organic SVG blob canvas matching the reference palette */}
      <div className="canvas-bg" aria-hidden="true">
        <svg viewBox="0 0 1440 900" preserveAspectRatio="xMidYMid slice">
          <defs>
            <linearGradient id="baseGrad" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#2d7fff" />
              <stop offset="48%" stopColor="#7a4ff5" />
              <stop offset="100%" stopColor="#ff4fa3" />
            </linearGradient>
          </defs>
          <rect width="1440" height="900" fill="url(#baseGrad)" />
          {/* Top-left electric lime organic sweep */}
          <path
            d="M-120,-80 C240,-120 420,110 260,310 C130,470 -80,420 -160,260 Z"
            fill="#d6eb35"
            opacity="0.92"
          />
          {/* Bottom-left electric lime organic wave */}
          <path
            d="M-100,620 C160,540 360,680 310,960 L-140,960 Z"
            fill="#d6eb35"
            opacity="0.88"
          />
          {/* Soft periwinkle center framing blob */}
          <ellipse cx="760" cy="420" rx="430" ry="330" fill="#5a7cff" opacity="0.32" />
          {/* Hot pink right-edge organic sweep */}
          <path
            d="M1180,-60 C1520,60 1540,560 1240,940 C1080,760 1120,380 1180,-60 Z"
            fill="#ff5ba8"
            opacity="0.65"
          />
        </svg>
      </div>

      {/* Subtle editorial ambient edge notes */}
      <div className="edge-note-left" aria-hidden="true">
        EVIDENCE FIRST &middot; TRUTHFUL RESUME ANALYSIS
      </div>
      <div className="edge-note-right" aria-hidden="true">
        zero fabricated facts. &#8599;
      </div>

      <div className="app-shell">
        {/* Top Utility Bar */}
        <header className="top-bar">
          <div className="brand-mark">
            ats<sup>&reg;</sup>
          </div>
          <div className="top-actions">
            <button type="button" className="btn-glass" onClick={() => setActiveTab('privacy')}>
              Privacy &amp; Purge
            </button>
            <button type="button" className="btn-dark-pill" onClick={loadSyntheticDemo}>
              Load Demo <span>&#8599;</span>
            </button>
          </div>
        </header>

        {/* Centered Editorial Hero */}
        <section className="hero">
          <div className="hero-emblem-wrap">
            <div className="hero-emblem">&lt;/&gt;</div>
            <div className="hero-star-badge">&#10035;</div>
          </div>
          <h1>
            Resume ATS Analyzer<span className="lime-dot">.</span>
          </h1>
          <p className="hero-role">Job Match Estimate &amp; Separate Parseability Audit</p>
          <p className="hero-desc">
            Compare your resume against any job description with evidence spans, audit document extraction
            separately, and export clean LaTeX, DOCX, or PDF resumes without invented claims.
          </p>
          <div className="status-pill">
            <span className="status-dot" />
            CPU-First Engine &middot; Transient Privacy by Default
          </div>
        </section>

        {/* Honest Product Positioning Strip */}
        <div className="notice-strip" role="note">
          <strong>Important Positioning &#10035;</strong> Outputs an internally validated{' '}
          <strong>Job Match Estimate</strong> and a separate <strong>Resume Parseability</strong> score. It
          does not reproduce confidential employer ATS rules and never guarantees an interview.
        </div>

        {/* Floating Pill Navigation */}
        <nav className="nav-pills" aria-label="Product Screens">
          {tabs.map((t) => (
            <button
              key={t.key}
              type="button"
              className={`nav-pill ${activeTab === t.key ? 'active' : ''}`}
              disabled={t.disabled}
              onClick={() => setActiveTab(t.key)}
            >
              <span className="nav-num">{t.num}</span>
              {t.label}
            </button>
          ))}
        </nav>

        {error && (
          <div className="error-box" role="alert">
            {error}
          </div>
        )}

        {/* 01. UPLOAD */}
        {activeTab === 'upload' && (
          <section className="card">
            <p className="card-eyebrow">STEP 01 &middot; INPUT &amp; VALIDATION</p>
            <h2>Upload Resume &amp; Job Description</h2>
            <p className="muted-text">
              Supports PDF, DOCX, and TXT (max 5 MB, 20 pages). Files are validated for signatures, macros,
              ZIP bombs, and prompt injection.
            </p>

            <label className="field-label" htmlFor="resume-file">
              Resume Document
            </label>
            <div className="dropzone">
              <div style={{ display: 'flex', alignItems: 'center', gap: 14, flex: 1 }}>
                <div className="dropzone-icon">&#8679;</div>
                <div>
                  <div style={{ fontWeight: 800, fontSize: '0.94rem' }}>
                    {resumeFile ? resumeFile.name : 'Choose a PDF, DOCX, or TXT resume'}
                  </div>
                  <div className="muted-text" style={{ margin: 0 }}>
                    {resumeFile
                      ? `${Math.max(1, Math.round(resumeFile.size / 1024))} KB ready for parsing`
                      : 'Processed transiently in memory unless you opt in below'}
                  </div>
                </div>
              </div>
              <input
                id="resume-file"
                type="file"
                accept=".pdf,.docx,.txt"
                onChange={(e) => setResumeFile(e.target.files?.[0] || null)}
                style={{ maxWidth: 210 }}
              />
            </div>

            <label className="field-label" htmlFor="jd-text">
              Target Job Description
            </label>
            <textarea
              id="jd-text"
              rows={9}
              value={jdText}
              onChange={(e) => setJdText(e.target.value)}
              placeholder="Paste the full job description (required qualifications, preferred skills, responsibilities)..."
            />

            <label className="checkbox-row">
              <input
                type="checkbox"
                checked={saveResume}
                onChange={(e) => setSaveResume(e.target.checked)}
              />
              <span>
                <strong>Optional:</strong> Temporarily save uploaded file on disk (leave unchecked for
                transient processing only).
              </span>
            </label>

            <div className="row-actions" style={{ marginTop: 16 }}>
              <button type="button" className="btn-forest" onClick={runAnalysis} disabled={loading}>
                {loading ? 'Analyzing Resume...' : 'Analyze Resume vs JD ↗'}
              </button>
              <button type="button" className="btn-outline" onClick={loadSyntheticDemo}>
                Fill Synthetic Demo (No PII)
              </button>
            </div>
          </section>
        )}

        {/* 02. ANALYSIS */}
        {activeTab === 'analysis' && analysis && (
          <>
            <div className="grid-2">
              <section className="card">
                <p className="card-eyebrow">COMPATIBILITY &middot; SEPARATE FROM PARSEABILITY</p>
                <h3>Job Match Estimate</h3>
                <div className="score-hero-num">
                  {analysis.match_score}
                  <span> / 100</span>
                </div>
                <p style={{ margin: '0 0 12px', fontWeight: 600 }}>{analysis.one_line_summary}</p>
                <div>
                  <span className="badge lime">Confidence: {analysis.confidence_level}</span>
                  <span className="badge">
                    Band: {analysis.confidence_band[0]}–{analysis.confidence_band[1]}
                  </span>
                  <span className="badge">Baseline: {analysis.baseline_score}/100</span>
                  {analysis.ml_calibrated_score !== null && (
                    <span className="badge good">Calibrated ML: {analysis.ml_calibrated_score}/100</span>
                  )}
                  {analysis.domain_compatibility_prob !== null && (
                    <span className="badge">
                      Domain Aux: {Math.round(analysis.domain_compatibility_prob * 100)}%
                    </span>
                  )}
                </div>
              </section>

              <section className="card">
                <p className="card-eyebrow">EXTRACTION AUDIT &middot; INDEPENDENT SCORE</p>
                <h3>Resume Parseability</h3>
                <div className="score-hero-num">
                  {analysis.parseability.score}
                  <span> / 100</span>
                </div>
                <div style={{ marginBottom: 10 }}>
                  <span className={`badge ${analysis.parseability.status}`}>
                    {analysis.parseability.status.toUpperCase()}
                  </span>
                  <span className="badge">Pages: {analysis.parseability.page_count}</span>
                  <span className="badge">
                    Sections: {analysis.parseability.sections_detected.length}
                  </span>
                </div>
                <p className="muted-text" style={{ marginBottom: 8 }}>
                  Detected: {analysis.parseability.sections_detected.join(', ') || 'None'}
                </p>
                {analysis.parseability.issues.length > 0 && (
                  <ul style={{ margin: '6px 0 0', paddingLeft: 18, fontSize: '0.86rem' }}>
                    {analysis.parseability.issues.map((iss, i) => (
                      <li key={i}>{iss}</li>
                    ))}
                  </ul>
                )}
                {analysis.parseability.anti_gaming_flags.length > 0 && (
                  <div className="error-box" style={{ marginTop: 12, marginBottom: 0 }}>
                    <strong>Anti-Gaming / Quality Flags:</strong>
                    <ul style={{ margin: '6px 0 0', paddingLeft: 18 }}>
                      {analysis.parseability.anti_gaming_flags.map((f, i) => (
                        <li key={i}>{f}</li>
                      ))}
                    </ul>
                  </div>
                )}
              </section>
            </div>

            <section className="card">
              <p className="card-eyebrow">WEIGHTED RUBRIC &middot; PROPORTIONAL REDISTRIBUTION</p>
              <h2>7-Component Score Breakdown</h2>
              <div className="editorial-list">
                {analysis.components.map((comp, index) => {
                  const pct = comp.max_score > 0 ? Math.round((comp.score / comp.max_score) * 100) : 0
                  return (
                    <div key={comp.name} className="editorial-row">
                      <div className="row-idx">{String(index + 1).padStart(2, '0')}</div>
                      <div>
                        <div className="row-title" style={{ textTransform: 'capitalize' }}>
                          {comp.name.replace(/_/g, ' ')}
                        </div>
                        <div className="progress-track">
                          <div className="progress-fill" style={{ width: `${pct}%` }} />
                        </div>
                        <div className="muted-text" style={{ margin: 0 }}>
                          {comp.notes}
                        </div>
                      </div>
                      <div style={{ textAlign: 'right', fontWeight: 800, fontSize: '0.9rem' }}>
                        {comp.applicable ? `${comp.score} / ${comp.max_score}` : 'N/A'}
                      </div>
                    </div>
                  )
                })}
              </div>
              <p className="muted-text" style={{ marginTop: 16, marginBottom: 0 }}>
                <strong>Traceability:</strong> model={analysis.model_version} &middot; taxonomy=
                {analysis.taxonomy_version} &middot; fingerprint={analysis.input_fingerprint} &middot;
                TF-IDF={analysis.lexical_signals.tfidf_cosine} &middot; BM25=
                {analysis.lexical_signals.bm25_similarity}
              </p>
            </section>
          </>
        )}

        {/* 03. EVIDENCE */}
        {activeTab === 'evidence' && analysis && (
          <section className="card">
            <p className="card-eyebrow">STEP 03 &middot; SOURCE TRACEABILITY</p>
            <h2>Matched Evidence &amp; Not-Evidenced Items</h2>
            <p className="muted-text">
              &ldquo;Not evidenced in this resume&rdquo; means the text did not contain a verifiable match
              &mdash; it never implies you lack the skill.
            </p>
            <div className="editorial-list">
              {analysis.components.map((comp, idx) => (
                <div key={comp.name} className="editorial-row">
                  <div className="row-idx">{String(idx + 1).padStart(2, '0')}</div>
                  <div>
                    <div className="row-title" style={{ textTransform: 'capitalize' }}>
                      {comp.name.replace(/_/g, ' ')}{' '}
                      <span className="badge">confidence: {comp.confidence}</span>
                    </div>
                    <div style={{ marginBottom: 6 }}>
                      <strong>Matched: </strong>
                      {comp.matched.length
                        ? comp.matched.map((m) => (
                            <span key={m} className="badge good">
                              {m}
                            </span>
                          ))
                        : 'None'}
                    </div>
                    <div style={{ marginBottom: 6 }}>
                      <strong>Not evidenced: </strong>
                      {comp.not_evidenced.length
                        ? comp.not_evidenced.map((m) => (
                            <span key={m} className="badge warning">
                              {m}
                            </span>
                          ))
                        : 'None'}
                    </div>
                    {comp.evidence.length > 0 && (
                      <ul style={{ margin: '6px 0 0', paddingLeft: 18, fontSize: '0.84rem' }}>
                        {comp.evidence.map((ev, i) => (
                          <li key={i}>{ev}</li>
                        ))}
                      </ul>
                    )}
                  </div>
                  <div className="row-arrow">&#8599;</div>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* 04. IMPROVE */}
        {activeTab === 'improve' && analysis && (
          <div className="grid-2">
            <section className="card">
              <p className="card-eyebrow">STEP 04 &middot; PRIORITIZED ACTION PLAN</p>
              <h2>Recommendations</h2>
              <div className="editorial-list">
                {analysis.recommendations.map((rec, idx) => (
                  <div key={rec.id} className="editorial-row">
                    <div className="row-idx">{String(idx + 1).padStart(2, '0')}</div>
                    <div>
                      <div style={{ marginBottom: 4 }}>
                        <span className={`badge ${rec.priority}`}>{rec.priority.toUpperCase()}</span>
                        <span className="badge">
                          {rec.safe_to_apply ? 'Safe Structural Edit' : 'Needs Confirmation'}
                        </span>
                      </div>
                      <div className="row-title">{rec.title}</div>
                      <p style={{ margin: '0 0 4px', fontSize: '0.88rem' }}>{rec.reason}</p>
                      <p className="muted-text" style={{ margin: 0 }}>
                        <strong>Source:</strong> {rec.evidence_source} &middot;{' '}
                        <strong>Next step:</strong> {rec.suggested_action}
                      </p>
                    </div>
                    <div className="row-arrow">&#8599;</div>
                  </div>
                ))}
              </div>
            </section>

            <section className="card">
              <p className="card-eyebrow">TRUTHFULNESS GUARDRAIL</p>
              <h2>Skills to Develop / Confirm</h2>
              <p className="muted-text">
                Unsupported JD skills are never auto-inserted. Check only the skills you genuinely have
                real experience with before proceeding to the editor.
              </p>
              {analysis.skills_to_develop_or_confirm.length === 0 ? (
                <p style={{ fontWeight: 700, color: 'var(--forest)' }}>
                  All detected JD skills are already evidenced in your resume.
                </p>
              ) : (
                analysis.skills_to_develop_or_confirm.map((item) => (
                  <label key={item.skill} className="checkbox-row">
                    <input
                      type="checkbox"
                      checked={confirmedSkills.includes(item.skill)}
                      onChange={() => toggleConfirmedSkill(item.skill)}
                    />
                    <span>
                      <strong>{item.skill}</strong>{' '}
                      <span className="badge">{item.requirement_type}</span>
                      <div className="muted-text" style={{ margin: 0 }}>
                        {item.guidance}
                      </div>
                    </span>
                  </label>
                ))
              )}
              <button
                type="button"
                className="btn-forest"
                style={{ width: '100%', marginTop: 12 }}
                onClick={() => setActiveTab('editor')}
              >
                Continue to Resume Editor &#8599;
              </button>
            </section>
          </div>
        )}

        {/* 05. EDITOR */}
        {activeTab === 'editor' && analysis && (
          <section className="card">
            <p className="card-eyebrow">STEP 05 &middot; USER APPROVAL GATE</p>
            <h2>Truthful Resume Editor</h2>
            <p className="muted-text">
              Generated files use only verified original resume facts and your explicitly confirmed
              additions below.
            </p>

            <p style={{ marginBottom: 14 }}>
              <strong>Confirmed skills to include:</strong>{' '}
              {confirmedSkills.length
                ? confirmedSkills.map((sk) => (
                    <span key={sk} className="badge lime">
                      {sk}
                    </span>
                  ))
                : 'None (original skills preserved untouched)'}
            </p>

            <label className="field-label" htmlFor="summary-override">
              Optional Approved Summary Override
            </label>
            <textarea
              id="summary-override"
              rows={4}
              value={summaryOverride}
              onChange={(e) => setSummaryOverride(e.target.value)}
              placeholder="Leave blank to keep your original summary verbatim..."
            />

            <label className="field-label" htmlFor="export-format">
              Export Format (Clean Single-Column ATS-Readable Template)
            </label>
            <select
              id="export-format"
              value={outputFormat}
              onChange={(e) => setOutputFormat(e.target.value as 'latex' | 'docx' | 'pdf')}
            >
              <option value="latex">LaTeX (.tex) — Escaped &amp; Syntax-Validated</option>
              <option value="docx">Word Document (.docx) — Re-Parsed Post-Export</option>
              <option value="pdf">PDF (.pdf) — Re-Parsed via PyMuPDF</option>
            </select>

            <label className="checkbox-row">
              <input
                type="checkbox"
                checked={userApproved}
                onChange={(e) => setUserApproved(e.target.checked)}
              />
              <span>
                I confirm that every selected addition is truthful and approve generating the revised
                resume.
              </span>
            </label>

            <button
              type="button"
              className="btn-forest"
              onClick={runRegenerate}
              disabled={loading || !userApproved}
              style={{ marginTop: 8 }}
            >
              {loading ? 'Generating & Re-Parsing...' : 'Generate Revised Resume ↗'}
            </button>
          </section>
        )}

        {/* 06. EXPORT */}
        {activeTab === 'export' && generated && (
          <section className="card">
            <p className="card-eyebrow">STEP 06 &middot; VERIFIED EXPORT &amp; DIFF</p>
            <h2>Download &amp; Re-Parse Integrity Check</h2>
            <div className="row-actions" style={{ marginBottom: 18 }}>
              <button type="button" className="btn-forest" onClick={downloadGeneratedFile}>
                Download {generated.filename} &#8599;
              </button>
              <span className="badge lime">Format: {generated.output_format.toUpperCase()}</span>
            </div>

            <h3>Post-Export Validation</h3>
            <pre className="diff-box">{JSON.stringify(generated.validation, null, 2)}</pre>

            <h3 style={{ marginTop: 18 }}>Change Log &amp; Evidence Sources</h3>
            <div className="editorial-list" style={{ marginBottom: 16 }}>
              {generated.change_log.map((c, idx) => (
                <div key={idx} className="editorial-row">
                  <div className="row-idx">{String(idx + 1).padStart(2, '0')}</div>
                  <div>
                    <div className="row-title" style={{ textTransform: 'capitalize' }}>
                      {c.section}
                    </div>
                    <div style={{ fontSize: '0.88rem' }}>{c.change}</div>
                    <div className="muted-text" style={{ margin: 0 }}>
                      Evidence: {c.evidence_source}
                    </div>
                  </div>
                  <div className="row-arrow">&#10003;</div>
                </div>
              ))}
            </div>

            <h3>Before / After Unified Diff</h3>
            <pre className="diff-box">
              {generated.diff_unified || 'No text changes (clean single-column layout export).'}
            </pre>
          </section>
        )}

        {/* 07. PRIVACY */}
        {activeTab === 'privacy' && (
          <section className="card">
            <p className="card-eyebrow">STEP 07 &middot; PRIVACY &amp; VERIFIED PURGE</p>
            <h2>Data Retention &amp; Deletion</h2>
            <p className="muted-text">
              Uploads default to transient processing and raw resume text is never logged. Use the button
              below to immediately purge your resume record, linked analyses, and any saved file on disk.
            </p>

            {analysis?.resume_id ? (
              <button
                type="button"
                className="btn-danger"
                onClick={runDeleteResume}
                disabled={loading}
              >
                {loading
                  ? 'Purging Records...'
                  : `Delete Resume & Linked Analyses (${analysis.resume_id.slice(0, 8)}...)`}
              </button>
            ) : (
              <p style={{ fontWeight: 700, color: 'var(--forest)' }}>
                No active resume session is currently stored in this browser session.
              </p>
            )}

            {deleteResult && (
              <div
                style={{
                  marginTop: 16,
                  padding: 16,
                  borderRadius: 16,
                  background: '#ecfdf5',
                  border: '1.5px solid #86efac',
                }}
              >
                <strong style={{ color: 'var(--forest)' }}>Verified Purge Complete &#10003;</strong>
                <ul style={{ margin: '8px 0 0', paddingLeft: 18, fontSize: '0.88rem' }}>
                  <li>Resume ID purged: {deleteResult.resume_id}</li>
                  <li>Linked analyses deleted: {deleteResult.purged_analyses_count}</li>
                  <li>File removed from disk: {String(deleteResult.purged_file_on_disk)}</li>
                  <li>Verified absent from DB: {String(deleteResult.verified_db_absent)}</li>
                </ul>
              </div>
            )}
          </section>
        )}

        <footer className="footer-caption">
          AI Resume ATS Analyzer &amp; Optimizer &#10035; Built for truthful, evidence-backed job seeking
          <small>
            CPU-first reproducible ML &middot; Separate Job Match Estimate &amp; Resume Parseability
          </small>
        </footer>
      </div>
    </>
  )
}
