import React from 'react';

// 教材目录：加载 /textbook-catalog.json（构建脚本产出），渲染 科目 -> (PEP 树节点 + 主题桶)
interface CatItem {
  kind?: string;
  type?: string;
  title?: string;
  url?: string;
  alive?: boolean;
  thumb?: string | null;
  source?: string;
  mapNote?: string;
}
interface TreeNode {
  subject: string;
  book: string;
  grade?: string;
  chapter: string;
  chapterTitle?: string;
  section: string;
  sectionTitle?: string;
  pepOnly?: boolean;
  items: CatItem[];
}
interface Bucket {
  subject: string;
  label: string;
  items: CatItem[];
}
interface Subject {
  id: string;
  label: string;
  nodes: TreeNode[];
  buckets: Bucket[];
}
interface Catalog {
  generatedAt?: string;
  publisher?: string;
  note?: string;
  stats?: Record<string, number>;
  subjects: Subject[];
}

const CATALOG_URL = 'textbook-catalog.json'; // 相对 public/
const SUBJECT_ORDER = ['数学', '语文', '英语', '化学', '物理', '生物', '地理'];

function subjectOrder(s: Subject): number {
  const i = SUBJECT_ORDER.indexOf(s.label);
  return i === -1 ? 99 : i;
}

// 把节点按 book -> chapter 归并，便于折叠树
interface BookGroup {
  book: string;
  grade?: string;
  chapters: { chapter: string; chapterTitle?: string; sections: TreeNode[] }[];
}
function groupByBook(nodes: TreeNode[]): BookGroup[] {
  const bookMap = new Map<
    string,
    { grade?: string; chMap: Map<string, { chapterTitle?: string; sections: TreeNode[] }> }
  >();
  for (const n of nodes) {
    if (!bookMap.has(n.book)) bookMap.set(n.book, { grade: n.grade, chMap: new Map() });
    const b = bookMap.get(n.book)!;
    b.grade = b.grade || n.grade;
    if (!b.chMap.has(n.chapter))
      b.chMap.set(n.chapter, { chapterTitle: n.chapterTitle, sections: [] });
    const c = b.chMap.get(n.chapter)!;
    c.chapterTitle = c.chapterTitle || n.chapterTitle;
    c.sections.push(n);
  }
  return [...bookMap.entries()].map(([book, v]) => ({
    book,
    grade: v.grade,
    chapters: [...v.chMap.entries()].map(([chapter, c]) => ({
      chapter,
      chapterTitle: c.chapterTitle,
      sections: c.sections,
    })),
  }));
}

function SourceBadge({ item }: { item: CatItem }) {
  const isTongjiang = item.source === 'tongjiang' || (!!item.mapNote && item.source !== 'feishu');
  const badge =
    item.source === 'feishu' ? (
      <span style={pill('#94a3b8')}>飞书</span>
    ) : isTongjiang ? (
      <span style={pill('#38bdf8')}>铜匠</span>
    ) : item.source ? (
      <span style={pill('#64748b')}>{item.source}</span>
    ) : null;
  return badge ? (
    <span style={{ display: 'inline-flex', gap: 4, flexWrap: 'wrap' }}>{badge}</span>
  ) : null;
}

function pill(color: string): React.CSSProperties {
  return {
    fontSize: 10,
    fontWeight: 500,
    padding: '1px 6px',
    borderRadius: 4,
    color,
    background: 'rgba(148,163,184,0.12)',
    border: `1px solid ${color}44`,
    whiteSpace: 'nowrap',
  };
}

function ItemRow({ item }: { item: CatItem }) {
  const title = item.title || '(未标注)';
  const content = (
    <>
      <span style={{ fontSize: 13, color: 'var(--color-text)' }}>{title}</span>
      <SourceBadge item={item} />
      {item.mapNote && (
        <span style={{ fontSize: 10, color: 'var(--color-text-muted)' }}>{item.mapNote}</span>
      )}
      {item.type && item.type !== '未标注' && (
        <span style={{ fontSize: 10, color: 'var(--color-text-muted)' }}>· {item.type}</span>
      )}
    </>
  );
  if (item.url) {
    return (
      <a
        href={item.url}
        target="_blank"
        rel="noreferrer"
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: 8,
          flexWrap: 'wrap',
          padding: '5px 8px',
          borderRadius: 6,
          textDecoration: 'none',
          borderLeft: item.alive === false ? '2px solid #ef4444' : '2px solid transparent',
        }}
      >
        {content}
        <span style={{ marginLeft: 'auto', fontSize: 11, color: 'var(--color-primary)' }}>↗</span>
      </a>
    );
  }
  return (
    <div
      style={{
        display: 'flex',
        alignItems: 'center',
        gap: 8,
        flexWrap: 'wrap',
        padding: '5px 8px',
        borderRadius: 6,
      }}
    >
      {content}
    </div>
  );
}

const chevron = (open: boolean): React.CSSProperties => ({
  fontSize: 11,
  color: 'var(--color-text-muted)',
  transition: 'transform .15s',
  transform: open ? 'rotate(90deg)' : 'none',
  display: 'inline-block',
  width: 10,
});

export function TextbookCatalog() {
  const [catalog, setCatalog] = React.useState<Catalog | null>(null);
  const [error, setError] = React.useState<string>('');
  const [activeSubject, setActiveSubject] = React.useState<string | null>(null);
  const [query, setQuery] = React.useState('');
  const [openBooks, setOpenBooks] = React.useState<Record<string, boolean>>({});
  const [openChapters, setOpenChapters] = React.useState<Record<string, boolean>>({});
  const [openBuckets, setOpenBuckets] = React.useState<Record<string, boolean>>({});

  React.useEffect(() => {
    fetch(CATALOG_URL)
      .then((r) => {
        if (!r.ok) throw new Error('HTTP ' + r.status);
        return r.json();
      })
      .then((data: Catalog) => {
        setCatalog(data);
        // 默认展开第一个科目
        const subs = data.subjects.slice().sort((a, b) => subjectOrder(a) - subjectOrder(b));
        if (subs[0]) {
          setActiveSubject(subs[0].label);
          setOpenBooks(Object.fromEntries(subs[0].nodes.map((n) => [n.book, true])));
        }
      })
      .catch((e) => setError(String(e)));
  }, []);

  if (error) {
    return (
      <div style={{ padding: 48, textAlign: 'center', color: 'var(--color-text-muted)' }}>
        教材目录加载失败：{error}
      </div>
    );
  }
  if (!catalog) {
    return (
      <div style={{ padding: 48, textAlign: 'center', color: 'var(--color-text-muted)' }}>
        加载教材目录...
      </div>
    );
  }

  const subjects = catalog.subjects.slice().sort((a, b) => subjectOrder(a) - subjectOrder(b));
  const cur = activeSubject ? subjects.find((s) => s.label === activeSubject) : subjects[0];
  const q = query.trim().toLowerCase();

  // 过滤
  const matchItem = (it: CatItem) =>
    !q || (it.title || '').toLowerCase().includes(q) || (it.type || '').toLowerCase().includes(q);
  const visibleNodes = cur ? cur.nodes.filter((n) => n.items.some(matchItem)) : [];
  const visibleBuckets = cur
    ? cur.buckets
        .filter((b) => b.items.some(matchItem))
        .map((b) => ({ ...b, items: b.items.filter(matchItem) }))
    : [];
  const bookGroups = groupByBook(visibleNodes);

  return (
    <div
      style={{
        height: '100%',
        display: 'flex',
        flexDirection: 'column',
        maxWidth: 1200,
        width: '100%',
        margin: '0 auto',
        padding: 24,
        boxSizing: 'border-box',
      }}
    >
      <h1 style={{ fontSize: 24, fontWeight: 600, marginBottom: 4 }}>教材目录</h1>
      <p style={{ fontSize: 12, color: 'var(--color-text-muted)', margin: '0 0 16px' }}>
        {catalog.publisher ? catalog.publisher + ' · ' : ''}
        {catalog.generatedAt ? new Date(catalog.generatedAt).toLocaleString('zh-CN') + ' 生成' : ''}
        {catalog.note ? ' · ' + catalog.note : ''}
      </p>

      {/* 科目 + 搜索 */}
      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 12 }}>
        {subjects.map((s) => {
          const active = cur?.label === s.label;
          return (
            <button
              key={s.id + s.label}
              onClick={() => setActiveSubject(s.label)}
              style={{
                padding: '6px 14px',
                fontSize: 13,
                borderRadius: 16,
                cursor: 'pointer',
                border: '1px solid ' + (active ? 'var(--color-primary)' : 'var(--color-border)'),
                background: active ? 'var(--color-primary)' : 'var(--color-surface)',
                color: active ? '#fff' : 'var(--color-text)',
              }}
            >
              {s.label} (
              {(s.nodes?.reduce((a, n) => a + n.items.length, 0) || 0) +
                (s.buckets?.reduce((a, b) => a + b.items.length, 0) || 0)}
              )
            </button>
          );
        })}
      </div>
      <input
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        placeholder="搜索教材条目标题 / 类型…"
        style={{
          marginBottom: 12,
          padding: '8px 12px',
          fontSize: 13,
          borderRadius: 8,
          border: '1px solid var(--color-border)',
          background: 'var(--color-surface)',
          color: 'var(--color-text)',
          outline: 'none',
        }}
      />

      <div style={{ flex: 1, overflowY: 'auto', minHeight: 0, paddingRight: 4 }}>
        {/* PEP 树 */}
        {bookGroups.map((g) => {
          const bkey = g.book;
          const open = openBooks[bkey] !== false;
          return (
            <div key={bkey} style={{ marginBottom: 8 }}>
              <div
                onClick={() => setOpenBooks((p) => ({ ...p, [bkey]: !open }))}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 8,
                  padding: '8px 6px',
                  cursor: 'pointer',
                  fontWeight: 600,
                  fontSize: 14,
                }}
              >
                <span style={chevron(open)}>▶</span>
                <span>{g.book}</span>
                {g.grade && (
                  <span style={{ fontSize: 11, color: 'var(--color-text-muted)', fontWeight: 400 }}>
                    {g.grade}
                  </span>
                )}
                <span style={{ fontSize: 11, color: 'var(--color-text-muted)', fontWeight: 400 }}>
                  (
                  {g.chapters.reduce(
                    (a, c) => a + c.sections.reduce((x, s) => x + s.items.length, 0),
                    0
                  )}{' '}
                  条)
                </span>
              </div>
              {open &&
                g.chapters.map((c) => {
                  const ckey = bkey + '§' + c.chapter;
                  const co = openChapters[ckey] !== false;
                  const count = c.sections.reduce((a, s) => a + s.items.length, 0);
                  return (
                    <div key={ckey} style={{ marginLeft: 12 }}>
                      <div
                        onClick={() => setOpenChapters((p) => ({ ...p, [ckey]: !co }))}
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          gap: 6,
                          padding: '5px 6px',
                          cursor: 'pointer',
                          fontSize: 13,
                          color: 'var(--color-text-muted)',
                        }}
                      >
                        <span style={chevron(co)}>▶</span>
                        <span style={{ color: 'var(--color-text)' }}>{c.chapter}</span>
                        {c.chapterTitle && <span style={{ fontSize: 12 }}>{c.chapterTitle}</span>}
                        <span style={{ fontSize: 11 }}>({count})</span>
                      </div>
                      {co &&
                        c.sections.map((s) => (
                          <div
                            key={s.chapter + s.section + (s.sectionTitle || '')}
                            style={{
                              marginLeft: 16,
                              padding: '4px 6px',
                              background: 'var(--color-surface)',
                              border: '1px solid var(--color-border)',
                              borderRadius: 8,
                              marginBottom: 4,
                            }}
                          >
                            <div
                              style={{
                                fontSize: 12,
                                fontWeight: 600,
                                padding: '4px 8px 6px',
                                color: 'var(--color-text)',
                              }}
                            >
                              {s.section}
                              {s.sectionTitle ? ' ' + s.sectionTitle : ''}
                              {s.pepOnly && (
                                <span
                                  style={{
                                    marginLeft: 6,
                                    fontSize: 10,
                                    color: 'var(--color-text-muted)',
                                    fontWeight: 400,
                                  }}
                                >
                                  (仅飞书映射)
                                </span>
                              )}
                            </div>
                            <div style={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                              {s.items.map((it, i) => (
                                <ItemRow key={i} item={it} />
                              ))}
                            </div>
                          </div>
                        ))}
                    </div>
                  );
                })}
            </div>
          );
        })}

        {/* 主题桶 */}
        {visibleBuckets.length > 0 && (
          <div style={{ marginTop: 16 }}>
            <h2
              style={{
                fontSize: 15,
                fontWeight: 600,
                color: 'var(--color-text-muted)',
                margin: '0 0 10px',
              }}
            >
              主题分组（未挂 PEP 教材节点）
            </h2>
            {visibleBuckets.map((b) => {
              const bkey = cur?.label + '·' + b.label;
              const bo = openBuckets[bkey] !== false;
              return (
                <div key={bkey} style={{ marginBottom: 6 }}>
                  <div
                    onClick={() => setOpenBuckets((p) => ({ ...p, [bkey]: !bo }))}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: 8,
                      padding: '7px 6px',
                      cursor: 'pointer',
                      fontSize: 14,
                      fontWeight: 600,
                      background: 'var(--color-surface)',
                      border: '1px solid var(--color-border)',
                      borderRadius: 8,
                    }}
                  >
                    <span style={chevron(bo)}>▶</span>
                    <span>{b.label}</span>
                    <span
                      style={{ fontSize: 11, color: 'var(--color-text-muted)', fontWeight: 400 }}
                    >
                      ({b.items.length})
                    </span>
                  </div>
                  {bo && (
                    <div
                      style={{
                        marginLeft: 12,
                        padding: '6px 8px',
                        display: 'flex',
                        flexDirection: 'column',
                        gap: 2,
                      }}
                    >
                      {b.items.map((it, i) => (
                        <ItemRow key={i} item={it} />
                      ))}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}

        {bookGroups.length === 0 && visibleBuckets.length === 0 && (
          <div style={{ textAlign: 'center', padding: 48, color: 'var(--color-text-muted)' }}>
            {q ? '没有匹配「' + query + '」的条目' : '该科目暂无条目'}
          </div>
        )}
      </div>
    </div>
  );
}
