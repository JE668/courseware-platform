import type { QuestionOption } from '@courseware/core/types';
import { useState } from 'react';
import { useCoursewareStore } from '../stores/coursewareStore';

interface QuestionPanelProps {
  onClose: () => void;
}

export function QuestionPanel({ onClose }: QuestionPanelProps) {
  const { currentUnit, getQuestions } = useCoursewareStore();
  const questions = getQuestions();
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [submitted, setSubmitted] = useState<Record<string, boolean>>({});
  const [showResults, setShowResults] = useState(false);

  if (!currentUnit || questions.length === 0) {
    return (
      <div className="panel">
        <h3 className="panel-title">练习题</h3>
        <p style={{ color: '#64748b', fontSize: '0.875rem' }}>本课件暂无练习题</p>
      </div>
    );
  }

  const handleAnswer = (questionId: string, optionKey: string) => {
    setAnswers((prev) => ({ ...prev, [questionId]: optionKey }));
  };

  const handleSubmit = (questionId: string) => {
    setSubmitted((prev) => ({ ...prev, [questionId]: true }));
  };

  const handleShowResults = () => {
    setShowResults(true);
  };

  const correctCount = questions.filter((q) => answers[q.id] === q.correctAnswer).length;
  const totalCount = questions.length;

  return (
    <div className="panel">
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          marginBottom: '0.75rem',
        }}
      >
        <h3 className="panel-title" style={{ margin: 0 }}>
          练习题 ({correctCount}/{totalCount} 正确)
        </h3>
        <button
          onClick={onClose}
          style={{
            background: 'transparent',
            border: 'none',
            color: '#94a3b8',
            fontSize: '1.25rem',
            cursor: 'pointer',
            padding: '0.25rem',
          }}
        >
          ✕
        </button>
      </div>

      {showResults && (
        <div
          style={{
            padding: '1rem',
            background: 'rgba(34, 197, 94, 0.1)',
            border: '1px solid #22c55e',
            borderRadius: '8px',
            marginBottom: '1rem',
            textAlign: 'center',
          }}
        >
          <div style={{ fontSize: '2rem', fontWeight: '700', color: '#22c55e' }}>
            {correctCount} / {totalCount}
          </div>
          <div style={{ color: '#86efac', marginTop: '0.5rem' }}>
            {correctCount === totalCount ? '太棒了！全部答对！' : '继续努力，复习相关知识点'}
          </div>
          <button
            onClick={() => {
              setSubmitted({});
              setAnswers({});
              setShowResults(false);
            }}
            style={{
              marginTop: '1rem',
              padding: '0.5rem 1rem',
              background: '#22c55e',
              border: 'none',
              color: 'white',
              borderRadius: '6px',
              cursor: 'pointer',
            }}
          >
            重新练习
          </button>
        </div>
      )}

      <div style={{ maxHeight: '400px', overflowY: 'auto' }}>
        {questions.map((question, index) => (
          <div key={question.id} className="question-item">
            <div className="question-text">
              <strong>题目 {index + 1}:</strong> {question.stem}
            </div>

            <div className="question-options">
              {question.options?.map((option: QuestionOption) => {
                const isSelected = answers[question.id] === option.key;
                const isSubmitted = submitted[question.id];
                const isCorrect = option.key === question.correctAnswer;
                const showResult = isSubmitted || showResults;

                return (
                  <label
                    key={option.key}
                    className={`question-option ${isSelected ? 'selected' : ''} ${showResult && isCorrect ? 'correct-option' : ''} ${showResult && isSelected && !isCorrect ? 'incorrect-option' : ''}`}
                  >
                    <input
                      type="radio"
                      name={question.id}
                      value={option.key}
                      checked={isSelected}
                      onChange={() => !isSubmitted && handleAnswer(question.id, option.key)}
                      disabled={isSubmitted}
                    />
                    <span style={{ flex: 1 }}>
                      {option.key}. {option.content}
                    </span>
                    {showResult && isCorrect && <span style={{ color: '#22c55e' }}>✓</span>}
                    {showResult && isSelected && !isCorrect && (
                      <span style={{ color: '#ef4444' }}>✗</span>
                    )}
                  </label>
                );
              })}
            </div>

            {(submitted[question.id] || showResults) && (
              <div
                className={`question-feedback ${answers[question.id] === question.correctAnswer ? 'correct' : 'incorrect'}`}
              >
                {answers[question.id] === question.correctAnswer ? '✓ 回答正确' : '✗ 回答错误'}
                <div style={{ marginTop: '0.375rem', fontSize: '0.75rem', opacity: 0.9 }}>
                  {question.explanation}
                </div>
                {question.textbookRef && (
                  <div style={{ marginTop: '0.375rem', fontSize: '0.7rem', opacity: 0.7 }}>
                    📖 教材参考: {question.textbookRef.chapter} - {question.textbookRef.section} (P
                    {question.textbookRef.page})
                  </div>
                )}
              </div>
            )}

            {!submitted[question.id] && !showResults && (
              <button
                onClick={() => handleSubmit(question.id)}
                disabled={answers[question.id] === undefined}
                style={{
                  width: '100%',
                  marginTop: '0.5rem',
                  padding: '0.5rem',
                  background:
                    answers[question.id] === undefined
                      ? '#1e293b'
                      : 'linear-gradient(135deg, #3b82f6, #8b5cf6)',
                  border: 'none',
                  color: answers[question.id] === undefined ? '#64748b' : 'white',
                  borderRadius: '6px',
                  cursor: answers[question.id] === undefined ? 'not-allowed' : 'pointer',
                  fontWeight: 500,
                }}
              >
                提交答案
              </button>
            )}
          </div>
        ))}

        {!showResults && submitted[questions[questions.length - 1]?.id] && (
          <button
            onClick={handleShowResults}
            style={{
              width: '100%',
              marginTop: '1rem',
              padding: '0.75rem',
              background: 'linear-gradient(135deg, #22c55e, #16a34a)',
              border: 'none',
              color: 'white',
              borderRadius: '8px',
              cursor: 'pointer',
              fontWeight: 600,
              fontSize: '1rem',
            }}
          >
            查看最终成绩
          </button>
        )}
      </div>
    </div>
  );
}
