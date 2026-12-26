import React, { useEffect, useMemo, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { loadCourses } from './data';
import type { Course } from './types';

export function CourseDetail({ id }: { id: string }) {
  const [course, setCourse] = useState<Course | null>(null);
  const [tab, setTab] = useState<'play' | 'teach' | 'quiz'>('play');
  const [paramVals, setParamVals] = useState<Record<string, number>>({});

  useEffect(() => {
    loadCourses().then(cs => {
      const c = cs.find(x => x.id === id);
      setCourse(c || null);
      if (c) setParamVals(Object.fromEntries(c.params.map(p => [p.key, p.default])));
    });
  }, [id]);

  if (!course) return <div className='empty'>加载中…</div>;

  const setP = (k: string, v: number) => setParamVals(prev => ({ ...prev, [k]: v }));

  return (
    <div className='detail'>
      <div className='detailhead'>
        <a href='#/' className='back'>← 返回</a>
        <div className='dhmid'>
          <h1>{course.title}</h1>
          <div className='dmeta'>
            {course.hasTongjiang && <span className='badge3d'>铜匠 3D</span>}
            {course.subject && <span>{course.subject}</span>}
            {course.grade && <span>{course.grade}年级</span>}
            {course.page && <span>教材 p.{course.page}</span>}
          </div>
        </div>
        <div className='tabs'>
          <button className={tab === 'play' ? 'on' : ''} onClick={() => setTab('play')}>演示</button>
          <button className={tab === 'teach' ? 'on' : ''} onClick={() => setTab('teach')}>讲解</button>
          <button className={tab === 'quiz' ? 'on' : ''} onClick={() => setTab('quiz')}>练习</button>
        </div>
      </div>

      <div className='detailbody'>
        <div className='dcol-main'>
          {course.hasTongjiang && course.tongjiangHtml ? (
            <iframe className='tongframe' src={course.tongjiangHtml} title={course.title} />
          ) : (
            <ParamScene course={course} vals={paramVals} />
          )}
        </div>
        <div className='dcol-side'>
          {tab === 'play' && (
            <div>
              <h3>参数控制</h3>
              {course.params.length === 0 ? <p className='muted'>该课件无参数</p> :
                course.params.map(p => (
                  <div key={p.key} className='param'>
                    <div className='ptop'>
                      <label>{p.label}</label>
                      <span className='pval'>{paramVals[p.key] ?? p.default}{p.unit ? ' ' + p.unit : ''}</span>
                    </div>
                    <input type='range' min={p.min} max={p.max} step={p.step} value={paramVals[p.key] ?? p.default} onChange={e => setP(p.key, Number(e.target.value))} />
                    {p.desc && <div className='pdesc'>{p.desc}</div>}
                  </div>
                ))}
            </div>
          )}
          {tab === 'teach' && (
            <div>
              <h3>教学讲解</h3>
              {course.teachingScript.length === 0 ? <p className='muted'>暂无讲解</p> :
                course.teachingScript.map(st => (
                  <div key={st.step} className='step'>
                    <div className='steptop'><b>{st.step}. {st.title}</b>{st.duration ? <span className='stepdur'>{st.duration}min</span> : null}</div>
                    <div className='stepdesc'>{st.description}</div>
                    {st.narration && <div className='narration'>{st.narration}</div>}
                  </div>
                ))}
              {course.formulas?.length ? (
                <><h3>核心公式</h3><ul className='list'>{course.formulas.map((f, i) => <li key={i}>{f}</li>)}</ul></>
              ) : null}
            </div>
          )}
          {tab === 'quiz' && (
            <div>
              <h3>随堂练习</h3>
              {course.questions.length === 0 ? <p className='muted'>暂无题目</p> :
                <QuizList qs={course.questions} />}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function QuizList({ qs }: { qs: Course['questions'] }) {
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
                <span>{isRight ? "\u2713 \u6b63\u786e" : "\u2717 \u9519\u8bef"}</span> 
                <span>{q.explanation || ""}</span>
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}

// 通用 Three.js 参数化场景（无铜匠 HTML 的课件）
function ParamScene({ course, vals }: { course: Course; vals: Record<string, number> }) {
  const mountRef = useRef<HTMLDivElement>(null);
  const sceneRef = useRef<{ renderer: THREE.WebGLRenderer; scene: THREE.Scene; camera: THREE.PerspectiveCamera; controls: OrbitControls; objects: Record<string, THREE.Object3D>; dispose(): void } | null>(null);

  useEffect(() => {
    const mount = mountRef.current;
    if (!mount) return;
    const W = mount.clientWidth || 600, H = mount.clientHeight || 400;
    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setSize(W, H);
    renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    mount.appendChild(renderer.domElement);
    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x0f172a);
    const camera = new THREE.PerspectiveCamera(55, W / H, 0.1, 500);
    camera.position.set(0, 4, 12);
    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;

    // 灯光
    scene.add(new THREE.AmbientLight(0xffffff, 0.5));
    const dl = new THREE.DirectionalLight(0xffffff, 1.2);
    dl.position.set(5, 10, 7);
    scene.add(dl);
    // 网格地面
    const grid = new THREE.GridHelper(40, 40, 0x334155, 0x1e293b);
    grid.position.y = -1.5;
    scene.add(grid);

    // 按 sceneType 搭一个示意几何体，参数驱动其尺度/旋转
    const objects: Record<string, THREE.Object3D> = {};
    const primary = new THREE.Mesh(
      new THREE.BoxGeometry(2, 2, 2),
      new THREE.MeshStandardMaterial({ color: 0x3b82f6, metalness: 0.2, roughness: 0.6 })
    );
    scene.add(primary); objects.primary = primary;
    const secondary = new THREE.Mesh(
      new THREE.SphereGeometry(0.8, 24, 16),
      new THREE.MeshStandardMaterial({ color: 0xf59e0b, metalness: 0.3, roughness: 0.4 })
    );
    secondary.position.x = 2.5; scene.add(secondary); objects.secondary = secondary;
    const ring = new THREE.Mesh(
      new THREE.TorusGeometry(3.5, 0.08, 12, 60),
      new THREE.MeshStandardMaterial({ color: 0x22d3ee, metalness: 0.1, roughness: 0.5 })
    );
    ring.rotation.x = Math.PI / 2; scene.add(ring); objects.ring = ring;

    let raf = 0;
    function frame() {
      raf = requestAnimationFrame(frame);
      controls.update();
      // 参数映射：取前三个参数驱动几何体
      const keys = course.params.slice(0, 3).map(p => p.key);
      const v0 = keys[0] != null ? vals[keys[0]] : 0;
      const v1 = keys[1] != null ? vals[keys[1]] : 0;
      const v2 = keys[2] != null ? vals[keys[2]] : 0;
      const s0 = 0.5 + Math.abs(v0) * 0.3;
      const s1 = 0.5 + Math.abs(v1) * 0.3;
      const s2 = 0.5 + Math.abs(v2) * 0.3;
      primary.scale.set(s0, s0, s0);
      secondary.scale.setScalar(s1);
      ring.scale.setScalar(s2);
      primary.rotation.y += 0.004;
      ring.rotation.z += 0.006;
      renderer.render(scene, camera);
    }
    frame();

    sceneRef.current = { renderer, scene, camera, controls, objects, dispose() { cancelAnimationFrame(raf); renderer.dispose(); controls.dispose(); mount.removeChild(renderer.domElement); } };
    return () => { sceneRef.current?.dispose(); sceneRef.current = null; };
  }, []); // 只初始化一次；vals 变化走下一段 effect

  // vals 变化时同步几何体（不重建场景）
  useEffect(() => {
    const s = sceneRef.current; if (!s) return;
    const keys = course.params.slice(0, 3).map(p => p.key);
    const v0 = keys[0] != null ? vals[keys[0]] : 0;
    const v1 = keys[1] != null ? vals[keys[1]] : 0;
    const v2 = keys[2] != null ? vals[keys[2]] : 0;
    s.objects.primary.scale.setScalar(0.5 + Math.abs(v0) * 0.3);
    s.objects.secondary.scale.setScalar(0.5 + Math.abs(v1) * 0.3);
    s.objects.ring.scale.setScalar(0.5 + Math.abs(v2) * 0.3);
  }, [vals]);

  return (
    <div className='paramscene'>
      <div ref={mountRef} className='scene-mount' />
      <div className='scene-hint'>通用 3D 示意 · 拖动旋转 / 滚轮缩放</div>
    </div>
  );
}