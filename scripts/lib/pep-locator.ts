/**
 * 54 个铜匠课件 → 人教版(2019)教材精确位置对照表。
 *
 * 每条记录都指向一本册次（bookId）、一章（chapter）、一节（section），
 * 章/节标题与起始页码由 scripts/lib/pep-textbook-catalog.ts 提供（源自人教社官方电子教材 PDF 目录页）。
 * related 表示该课件同时牵涉到的其它教材位置（跨章节/跨册次）。
 */

import type { PepSubject } from './pep-textbook-catalog';

export interface RefPoint {
  bookId: string;
  chapter: number;
  section: number;
}

export interface CoursewareLocator {
  slug: string;
  subject: PepSubject;
  /** 主教材位置 */
  primary: RefPoint;
  /** 课件涉及但不是主线的其它教材位置 */
  related?: RefPoint[];
  /** 铜匠原文定位串（保留原始出处，供审计） */
  copperLocate: string;
  /** 铜匠原文给出的页码范围（若有） */
  copperPage?: string;
}

const L = (
  slug: string,
  subject: PepSubject,
  bookId: string,
  chapter: number,
  section: number,
  copperLocate: string,
  copperPage?: string,
  related?: RefPoint[],
): CoursewareLocator => ({ slug, subject, primary: { bookId, chapter, section }, related, copperLocate, copperPage });

export const COURSEWARE_LOCATORS: CoursewareLocator[] = [
  // ---------------- 物理 10 ----------------
  L('accel-force-step', 'physics', 'phy-b1', 4, 2, '必修第一册 · 第四章第二节', 'p.88–93'),
  L('brownian-step', 'physics', 'phy-e3', 1, 1, '选择性必修第三册 · 第一章第一节', 'p.3–6'),
  L('capacitor-step', 'physics', 'phy-b3', 10, 4, '必修第三册 · 第十章第4节', undefined),
  L('centripetal-step', 'physics', 'phy-b2', 6, 2, '必修第二册 · 第六章第二节', 'p.27–29'),
  L('current-field-step', 'physics', 'phy-b3', 13, 1, '必修第三册 · 第十三章第1节「磁场 磁感线」', 'p.104–108'),
  L('emf-step', 'physics', 'phy-b3', 12, 3, '必修第三册 · 第十二章第三节', 'p.89–92'),
  L('energy-step', 'physics', 'phy-b2', 8, 5, '必修第二册 · 第八章第五节', 'p.95–98'),
  L('photoelectric-step', 'physics', 'phy-e3', 4, 2, '选择性必修第三册 · 第四章第2节', 'p.71–77'),
  L('projectile-step', 'physics', 'phy-b2', 5, 3, '必修第二册 · 第五章第三节', 'p.10–13'),
  L('self-induction-step', 'physics', 'phy-e2', 2, 4, '选择性必修第二册 · 第二章第3–4节', undefined, [
    { bookId: 'phy-e2', chapter: 2, section: 3 },
  ]),

  // ---------------- 化学 25 ----------------
  L('ammonia-step', 'chemistry', 'chem-b2', 5, 2, '必修第二册 · 第五章第二节「氮及其化合物」', 'p.13'),
  L('ball-stick-step', 'chemistry', 'chem-b2', 7, 1, '必修第二册 · 第七章（实验活动8 搭建球棍模型）', undefined),
  L('blast-furnace-step', 'chemistry', 'chem-b2', 8, 1, '必修第二册 · 第八章第一节「自然资源的开发利用」', undefined),
  L('bromine-step', 'chemistry', 'chem-b2', 8, 1, '必修第二册 · 第八章第一节「自然资源的开发利用」', undefined),
  L('cement-step', 'chemistry', 'chem-b2', 5, 3, '必修第二册 · 第五章第三节「无机非金属材料」', 'p.21'),
  L('chlor-alkali-step', 'chemistry', 'chem-e1', 4, 2, '选择性必修1 · 第四章第二节「电解池」', undefined),
  L('chlorine-step', 'chemistry', 'chem-b1', 2, 2, '必修第一册 · 第二章第二节「氯及其化合物」', 'p.44–52'),
  L('coal-gas-step', 'chemistry', 'chem-b2', 8, 1, '必修第二册 · 第八章第一节「自然资源的开发利用」', undefined),
  L('conductivity-step', 'chemistry', 'chem-b1', 1, 2, '必修第一册 · 第一章第二节「离子反应」', undefined, [
    { bookId: 'chem-e1', chapter: 3, section: 1 },
  ]),
  L('corrosion-step', 'chemistry', 'chem-e1', 4, 3, '选择性必修1 · 第四章第三节「金属的腐蚀与防护」', undefined),
  L('electrolysis-step', 'chemistry', 'chem-e1', 4, 2, '选择性必修1 · 第四章第二节「电解池」', undefined),
  L('equilibrium-step', 'chemistry', 'chem-e1', 2, 2, '选择性必修1 · 第二章（实验活动1 探究影响化学平衡移动的因素）', undefined),
  L('flame-step', 'chemistry', 'chem-b1', 2, 1, '必修第一册 · 第二章第一节「钠及其化合物」', undefined, [
    { bookId: 'chem-e2', chapter: 1, section: 1 },
  ]),
  L('galvanic-step', 'chemistry', 'chem-e1', 4, 1, '选择性必修1 · 第四章第一节「原电池」', undefined, [
    { bookId: 'chem-b2', chapter: 6, section: 1 },
  ]),
  L('haber-step', 'chemistry', 'chem-e1', 2, 4, '选择性必修1 · 第二章第四节「化学反应的调控」', undefined, [
    { bookId: 'chem-b2', chapter: 5, section: 2 },
  ]),
  L('hou-soda-step', 'chemistry', 'chem-b1', 2, 1, '必修第一册 · 第二章第一节「钠及其化合物」', 'p.34'),
  L('hydrolysis-step', 'chemistry', 'chem-e1', 3, 3, '选择性必修1 · 第三章第三节「盐类的水解」', undefined),
  L('iron-step', 'chemistry', 'chem-b1', 3, 1, '必修第一册 · 第三章第一节「铁及其化合物」', 'p.68'),
  L('nitric-lab-step', 'chemistry', 'chem-b2', 5, 2, '必修第二册 · 第五章第二节「氮及其化合物」', 'p.13'),
  L('rate-step', 'chemistry', 'chem-e1', 2, 1, '选择性必修1 · 第二章第一节「化学反应速率」', undefined, [
    { bookId: 'chem-b2', chapter: 6, section: 2 },
  ]),
  L('smelting-step', 'chemistry', 'chem-b2', 8, 1, '必修第二册 · 第八章第一节「自然资源的开发利用」', undefined),
  L('sodium-step', 'chemistry', 'chem-b1', 2, 1, '必修第一册 · 第二章第一节「钠及其化合物」', 'p.34'),
  L('sulfur-step', 'chemistry', 'chem-b2', 5, 1, '必修第二册 · 第五章第一节「硫及其化合物」', 'p.2–8'),
  L('sulfuric-step', 'chemistry', 'chem-b2', 5, 1, '必修第二册 · 第五章第一节「硫及其化合物」', 'p.2–8'),
  L('titration-step', 'chemistry', 'chem-e1', 3, 2, '选择性必修1 · 第三章第二节「水的电离和溶液的pH」·三、酸碱中和滴定（p.67）', 'p.67'),

  // ---------------- 生物 5 ----------------
  L('enzyme-step', 'biology', 'bio-b1', 5, 1, '必修1 · 第5章第1节「降低化学反应活化能的酶」', undefined),
  L('impulse-step', 'biology', 'bio-e1', 2, 3, '选择性必修1 · 第2章第3节「神经冲动的产生和传导」', undefined),
  L('mitosis-step', 'biology', 'bio-b1', 6, 1, '必修1 · 第6章第1节「细胞的增殖」', undefined),
  L('plasmolysis-step', 'biology', 'bio-b1', 4, 1, '必修1 · 第4章第1节「被动运输」', undefined),
  L('transport-step', 'biology', 'bio-b1', 4, 1, '必修1 · 第4章「细胞的物质输入和输出」', undefined, [
    { bookId: 'bio-b1', chapter: 4, section: 2 },
  ]),

  // ---------------- 地理 14 ----------------
  L('carbon-step', 'geography', 'geo-e3', 3, 4, '选择性必修3 · 第三章第四节「全球气候变化与国家安全」', 'p.81–89'),
  L('circulation-step', 'geography', 'geo-e1', 3, 2, '选择性必修1 · 第三章第二节「气压带和风带」', 'p.48–53'),
  L('currents-step', 'geography', 'geo-e1', 4, 2, '选择性必修1 · 第四章第二节「洋流」', 'p.68–71'),
  L('earth-motion-step', 'geography', 'geo-e1', 1, 2, '选择性必修1 · 第一章「地球的运动」', 'p.2–6 / p.7–14'),
  L('enso-step', 'geography', 'geo-e1', 4, 3, '选择性必修1 · 第四章第三节「海—气相互作用」', 'p.72'),
  L('heating-step', 'geography', 'geo-b1', 2, 2, '必修第一册 · 第二章第二节「大气受热过程和大气运动」', 'p.34'),
  L('insolation-step', 'geography', 'geo-e1', 1, 2, '选择性必修1 · 第一章「地球的运动」', 'p.10–14'),
  L('karst-step', 'geography', 'geo-b1', 4, 1, '必修第一册 · 第四章第一节「常见地貌类型」中的「喀斯特地貌」', 'p.66–69'),
  L('river-step', 'geography', 'geo-e1', 2, 3, '选择性必修1 · 第二章第三节「河流地貌的发育」', undefined),
  L('soil-step', 'geography', 'geo-b1', 5, 2, '必修第一册 · 第五章第二节「土壤」', undefined),
  L('tectonic-step', 'geography', 'geo-e1', 2, 2, '选择性必修1 · 第二章第二节「构造地貌的形成」', 'p.26–32'),
  L('thermal-step', 'geography', 'geo-b1', 2, 2, '必修第一册 · 第二章第二节「大气受热过程和大气运动」', 'p.36–38'),
  L('water-cycle-step', 'geography', 'geo-b1', 3, 1, '必修第一册 · 第三章第一节「水循环」', 'p.46–49'),
  L('wind-step', 'geography', 'geo-b1', 2, 2, '必修第一册 · 第二章第二节「大气受热过程和大气运动」', 'p.38–40'),
];

export const LOCATOR_BY_SLUG = new Map(COURSEWARE_LOCATORS.map((l) => [l.slug, l]));
