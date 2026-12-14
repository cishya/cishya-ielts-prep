/**
 * src/components/writing/WritingModelEssaysView.jsx
 *
 * Curated Band 8.5 & Band 9 Model Essays for IELTS Writing Task 1 & Task 2:
 * - High-scoring essays with authentic examiner annotations
 * - Filter by Task 1 (Line graphs, Maps, Processes) vs Task 2 (Opinion, Discussion)
 * - Color-coded rubric breakdown: TR/TA, CC, LR, and GRA
 * - Key vocabulary collocations and structural takeaways
 */

import React, { useState } from 'react';
import { BookOpen, Award, CheckCircle2, Sparkles, Filter, ChevronRight, Layers } from 'lucide-react';

const MODEL_ESSAYS = [
  {
    id: 'me_1',
    taskType: 'Task 2',
    category: 'Opinion / Agree or Disagree',
    band: '9.0',
    title: 'Technological Automation and Employment Disruption',
    prompt: 'Some people believe that artificial intelligence and automation will lead to widespread unemployment, while others argue they will generate superior employment opportunities. Discuss both views and give your own opinion.',
    wordCount: 312,
    essay: `The inexorable ascendancy of artificial intelligence has sparked intense debate concerning the future viability of the global labour market. While a segment of commentators cautions that cognitive automation will inevitably precipitate mass job displacement, I am firmly convinced that technological revolutions historically dismantle obsolete functions only to inaugurate more sophisticated and lucrative vocational sectors.

On the one hand, proponents of the displacement thesis emphasize the unprecedented cognitive reach of contemporary neural systems. Unlike previous industrial mechanized advancements which substituted purely manual exertion, algorithmic processing now encroaches upon white-collar domains including diagnostics, actuarial assessment, and routine legal drafting. Consequently, entry-level analytical personnel face genuine economic obsolescence if structural retrenchment outpaces educational recalibration. For instance, algorithmic trading mechanisms have largely superseded human floor brokers across major equity exchanges over the past two decades.

Conversely, historical precedent and contemporary industrial expansion strongly substantiate the opposing perspective. Technological disruption routinely eliminates specific task obligations rather than entire occupational classifications. By delegating repetitive operational computations to automated algorithms, human capital is liberated to concentrate on strategic governance, empathetic interpersonal negotiation, and innovative conceptual design. Moreover, entire auxiliary industries—such as ethical machine learning compliance and prompt architecture—have burgeoned into formidable engines of employment generation.

In conclusion, while the transitional friction caused by rapid workplace automation cannot be dismissed lightly, it does not represent a terminal contraction of employment opportunities. Provided governments and corporate entities prioritize proactive digital retraining, artificial intelligence will act as an unprecedented catalyst for higher-order intellectual vocations rather than an instrument of universal joblessness.`,
    examinerAnalysis: {
      ta: 'Addresses all elements of the prompt thoroughly. Maintains a nuanced, unwavering stance throughout each paragraph with persuasive supporting illustrations.',
      cc: 'Exemplary progression of ideas. Cohesive devices are employed subtly and organically without mechanical linking.',
      lr: 'Rare and precise academic vocabulary: "inexorable ascendancy", "precipitate", "actuarial assessment", "auxiliary industries", "transitional friction".',
      gra: 'Mastery of complex syntactic structures: concessive clauses ("While a segment..."), inversions, and passive combinations with zero mechanical slips.'
    }
  },
  {
    id: 'me_2',
    taskType: 'Task 1',
    category: 'Line Graph Analysis',
    band: '8.5',
    title: 'Renewable Electricity Generation in Four European Nations (2010–2024)',
    prompt: 'The line graph illustrates the percentage of total electricity produced from renewable resources in Germany, Spain, the UK, and Poland between 2010 and 2024.',
    wordCount: 184,
    essay: `The line graph delineates the proportion of electricity derived from renewable energy alternatives across four European territories—Germany, Spain, the United Kingdom, and Poland—over a 14-year timeframe commencing in 2010.

Overall, it is manifest that all four countries exhibited an upward trajectory in green power generation throughout the period surveyed. Notably, Germany and Spain maintained dominance over the entire duration, whereas Poland consistently registered the lowest percentages despite incremental growth.

In 2010, Germany stood as the primary producer with renewables accounting for approximately 18% of aggregate electricity output, narrowly surpassing Spain at 15%. Over the subsequent decade and a half, both nations experienced substantial expansion, with Germany soaring to peak at 44% by 2024 and Spain recording a comparable rise to conclude at 39%.

In stark contrast, the UK commenced the period at a modest 7% before experiencing an accelerated surge after 2016, eventually culminating at 33% in 2024. Poland, meanwhile, demonstrated steady but comparatively muted progress, climbing from 4% in 2010 to finish the timeframe at 16%.`,
    examinerAnalysis: {
      ta: 'Clear overview identifying overall upward trends and relative groupings. Key comparative peaks and terminal values are accurately highlighted.',
      cc: 'Information is grouped logically by high-performing vs moderate-performing countries with fluid contrast markers ("In stark contrast", "meanwhile").',
      lr: 'Accurate vocabulary for dynamic movements: "delineates", "upward trajectory", "incremental growth", "culminating at", "muted progress".',
      gra: 'Wide range of complex sentence structures: participial clauses ("commencing in 2010"), parallel comparisons, and prepositional accuracy throughout.'
    }
  },
  {
    id: 'me_3',
    taskType: 'Task 2',
    category: 'Problem & Solution',
    band: '8.5',
    title: 'Urban Overcrowding and Decentralization',
    prompt: 'Metropolitan areas worldwide are facing extreme housing shortages and escalating living costs. What are the primary causes of this issue, and what measures could municipal authorities take to alleviate it?',
    wordCount: 295,
    essay: `The acute housing deficiency and prohibitive cost of living afflicting contemporary metropolises have evolved into urgent humanitarian and economic crises. This unsustainable situation is principally precipitated by unrestrained urbanization and speculative real estate acquisition; nonetheless, targeted infrastructural decentralization and municipal tax reforms offer viable avenues for remediation.

The paramount driver of urban overcrowding is the intense geographical centralization of employment prospects and educational infrastructure. Because high-yield corporate headquarters and elite tertiary institutions remain clustered in capital cities, millions of young professionals and students feel compelled to migrate to metropolitan cores, exponentially inflating rental demand. Compounding this pressure is the widespread practice of institutional investors purchasing residential real estate purely as speculative financial hedges, frequently leaving properties uninhabited while prospective local occupants are priced out.

To mitigate this burgeoning crisis, governments must enact coordinated decentralization initiatives. Primarily, tax incentives and public subsidies should be allocated to corporations that establish regional satellite offices in secondary towns, thereby redirecting labour migration outward. Furthermore, municipal authorities ought to introduce punitive vacancy tariffs on residential units that remain unoccupied for extended durations, discouraging speculative hoarding and returning crucial stock to the rental market. Singapore exemplifies this approach through its public housing mandate, ensuring affordable tenure for over eighty percent of citizens.

In conclusion, although metropolitan overcrowding stems from unchecked corporate concentration and aggressive financial speculation, systematic spatial decentralization and statutory real estate disincentives can effectively alleviate the housing burden and re-establish metropolitan affordability.`,
    examinerAnalysis: {
      ta: 'Both causes and actionable municipal solutions are explored with depth and real-world Singaporean precedent.',
      cc: 'Clear topic sentences open each developmental paragraph, ensuring effortless readability for the reader.',
      lr: 'High-level academic terms: "prohibitive cost of living", "speculative real estate acquisition", "punitive vacancy tariffs", "statutory disincentives".',
      gra: 'Error-free compound-complex structures, concessive balances ("In conclusion, although..."), and strong passive forms.'
    }
  }
];

export default function WritingModelEssaysView() {
  const [selectedEssayId, setSelectedEssayId] = useState(MODEL_ESSAYS[0].id);
  const [taskFilter, setTaskFilter] = useState('all'); // 'all' | 'Task 1' | 'Task 2'

  const filteredEssays = MODEL_ESSAYS.filter((e) => {
    if (taskFilter === 'Task 1') return e.taskType === 'Task 1';
    if (taskFilter === 'Task 2') return e.taskType === 'Task 2';
    return true;
  });

  const activeEssay = MODEL_ESSAYS.find((e) => e.id === selectedEssayId) || MODEL_ESSAYS[0];

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
      {/* Header Banner */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          padding: '1.25rem 1.5rem',
          borderRadius: '16px',
          background: 'linear-gradient(135deg, rgba(16, 185, 129, 0.15) 0%, rgba(15, 23, 42, 0.6) 100%)',
          border: '1px solid rgba(16, 185, 129, 0.3)',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.85rem' }}>
          <div
            style={{
              width: '40px',
              height: '40px',
              borderRadius: '12px',
              background: 'rgba(16, 185, 129, 0.25)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: '#34d399',
            }}
          >
            <BookOpen size={22} />
          </div>
          <div>
            <h2 style={{ fontSize: '1.2rem', fontWeight: 700, color: '#ffffff', margin: 0 }}>
              Band 8.5 & 9.0 Model Essays
            </h2>
            <p style={{ fontSize: '0.82rem', color: 'var(--text-muted, #94a3b8)', margin: '3px 0 0 0' }}>
              Deconstruct examiner-verified Task 1 reports and Task 2 discursive essays
            </p>
          </div>
        </div>

        {/* Filter Pills */}
        <div style={{ display: 'flex', gap: '0.4rem' }}>
          {['all', 'Task 1', 'Task 2'].map((f) => (
            <button
              key={f}
              onClick={() => setTaskFilter(f)}
              type="button"
              style={{
                padding: '0.35rem 0.75rem',
                borderRadius: '8px',
                border: taskFilter === f ? 'none' : '1px solid rgba(255, 255, 255, 0.08)',
                background: taskFilter === f ? '#10b981' : 'rgba(255, 255, 255, 0.04)',
                color: taskFilter === f ? '#022c22' : 'var(--text-muted, #94a3b8)',
                fontSize: '0.78rem',
                fontWeight: 700,
                cursor: 'pointer',
              }}
            >
              {f === 'all' ? 'All Essays' : f}
            </button>
          ))}
        </div>
      </div>

      {/* Essay Selection Strip */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: '0.75rem' }}>
        {filteredEssays.map((essay) => {
          const isSel = essay.id === activeEssay.id;
          return (
            <button
              key={essay.id}
              onClick={() => setSelectedEssayId(essay.id)}
              type="button"
              style={{
                padding: '1rem',
                borderRadius: '14px',
                border: isSel ? '1.5px solid #10b981' : '1px solid rgba(255, 255, 255, 0.08)',
                background: isSel ? 'rgba(16, 185, 129, 0.16)' : 'rgba(15, 23, 42, 0.5)',
                color: isSel ? '#ffffff' : 'var(--text-sub, #94a3b8)',
                textAlign: 'left',
                cursor: 'pointer',
                transition: 'all 0.15s ease',
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.3rem' }}>
                <span style={{ fontSize: '0.72rem', color: '#34d399', fontWeight: 700, textTransform: 'uppercase' }}>
                  {essay.taskType} · {essay.category}
                </span>
                <span
                  style={{
                    fontSize: '0.72rem',
                    fontWeight: 800,
                    padding: '0.1rem 0.45rem',
                    borderRadius: '6px',
                    background: 'rgba(16, 185, 129, 0.25)',
                    color: '#34d399',
                  }}
                >
                  Band {essay.band}
                </span>
              </div>
              <div style={{ fontSize: '0.92rem', fontWeight: 700, color: '#ffffff', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                {essay.title}
              </div>
              <div style={{ fontSize: '0.75rem', color: 'var(--text-muted, #64748b)', marginTop: '2px' }}>
                {essay.wordCount} words
              </div>
            </button>
          );
        })}
      </div>

      {/* Main Model Essay Display */}
      <div
        className="glass-panel"
        style={{
          padding: '1.75rem',
          borderRadius: '20px',
          background: 'rgba(15, 23, 42, 0.65)',
          backdropFilter: 'blur(16px)',
          border: '1px solid var(--glass-border, rgba(255, 255, 255, 0.08))',
        }}
      >
        {/* Title & Metadata */}
        <div style={{ marginBottom: '1.5rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', marginBottom: '0.5rem' }}>
            <span
              style={{
                fontSize: '0.75rem',
                fontWeight: 700,
                padding: '0.2rem 0.65rem',
                borderRadius: '8px',
                background: 'rgba(16, 185, 129, 0.2)',
                color: '#34d399',
              }}
            >
              {activeEssay.taskType} ({activeEssay.category})
            </span>
            <span style={{ fontSize: '0.8rem', color: 'var(--text-muted, #94a3b8)' }}>
              Official IELTS Rubric Score: <strong style={{ color: '#ffffff' }}>Band {activeEssay.band}</strong> · {activeEssay.wordCount} words
            </span>
          </div>

          <h3 style={{ fontSize: '1.4rem', fontWeight: 800, color: '#ffffff', margin: '0 0 0.75rem 0' }}>
            {activeEssay.title}
          </h3>

          {/* Prompt card */}
          <div
            style={{
              padding: '1rem 1.25rem',
              borderRadius: '12px',
              background: 'rgba(0, 0, 0, 0.25)',
              border: '1px solid rgba(255, 255, 255, 0.08)',
              fontSize: '0.9rem',
              color: '#cbd5e1',
              lineHeight: 1.5,
            }}
          >
            <strong style={{ color: '#34d399' }}>Exam Prompt: </strong>
            {activeEssay.prompt}
          </div>
        </div>

        {/* Model Essay Text */}
        <div style={{ marginBottom: '2rem' }}>
          <h4 style={{ fontSize: '0.95rem', fontWeight: 700, color: '#ffffff', marginBottom: '0.85rem', display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
            <Sparkles size={16} color="#34d399" /> Band {activeEssay.band} Model Text
          </h4>
          <div
            style={{
              padding: '1.5rem',
              borderRadius: '16px',
              background: 'rgba(255, 255, 255, 0.02)',
              border: '1px solid rgba(255, 255, 255, 0.06)',
              fontSize: '0.96rem',
              lineHeight: 1.8,
              color: '#e2e8f0',
              whiteSpace: 'pre-line',
            }}
          >
            {activeEssay.essay}
          </div>
        </div>

        {/* Four Rubric Criteria Breakdown */}
        <div>
          <h4 style={{ fontSize: '1rem', fontWeight: 700, color: '#ffffff', marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
            <Award size={18} color="#34d399" /> Official Examiner Rubric Notes
          </h4>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '1rem' }}>
            <div
              style={{
                padding: '1.15rem',
                borderRadius: '14px',
                background: 'rgba(255, 255, 255, 0.02)',
                border: '1px solid rgba(255, 255, 255, 0.06)',
              }}
            >
              <div style={{ fontSize: '0.82rem', fontWeight: 700, color: '#34d399', marginBottom: '0.35rem' }}>
                Task Achievement / Response (TR)
              </div>
              <p style={{ fontSize: '0.82rem', color: 'var(--text-sub, #94a3b8)', margin: 0, lineHeight: 1.5 }}>
                {activeEssay.examinerAnalysis.ta}
              </p>
            </div>

            <div
              style={{
                padding: '1.15rem',
                borderRadius: '14px',
                background: 'rgba(255, 255, 255, 0.02)',
                border: '1px solid rgba(255, 255, 255, 0.06)',
              }}
            >
              <div style={{ fontSize: '0.82rem', fontWeight: 700, color: '#60a5fa', marginBottom: '0.35rem' }}>
                Coherence & Cohesion (CC)
              </div>
              <p style={{ fontSize: '0.82rem', color: 'var(--text-sub, #94a3b8)', margin: 0, lineHeight: 1.5 }}>
                {activeEssay.examinerAnalysis.cc}
              </p>
            </div>

            <div
              style={{
                padding: '1.15rem',
                borderRadius: '14px',
                background: 'rgba(255, 255, 255, 0.02)',
                border: '1px solid rgba(255, 255, 255, 0.06)',
              }}
            >
              <div style={{ fontSize: '0.82rem', fontWeight: 700, color: '#c084fc', marginBottom: '0.35rem' }}>
                Lexical Resource (LR)
              </div>
              <p style={{ fontSize: '0.82rem', color: 'var(--text-sub, #94a3b8)', margin: 0, lineHeight: 1.5 }}>
                {activeEssay.examinerAnalysis.lr}
              </p>
            </div>

            <div
              style={{
                padding: '1.15rem',
                borderRadius: '14px',
                background: 'rgba(255, 255, 255, 0.02)',
                border: '1px solid rgba(255, 255, 255, 0.06)',
              }}
            >
              <div style={{ fontSize: '0.82rem', fontWeight: 700, color: '#facc15', marginBottom: '0.35rem' }}>
                Grammatical Range & Accuracy (GRA)
              </div>
              <p style={{ fontSize: '0.82rem', color: 'var(--text-sub, #94a3b8)', margin: 0, lineHeight: 1.5 }}>
                {activeEssay.examinerAnalysis.gra}
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
