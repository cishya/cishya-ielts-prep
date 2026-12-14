/**
 * src/components/writing/WritingPromptView.jsx
 *
 * Prompt, instructions, and structured data visualization for IELTS Academic Writing (Task 1 & Task 2)
 * Styled with native Cishya luxury optical glass design language.
 */

import React, { useState } from 'react';
import { FileText, Table, BarChart2, Lightbulb, ChevronDown, ChevronUp, Info } from 'lucide-react';

export default function WritingPromptView({
  taskType = 'task1',
  taskTitle = '',
  promptText = '',
  instructions = '',
  structuredData = null,
  keyFeatures = [],
  keyArguments = [],
  recommendedMinutes = 20,
  minWords = 150,
}) {
  const [showTips, setShowTips] = useState(false);

  return (
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        gap: '1.25rem',
        color: '#ffffff',
      }}
    >
      {/* Header Badge & Meta */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: '0.75rem',
          borderBottom: '1px solid rgba(255, 255, 255, 0.08)',
          paddingBottom: '1rem',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem' }}>
          <span
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '0.4rem',
              padding: '0.35rem 0.85rem',
              borderRadius: '999px',
              fontSize: '0.78rem',
              fontWeight: 700,
              background: 'rgba(16, 185, 129, 0.15)',
              color: '#34d399',
              border: '1px solid rgba(16, 185, 129, 0.35)',
            }}
          >
            <FileText size={14} />
            {taskType === 'task1' ? 'Academic Task 1' : 'Academic Task 2'}
          </span>
          <span style={{ fontSize: '0.8rem', color: '#94a3b8' }}>
            Rec. time: ~{recommendedMinutes} mins · Target: {minWords}+ words
          </span>
        </div>
      </div>

      {/* Task Instructions */}
      {instructions && (
        <div
          style={{
            padding: '0.85rem 1.1rem',
            borderRadius: '12px',
            background: 'rgba(56, 189, 248, 0.1)',
            border: '1px solid rgba(56, 189, 248, 0.25)',
            color: '#bae6fd',
            fontSize: '0.85rem',
            lineHeight: 1.55,
            display: 'flex',
            alignItems: 'flex-start',
            gap: '0.75rem',
          }}
        >
          <Info size={18} color="#38bdf8" style={{ flexShrink: 0, marginTop: '2px' }} />
          <div>{instructions}</div>
        </div>
      )}

      {/* Prompt Card */}
      <div
        style={{
          padding: '1.25rem',
          borderRadius: '16px',
          background: 'rgba(255, 255, 255, 0.03)',
          border: '1px solid rgba(255, 255, 255, 0.08)',
          display: 'flex',
          flexDirection: 'column',
          gap: '0.65rem',
        }}
      >
        <span
          style={{
            fontSize: '0.72rem',
            fontWeight: 700,
            textTransform: 'uppercase',
            letterSpacing: '0.08em',
            color: '#64748b',
          }}
        >
          Question Prompt
        </span>
        <p
          style={{
            fontSize: '0.98rem',
            lineHeight: 1.65,
            color: '#f8fafc',
            margin: 0,
            fontWeight: 450,
          }}
        >
          {promptText || 'No prompt specified.'}
        </p>
      </div>

      {/* Structured Visual / Data (Task 1 Table or Chart) */}
      {structuredData && (
        <div
          style={{
            borderRadius: '16px',
            background: 'rgba(2, 6, 23, 0.65)',
            border: '1px solid rgba(255, 255, 255, 0.09)',
            padding: '1.25rem',
            display: 'flex',
            flexDirection: 'column',
            gap: '0.85rem',
          }}
        >
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '0.5rem',
              color: '#e2e8f0',
              fontWeight: 600,
              fontSize: '0.85rem',
              borderBottom: '1px solid rgba(255, 255, 255, 0.08)',
              paddingBottom: '0.65rem',
            }}
          >
            {structuredData.chartType === 'table' ? (
              <Table size={16} color="#34d399" />
            ) : (
              <BarChart2 size={16} color="#34d399" />
            )}
            <span>{structuredData.title || 'Data Illustration'}</span>
          </div>

          {/* Render Table Representation */}
          {Array.isArray(structuredData.columns) && Array.isArray(structuredData.rows) && (
            <div
              style={{
                overflowX: 'auto',
                borderRadius: '12px',
                border: '1px solid rgba(255, 255, 255, 0.08)',
              }}
            >
              <table
                style={{
                  width: '100%',
                  borderCollapse: 'collapse',
                  textAlign: 'left',
                  fontSize: '0.82rem',
                }}
              >
                <thead>
                  <tr
                    style={{
                      background: 'rgba(255, 255, 255, 0.06)',
                      borderBottom: '1px solid rgba(255, 255, 255, 0.08)',
                    }}
                  >
                    {structuredData.columns.map((col, idx) => (
                      <th
                        key={idx}
                        style={{
                          padding: '0.65rem 0.85rem',
                          fontWeight: 700,
                          color: '#f1f5f9',
                          whiteSpace: 'nowrap',
                        }}
                      >
                        {col}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {structuredData.rows.map((row, rIdx) => (
                    <tr
                      key={rIdx}
                      style={{
                        borderBottom: rIdx < structuredData.rows.length - 1 ? '1px solid rgba(255, 255, 255, 0.05)' : 'none',
                        background: rIdx % 2 === 1 ? 'rgba(255, 255, 255, 0.015)' : 'transparent',
                      }}
                    >
                      {row.map((cell, cIdx) => (
                        <td
                          key={cIdx}
                          style={{
                            padding: '0.6rem 0.85rem',
                            color: cIdx === 0 ? '#f8fafc' : '#34d399',
                            fontFamily: cIdx === 0 ? 'inherit' : 'monospace',
                            fontWeight: cIdx === 0 ? 600 : 500,
                          }}
                        >
                          {cell}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {/* Footnotes */}
          {structuredData.footnotes && (
            <p
              style={{
                fontSize: '0.74rem',
                color: '#64748b',
                fontStyle: 'italic',
                margin: '0.25rem 0 0 0',
              }}
            >
              {structuredData.footnotes}
            </p>
          )}
        </div>
      )}

      {/* Planning & Key Features Toggle (for Practice Mode) */}
      {(keyFeatures.length > 0 || keyArguments.length > 0) && (
        <div
          style={{
            borderRadius: '14px',
            border: '1px solid rgba(255, 255, 255, 0.08)',
            background: 'rgba(255, 255, 255, 0.02)',
            overflow: 'hidden',
          }}
        >
          <button
            type="button"
            onClick={() => setShowTips(!showTips)}
            style={{
              width: '100%',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              padding: '0.85rem 1rem',
              background: 'transparent',
              border: 'none',
              color: '#cbd5e1',
              cursor: 'pointer',
              fontSize: '0.82rem',
              fontWeight: 600,
              textAlign: 'left',
            }}
          >
            <span style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <Lightbulb size={16} color="#fbbf24" />
              {taskType === 'task1' ? 'Key Features Checklist (Planning Hints)' : 'Argument Framework (Planning Hints)'}
            </span>
            {showTips ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
          </button>

          {showTips && (
            <div
              style={{
                padding: '0 1rem 1rem 1rem',
                borderTop: '1px solid rgba(255, 255, 255, 0.05)',
                fontSize: '0.82rem',
                color: '#94a3b8',
                display: 'flex',
                flexDirection: 'column',
                gap: '0.5rem',
              }}
            >
              <p style={{ margin: '0.5rem 0 0.25rem 0', fontSize: '0.78rem', color: '#64748b' }}>
                {taskType === 'task1'
                  ? 'High-scoring Task 1 responses highlight these main features and trends:'
                  : 'Consider incorporating perspectives and counterarguments like:'}
              </p>
              <ul
                style={{
                  margin: 0,
                  paddingLeft: '1.25rem',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '0.4rem',
                  color: '#e2e8f0',
                }}
              >
                {(keyFeatures.length > 0 ? keyFeatures : keyArguments).map((item, idx) => (
                  <li key={idx} style={{ lineHeight: 1.5 }}>
                    {item}
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
