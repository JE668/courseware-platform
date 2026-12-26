import React, { useEffect, useMemo, useState } from "react";
import { loadUnified } from "./data";
import type { Course, Resource, SubjectGroup } from "./types";

const SUBJ_PILLS = [
  { id: "all", label: "全部" },
  { id: "物理", label: "物理" },
  { id: "化学", label: "化学" },
  { id: "生物", label: "生物" },
  { id: "地理", label: "地理" },
  { id: "数学", label: "数学" },
  { id: "语文", label: "语文" },
  { id: "英语", label: "英语" },
  { id: "高考真题", label: "高考真题" },
];

const TYPE_PILLS = [
  { id: "all", label: "全部" },
  { id: "tongjiang", label: "铜匠3D" },
  { id: "微课堂", label: "微课堂" },
  { id: "互动课件", label: "互动课件" },
  { id: "实验视频", label: "实验视频" },
  { id: "视频", label: "视频" },
  { id: "PPT", label: "PPT" },
];

function matchType(r: Resource, t: string): boolean {
  if (t === "all" || t === "tongjiang") return false;
  if (t === "视频") return (r.type || "").includes("视频") || r.type === "听说";
  if (t === "PPT") return (r.type || "").toUpperCase().includes("PPT");
  return (r.type || "").includes(t);
}

export function App() {
  const [unified, setUnified] = useState<SubjectGroup[] | null>(null);
  const [subj, setSubj] = useState("all");
  const [type, setType] = useState("all");
  const [q, setQ] = useState("");
  const [openCourses, setOpenCourses] = useState<Set<string>>(new Set());
  
  useEffect(() => { loadUnified().then(u => setUnified(u.subjects)); }, []);

  const visibleSubjects = useMemo(() => {
    if (!unified) return [];
    if (subj === "all") return unified;
    return unified.filter(s => s.label === subj);
  }, [unified, subj]);

  // 搜索 + 类型筛选：返回每个章节下要显示的 course 子集 + resource 子集
  const filteredView = useMemo(() => {
    if (!unified) return [];
    const ql = q.trim().toLowerCase();
    return visibleSubjects.map(s => {
      const chapters = s.chapters.map(ch => {
        let courses = ch.courses;
        let resources = ch.resources;
        // 类型筛选
        if (type === "tongjiang") {
          courses = courses.filter(c => c.hasTongjiang);
          resources = [];
        } else if (type !== "all") {
          resources = resources.filter(r => matchType(r, type));
          // 铜匠3D 课件保留展示（它们不依赖 resource 类型）
        }
        // 搜索
        if (ql) {
          courses = courses.filter(c =>
            c.title.toLowerCase().includes(ql) ||
            (c.section || "").toLowerCase().includes(ql) ||
            (c.chapter || "").toLowerCase().includes(ql)
          );
          resources = resources.filter(r =>
            r.title.toLowerCase().includes(ql) ||
            (r.type || "").toLowerCase().includes(ql) ||
            (r.chapter || "").toLowerCase().includes(ql)
          );
        }
        return { name: ch.name, courses, resources };
      }).filter(ch => ch.courses.length > 0 || ch.resources.length > 0);
      // 主题桶（只在无搜索、且类型筛选 active 时过滤）
      const buckets: Record<string, Resource[]> = {};
      for (const [k, v] of Object.entries(s.buckets)) {
        let items = v;
        if (type === "tongjiang") items = [];
        else if (type !== "all") items = items.filter(r => matchType(r, type));
        if (ql) items = items.filter(r =>
          r.title.toLowerCase().includes(ql) || (r.type||"").toLowerCase().includes(ql)
        );
        if (items.length) buckets[k] = items;
      }
      return { ...s, chapters, buckets } as any;
    }).filter(s => s.chapters.length > 0 || Object.keys(s.buckets).length > 0);
  }, [unified, visibleSubjects, type, q]);

  const toggleCourse = (id: string) => {
    setOpenCourses(prev => {
      const n = new Set(prev);
      if (n.has(id)) n.delete(id); else n.add(id);
      return n;
    });
  };

  if (!unified) {
    return <div style={{ padding: 60, textAlign: "center", color: "#64748b" }}>加载中…</div>;
  }

  return (
    <div className="app">
      <nav className="topbar">
        <div className="brand">📚 课程资源库</div>
        <input
          className="search"
          placeholder="搜索知识点 / 章节 / 资源标题 / 类型…"
          value={q}
          onChange={e => setQ(e.target.value)}
        />
      </nav>

      <div className="filterbar">
        <div className="fgroup">
          {SUBJ_PILLS.map(p => (
            <button key={p.id} className={subj === p.id ? "on" : ""} onClick={() => setSubj(p.id)}>{p.label}</button>
          ))}
        </div>
        <div className="fgroup">
          {TYPE_PILLS.map(p => (
            <button key={p.id} className={type === p.id ? "on" : ""} onClick={() => setType(p.id)}>{p.label}</button>
          ))}
        </div>
      </div>

      {filteredView.length === 0 ? (
        <div className="empty">没有匹配的内容</div>
      ) : (
        filteredView.map(s => (
          <div key={s.label} className="subjectblock">
            <h2 className="subjhead">{s.label} <span className="subjcount">{s.courseCount} 知识点</span></h2>
            {s.chapters.map(ch => (
              <div key={ch.name} className="chapter">
                <h3 className="chname">{ch.name}</h3>
                <div className="chbody">
                  {ch.courses.map(c => (
                    <div key={c.id} className={"course" + (openCourses.has(c.id) ? " open" : "")}>
                      <div className="coursetitle" onClick={() => toggleCourse(c.id)}>
                        {c.hasTongjiang && <span className="badge3d">3D</span>}
                        <span>{c.title}</span>
                        <span className="coursemeta">
                          {c.grade ? c.grade + "年级" + (c.semester === 1 ? "上" : "下") : ""}
                          {c.page ? " · p." + c.page : ""}
                          {c.params.length ? " · " + c.params.length + " 参数" : ""}
                          {c.questions.length ? " · " + c.questions.length + " 题" : ""}
                        </span>
                        <span className="chev">{openCourses.has(c.id) ? "▾" : "▸"}</span>
                      </div>
                      {openCourses.has(c.id) && (
                        <div className="coursebody">
                          {c.hasTongjiang && c.tongjiangHtml && (
                            <div className="tjwrap">
                              <iframe src={c.tongjiangHtml} title={c.title} />
                            </div>
                          )}
                          {c.teachingScript.length > 0 && (
                            <section>
                              <h4>教学讲解</h4>
                              {c.teachingScript.map(st => (
                                <div key={st.step} className="step">
                                  <b>{st.step}. {st.title}</b>
                                  {st.duration ? <span className="stepdur">{st.duration}min</span> : null}
                                  <p>{st.description}</p>
                                  {st.narration && <div className="narration">{st.narration}</div>}
                                </div>
                              ))}
                            </section>
                          )}
                          {c.formulas && c.formulas.length > 0 && (
                            <section><h4>核心公式</h4><ul>{c.formulas.map((f, i) => <li key={i}>{f}</li>)}</ul></section>
                          )}
                          {c.mistakes && c.mistakes.length > 0 && (
                            <section><h4>易错点</h4><ul>{c.mistakes.map((m, i) => <li key={i}>{m}</li>)}</ul></section>
                          )}
                          {c.examPoints && c.examPoints.length > 0 && (
                            <section><h4>考点</h4><ul>{c.examPoints.map((e, i) => <li key={i}>{e}</li>)}</ul></section>
                          )}
                          {c.questions.length > 0 && (
                            <section><h4>随堂练习</h4><QuizList qs={c.questions} /></section>
                          )}
                          {ch.resources.length > 0 && (
                            <section className="ressec">
                              <h4>相关飞书资源</h4>
                              {ch.resources.map(r => (
                                <div key={r.id} className="resrow">
                                  <span className="restype">{r.type}</span>
                                  <a href={r.url} target="_blank" rel="noreferrer">{r.title}{r.alive === false ? "（失效）" : ""} ↗</a>
                                </div>
                              ))}
                            </section>
                          )}
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            ))}
            {Object.entries(s.buckets).map(([k, items]) => (
              <div key={k} className="bucket">
                <h3 className="bucketh">{k} <span className="subjcount">{items.length}</span></h3>
                {items.slice(0, 60).map(r => (
                  <div key={r.id} className="resrow">
                    <span className="restype">{r.type}</span>
                    <a href={r.url} target="_blank" rel="noreferrer">{r.title}{r.alive === false ? "（失效）" : ""} ↗</a>
                    <span className="resmeta">{r.chapter || r.book || ""}</span>
                  </div>
                ))}
                {items.length > 60 && <div className="morehint">共 {items.length} 条，显示前 60</div>}
              </div>
            ))}
          </div>
        ))
      )}
    </div>
  );
}

function QuizList({ qs }: { qs: Course["questions"] }) {
  const [answers, setAnswers] = useState<Record<number, string>>({});
  return (
    <div className="quiz">
      {qs.map((q, i) => {
        const chosen = answers[i];
        const hasAnswer = chosen && q.correctAnswer != null;
        const isRight = hasAnswer && chosen === q.correctAnswer;
        const cls = "qitem" + (isRight ? " qok" : hasAnswer ? " qbad" : "");
        return (
          <div key={i} className={cls}>
            <div className="qstem">{i + 1}. {q.stem}</div>
            {(q.options || []).map(op => (
              <label key={op.key} className={"qopt" + (chosen === op.key ? " pick" : "")}>
                <input type="radio" name={"q" + i} checked={chosen === op.key} onChange={() => setAnswers(p => ({ ...p, [i]: op.key }))} />
                <span>{op.key}. {op.content}</span>
              </label>
            ))}
            {hasAnswer && (
              <div className={"qwhy " + (isRight ? "wok" : "wbad")}>
                <span>{isRight ? "✓ 正确" : "✗ 错误"}</span>
                <span>{q.explanation || ""}</span>
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}