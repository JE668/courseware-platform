import React, { useEffect, useMemo, useRef, useState } from "react";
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

const GRADE_LABEL: Record<number, string> = { 7: "初一", 8: "初二", 9: "初三", 10: "高一", 11: "高二", 12: "高三" };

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
  const [sel, setSel] = useState<string | null>(null);
  const [openSubj, setOpenSubj] = useState<Set<string>>(new Set());
  const [openChap, setOpenChap] = useState<Set<string>>(new Set());
  const searchRef = useRef<HTMLInputElement>(null);
  const detailRef = useRef<HTMLDivElement>(null);
  const selRowRef = useRef<HTMLDivElement>(null);

  useEffect(() => { loadUnified().then(u => setUnified(u.subjects)); }, []);

  // 首次加载：自动展开第一个科目 + 第一个章节，避免页面"死"住
  useEffect(() => {
    if (!unified || unified.length === 0) return;
    const first = unified[0];
    if (first) {
      setOpenSubj(prev => { const n = new Set(prev); n.add(first.label); return n; });
      if (first.chapters[0]) {
        setOpenChap(prev => { const n = new Set(prev); n.add(first.label + "|" + first.chapters[0].name); return n; });
      }
    }
  }, [unified]);

  // 键盘 "/" 聚焦搜索
  useEffect(() => {
    const h = (e: KeyboardEvent) => {
      if (e.key === "/" && document.activeElement !== searchRef.current && !/input|textarea/i.test((e.target as HTMLElement)?.tagName || "")) {
        e.preventDefault();
        searchRef.current?.focus();
      }
      if (e.key === "Escape") { const m = document.querySelector(".fsmodal"); if (m) (m as HTMLElement).closest(".fsmodal")?.remove?.(); }
    };
    window.addEventListener("keydown", h);
    return () => window.removeEventListener("keydown", h);
  }, []);

  // 选中课程 → 自动展开所在科目+章节 + 右栏滚顶 + 左栏滚到选中行
  const selCourse = useMemo(() => {
    if (!sel || !unified) return null;
    for (const s of unified) for (const ch of s.chapters) for (const c of ch.courses) if (c.id === sel) return c;
    return null;
  }, [sel, unified]);

  useEffect(() => {
    if (!selCourse || !unified) return;
    for (const s of unified) {
      for (const ch of s.chapters) {
        if (ch.courses.some(c => c.id === selCourse.id)) {
          setOpenSubj(prev => { const n = new Set(prev); n.add(s.label); return n; });
          setOpenChap(prev => { const n = new Set(prev); n.add(s.label + "|" + ch.name); return n; });
          return;
        }
      }
    }
  }, [selCourse, unified]);

  useEffect(() => {
    detailRef.current?.scrollTo({ top: 0 });
    setTimeout(() => selRowRef.current?.scrollIntoView({ block: "nearest" }), 60);
  }, [sel]);

  // 搜索时自动展开所有有匹配的科目/章节
  const searching = q.trim().length > 0;
  const effectiveOpenSubj = (l: string) => searching || openSubj.has(l);
  const effectiveOpenChap = (k: string) => searching || openChap.has(k);

  const visibleSubjects = useMemo(() => {
    if (!unified) return [];
    if (subj === "all") return unified;
    return unified.filter(s => s.label === subj);
  }, [unified, subj]);

  const filteredView = useMemo(() => {
    if (!unified) return [];
    const ql = q.trim().toLowerCase();
    return visibleSubjects.map(s => {
      const chapters = s.chapters.map(ch => {
        let courses = ch.courses;
        let resources = ch.resources;
        if (type === "tongjiang") { courses = courses.filter(c => c.hasTongjiang); resources = []; }
        else if (type !== "all") resources = resources.filter(r => matchType(r, type));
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
      const buckets: Record<string, Resource[]> = {};
      for (const [k, v] of Object.entries(s.buckets)) {
        let items = v;
        if (type === "tongjiang") items = [];
        else if (type !== "all") items = items.filter(r => matchType(r, type));
        if (ql) items = items.filter(r => r.title.toLowerCase().includes(ql) || (r.type||"").toLowerCase().includes(ql));
        if (items.length) buckets[k] = items;
      }
      return { ...s, chapters, buckets } as any;
    }).filter(s => s.chapters.length > 0 || Object.keys(s.buckets).length > 0);
  }, [unified, visibleSubjects, type, q]);

  const toggleSubj = (l: string) => setOpenSubj(p => { const n = new Set(p); n.has(l) ? n.delete(l) : n.add(l); return n; });
  const toggleChap = (k: string) => setOpenChap(p => { const n = new Set(p); n.has(k) ? n.delete(k) : n.add(k); return n; });

  if (!unified) return <div style={{ padding: 60, textAlign: "center", color: "#64748b" }}>加载中…</div>;

  const detail = selCourse ? (<CoursePanel course={selCourse} resources={
    (() => {
      for (const s of visibleSubjects) for (const ch of s.chapters) if (ch.courses.some(c => c.id === selCourse.id)) return ch.resources;
      return [] as Resource[];
    })(
  )} />) : (
    <div className="detailplaceholder">
      <div className="dphicon">📖</div>
      <b>选择一个知识点</b>
      <p>点击左侧任意条目，这里会展示 3D 课件 / 教学讲解 / 随堂练习与相关资源。</p>
    </div>
  );

  return (
    <div className="layout">
      <nav className="topbar">
        <div className="brand">📚 课程资源库</div>
        <input ref={searchRef} className="search" placeholder="搜索知识点 / 章节 / 资源…（快捷键 /）" value={q} onChange={e => setQ(e.target.value)} />
      </nav>

      <div className="filterbar">
        <div className="fgroup">{SUBJ_PILLS.map(p => <button key={p.id} className={subj === p.id ? "on" : ""} onClick={() => setSubj(p.id)}>{p.label}</button>)}</div>
        <div className="fgroup">{TYPE_PILLS.map(p => <button key={p.id} className={type === p.id ? "on" : ""} onClick={() => setType(p.id)}>{p.label}</button>)}</div>
      </div>

      <div className="workbench">
        <aside className="listpane">
          {filteredView.length === 0 && <div className="empty">没有匹配的内容</div>}
          {filteredView.map(s => (
            <div key={s.label} className="subjectblock">
              <h2 className="subjhead" onClick={() => toggleSubj(s.label)}>
                <span className={"chev" + (effectiveOpenSubj(s.label) ? " o" : "")}>▸</span>
                <span>{s.label}</span>
                <span className="subjcount">{s.courseCount}</span>
              </h2>
              {effectiveOpenSubj(s.label) && (
                <>
                  {s.chapters.map(ch => {
                    const ck = s.label + "|" + ch.name;
                    return (
                      <div key={ck} className="chapter">
                        <h3 className="chname" onClick={() => toggleChap(ck)}>
                          <span className={"chev" + (effectiveOpenChap(ck) ? " o" : "")}>▸</span>
                          <span>{ch.name}</span>
                          <span className="subjcount">{ch.courses.length + ch.resources.length}</span>
                        </h3>
                        {effectiveOpenChap(ck) && (
                          <div className="chbody">
                            {ch.courses.map(c => (
                              <div
                                key={c.id}
                                ref={sel === c.id ? selRowRef : undefined}
                                className={"course" + (sel === c.id ? " sel" : "")}
                                onClick={() => setSel(c.id)}
                              >
                                {c.hasTongjiang && <span className="badge3d">3D</span>}
                                {c.grade && <span className="gradeb">{GRADE_LABEL[c.grade] || c.grade + "级"}</span>}
                                <span className="ctitle">{c.title}</span>
                                <span className="cmeta">{c.questions.length ? c.questions.length + "题" : ""}</span>
                              </div>
                            ))}
                            {ch.resources.map(r => (
                              <div key={r.id} className="resrow">
                                <span className="restype">{r.type}</span>
                                <a href={r.url} target="_blank" rel="noreferrer">{r.title}{r.alive === false ? "（失效）" : ""} ↗</a>
                              </div>
                            ))}
                          </div>
                        )}
                      </div>
                    );
                  })}
                  {Object.entries(s.buckets).map(([k, items]) => (
                    <div key={k} className="bucket">
                      <h3 className="bucketh">{k} <span className="subjcount">{items.length}</span></h3>
                      {items.slice(0, 40).map(r => (
                        <div key={r.id} className="resrow">
                          <span className="restype">{r.type}</span>
                          <a href={r.url} target="_blank" rel="noreferrer">{r.title}{r.alive === false ? "（失效）" : ""} ↗</a>
                          <span className="resmeta">{r.chapter || r.book || ""}</span>
                        </div>
                      ))}
                      {items.length > 40 && <div className="morehint">共 {items.length} 条</div>}
                    </div>
                  ))}
                </>
              )}
            </div>
          ))}
        </aside>

        <section className="detailpane" ref={detailRef}>{detail}</section>
      </div>

    </div>
  );
}

function CoursePanel({ course, resources }: { course: Course; resources: Resource[] }) {
  const [fs3d, setFs3d] = useState(false);
  useEffect(() => {
    if (!fs3d) return;
    const h = (e: KeyboardEvent) => { if (e.key === "Escape") setFs3d(false); };
    window.addEventListener("keydown", h);
    return () => window.removeEventListener("keydown", h);
  }, [fs3d]);
  return (
    <div className="detail">
      <div className="detailhead">
        {course.hasTongjiang && <span className="badge3d">铜匠 3D</span>}
        <h2>{course.title}</h2>
        <div className="detailmeta">
          {course.grade ? <span className="gradeb lg">{GRADE_LABEL[course.grade] || course.grade + "级"}</span> : null}
          {(course.chapter || "") + (course.section ? " / " + course.section : "")}
          {course.page ? " · 教材 p." + course.page : ""}
          {course.edition ? " · " + course.edition : ""}
        </div>
      </div>

      {course.hasTongjiang && course.tongjiangHtml && (
        <div className="tjwrap">
          <div className="tjtoolbar">
            <a href={course.tongjiangHtml} target="_blank" rel="noreferrer">在新标签打开 ↗</a>
            <button onClick={() => setFs3d(true)}>⛶ 全屏</button>
          </div>
          <iframe src={course.tongjiangHtml} title={course.title} />
        </div>
      )}

      {course.teachingScript.length > 0 && (
        <section className="dsec">
          <h3>教学讲解</h3>
          {course.teachingScript.map(st => (
            <div key={st.step} className="step">
              <b>{st.step}. {st.title}</b>
              {st.duration ? <span className="stepdur">{st.duration}min</span> : null}
              <p>{st.description}</p>
              {st.narration && <div className="narration">{st.narration}</div>}
            </div>
          ))}
        </section>
      )}

      {course.formulas && course.formulas.length > 0 && (
        <section className="dsec"><h3>核心公式</h3><ul>{course.formulas.map((f, i) => <li key={i}>{f}</li>)}</ul></section>
      )}

      {course.mistakes && course.mistakes.length > 0 && (
        <section className="dsec"><h3>易错点</h3><ul>{course.mistakes.map((m, i) => <li key={i}>{m}</li>)}</ul></section>
      )}

      {course.examPoints && course.examPoints.length > 0 && (
        <section className="dsec"><h3>考点</h3><ul>{course.examPoints.map((e, i) => <li key={i}>{e}</li>)}</ul></section>
      )}

      {course.questions.length > 0 && (
        <section className="dsec"><h3>随堂练习</h3><QuizList qs={course.questions} /></section>
      )}

      {resources.length > 0 && (
        <section className="dsec">
          <h3>相关飞书资源</h3>
          {resources.map(r => (
            <div key={r.id} className="resrow">
              <span className="restype">{r.type}</span>
              <a href={r.url} target="_blank" rel="noreferrer">{r.title}{r.alive === false ? "（失效）" : ""} ↗</a>
            </div>
          ))}
        </section>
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