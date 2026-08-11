// ============================================================
// محرك بناء البرومبت (Prompt Builder)
// مسؤوليته الوحيدة: تجميع برومبت الذكاء الاصطناعي من
// كائن المعرفة + الخطة البيداغوجية (المحرك "الغبي" لا يقرر شيئًا)
// ============================================================
import type { LessonKnowledgeObject, PedagogicalPlan } from "@/engines/types";

export function buildRAGPrompt(params: {
  knowledge: LessonKnowledgeObject;
  pedagogicalPlan: PedagogicalPlan;
  teacherName: string;
  institution: string;
}): string {
  const { knowledge, pedagogicalPlan, teacherName, institution } = params;
  const c = knowledge.curriculum;

  let prompt = `أنت نظام BioNova الخبير. مهمتك إنشاء مذكرة تعليمية احترافية وفق الخطة البيداغوجية المحددة.

⚠️ قواعد صارمة:
1. استخدم فقط المعلومات المقدمة أدناه من المراجع الرسمية
2. لا تختلق كفاءات أو موارد أو مفاهيم غير موجودة في البيانات
3. الأنشطة والأسئلة يجب أن تكون مبنية على الوثائق الرسمية
4. التزم بعدد الأنشطة والتوقيت في الخطة البيداغوجية حرفيًا
5. أرفق مصدر كل معلومة
`;

  // ━━━━ بيانات المنهاج الرسمي ━━━━
  prompt += `
═══════════════════════════════════════
📋 بيانات المنهاج الرسمي (مصدر: المنهاج الوطني)
═══════════════════════════════════════
المستوى: ${c.level}
الشعبة: ${c.branch}
المجال: ${c.domain}
الوحدة: ${c.unit}
الدرس: ${c.lesson}
المدة: ${c.duration}

الكفاءة الختامية: ${c.terminalCompetency}
الكفاءة المرحلية: ${c.stageCompetency}

التعلمات المستهدفة:
${c.targetLearnings.map((t, i) => `${i + 1}. ${t}`).join("\n")}

الموارد المعرفية:
${c.knowledgeResources.map((r) => `- ${r}`).join("\n")}

الموارد المنهجية:
${c.methodResources.map((r) => `- ${r}`).join("\n")}

المفاهيم الأساسية:
${c.keyConcepts.map((k) => `- ${k.ar} (${k.fr})${k.definition ? `: ${k.definition}` : ""}`).join("\n")}

المكتسبات القبلية:
${c.prerequisites.map((p) => `- ${p}`).join("\n")}

معايير التقويم:
${c.evaluationCriteria.map((e) => `- ${e}`).join("\n")}
`;

  // ━━━━ الوثائق المرفوعة المصنفة ━━━━
  const sections: [string, string][] = [
    ["الكفاءات", "competencies"],
    ["الأنشطة", "activities"],
    ["الوثائق", "documents"],
    ["التقويم", "evaluations"],
    ["أخرى", "other"],
  ];
  for (const [label, key] of sections) {
    const chunks = knowledge.uploaded[key as keyof typeof knowledge.uploaded];
    if (chunks.length > 0) {
      prompt += `
═══════════════════════════════════════
📖 وثائق مرفوعة — ${label}
═══════════════════════════════════════
`;
      for (const chunk of chunks.slice(0, 5)) {
        prompt += `\n--- [${chunk.sourceTitle}] - ${chunk.title} ---\n${chunk.content.slice(0, 600)}\n`;
      }
    }
  }

  // ━━━━ الخطة البيداغوجية (يجب الالتزام بها) ━━━━
  prompt += `
═══════════════════════════════════════
📐 الخطة البيداغوجية (التزم بها حرفيًا)
═══════════════════════════════════════
نوع البنية: ${pedagogicalPlan.structure.type}
عدد الأنشطة: ${pedagogicalPlan.activities.count} (أنواع: ${pedagogicalPlan.activities.types.join("، ")})
المدة الكلية: ${pedagogicalPlan.timing.totalMinutes} دقيقة | الحصة ${pedagogicalPlan.timing.currentSession} من ${pedagogicalPlan.timing.sessionsCount}

المراحل:
${pedagogicalPlan.structure.phases.map((p) => `- ${p.name} (${p.duration}): ${p.purpose} — مخرجات: ${p.requiredOutputs.join("، ")}`).join("\n")}
`;

  // ━━━━ المطلوب ━━━━
  prompt += `
═══════════════════════════════════════
📝 المطلوب: إنشاء مذكرة تعليمية كاملة
═══════════════════════════════════════
الأستاذ: ${teacherName}
المؤسسة: ${institution}

أنشئ JSON يحتوي على:
1. "startingSituation": وضعية انطلاق مشوقة مرتبطة بالحياة اليومية
2. "startingQuestions": أسئلة الانطلاق (5 أسئلة)
3. "problematic": الإشكالية
4. "hypotheses": الفرضيات (3-4)
5. "activities": مصفوفة من ${pedagogicalPlan.activities.count} أنشطة، كل نشاط:
   - title، objective، document (من الوثائق أعلاه)
   - questions: 4-5 أسئلة مع answers كاملة ومفصلة علميًا
   - rows: جدول (الزمن | نشاط الأستاذ | نشاط المتعلم | الوسائل | التقويم)
   - conclusion: الاستنتاج الجزئي
6. "summary": الحوصلة
7. "blackboard": محتوى السبورة {title, problematic, concepts[], conclusion, summary[]}
8. "formativeEvaluation": التقويم التكويني (5 أسئلة مع أجوبة)
9. "integrativeSituation": وضعية إدماجية {context, support, task, criteria[], solution}
10. "commonErrors": أخطاء المتعلمين الشائعة مع التصحيح
11. "remediation": الدعم والمعالجة
12. "enrichment": الإثراء
13. "homework": الواجب المنزلي

أجب بصيغة JSON فقط.`;

  return prompt;
}
