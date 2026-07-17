// قاعدة بيانات المنهاج الجزائري لعلوم الطبيعة والحياة
// هذا الملف يحتوي على البيانات الرسمية المستخرجة من المنهاج

export interface CurriculumLevel {
  code: string;
  name: string;
  branches: CurriculumBranch[];
}

export interface CurriculumBranch {
  code: string;
  name: string;
  fullName: string;
  domains: CurriculumDomain[];
}

export interface CurriculumDomain {
  code: string;
  name: string;
  units: CurriculumUnit[];
}

export interface CurriculumUnit {
  code: string;
  name: string;
  duration: string;
  terminalCompetency: string;
  stageCompetency: string;
  lessons: CurriculumLesson[];
}

export interface CurriculumLesson {
  code: string;
  title: string;
  duration: string;
  sessionsCount: number;
  targetLearnings: string[];
  knowledgeResources: string[];
  methodResources: string[];
  valueResources: string[];
  transversalCompetencies: string[];
  prerequisites: string[];
  keyConcepts: KeyConcept[];
  textbookPages: string;
  textbookActivities: TextbookActivity[];
  textbookDocuments: string[];
  objectives: string[];
  indicators: string[];
  pedagogicalTools: string[];
  evaluationCriteria: string[];
  // البيانات الجديدة المفصلة
  documents?: LessonDocument[];
  commonErrors?: CommonError[];
  blackboardContent?: BlackboardContent;
  detailedProcess?: string[]; // المراحل العلمية المفصلة
  teacherActions?: string[]; // أدوار الأستاذ المفصلة
  studentActions?: string[]; // أدوار المتعلم المفصلة
}

export interface KeyConcept {
  ar: string;
  fr: string;
  definition?: string;
}

export interface TextbookActivity {
  number: string;
  title: string;
  description: string;
  documents: string[];
}

export interface LessonDocument {
  number: number;
  title: string;
  type: "image" | "graph" | "table" | "diagram" | "text" | "photo";
  description: string;
  source?: string;
  questions: DocumentQuestion[];
}

export interface DocumentQuestion {
  number: number;
  question: string;
  answer: string;
  type: "observation" | "analysis" | "comparison" | "deduction" | "explanation";
}

export interface CommonError {
  error: string;
  correction: string;
  strategy: string;
}

export interface BlackboardContent {
  title: string;
  problematic: string;
  mainConcepts: string[];
  diagram?: string;
  conclusion: string;
  summary: string[];
}

// ========== بيانات المنهاج ==========

export const curriculumData: CurriculumLevel[] = [
  {
    code: "2AS",
    name: "السنة الثانية ثانوي",
    branches: [
      {
        code: "SE",
        name: "علوم تجريبية",
        fullName: "شعبة العلوم التجريبية",
        domains: [
          {
            code: "D1",
            name: "آليات التنظيم على مستوى العضوية",
            units: [
              {
                code: "U1",
                name: "التنظيم العصبي",
                duration: "16 ساعة",
                terminalCompetency: "يقترح حلولًا مبنية على أساس علمي لمشاكل مرتبطة بالتنظيم الوظيفي في العضوية",
                stageCompetency: "يحدد دور الجهاز العصبي في التنظيم الوظيفي للعضوية من خلال تحليل الاستجابات العصبية",
                lessons: [
                  {
                    code: "L1",
                    title: "المنعكس العضلي",
                    duration: "4 ساعات",
                    sessionsCount: 2,
                    targetLearnings: [
                      "يحدد مفهوم المنعكس العضلي",
                      "يحلل مكونات القوس الانعكاسية",
                      "يفسر آلية حدوث المنعكس العضلي",
                      "يحدد دور المنعكس العضلي في الحفاظ على وضعية الجسم"
                    ],
                    knowledgeResources: [
                      "المنعكس العضلي (Réflexe myotatique)",
                      "القوس الانعكاسية (Arc réflexe)",
                      "المستقبل الحسي (Récepteur sensoriel)",
                      "المغزل العضلي (Fuseau neuromusculaire)",
                      "الليف العصبي الحسي (Fibre nerveuse sensitive)",
                      "المركز العصبي (Centre nerveux)",
                      "الليف العصبي الحركي (Fibre nerveuse motrice)",
                      "العضو المنفذ (Organe effecteur)",
                      "المشبك (Synapse)"
                    ],
                    methodResources: [
                      "استقصاء المعلومات من وثائق متنوعة",
                      "تحليل تسجيلات كهربائية",
                      "إنجاز رسومات تخطيطية وظيفية",
                      "بناء نموذج للقوس الانعكاسية",
                      "استخدام المجهر الضوئي"
                    ],
                    valueResources: [
                      "الدقة والموضوعية في التحليل العلمي",
                      "احترام قواعد السلامة المخبرية",
                      "العمل التعاوني في المجموعة"
                    ],
                    transversalCompetencies: [
                      "التفكير النقدي والتحليلي",
                      "التواصل العلمي الكتابي والشفوي",
                      "استخدام تكنولوجيات الإعلام والاتصال"
                    ],
                    prerequisites: [
                      "مفهوم التنبيه والاستجابة",
                      "بنية الخلية العصبية",
                      "مفهوم السيالة العصبية"
                    ],
                    keyConcepts: [
                      { ar: "المنعكس العضلي", fr: "Réflexe myotatique", definition: "استجابة عضلية لا إرادية ناتجة عن تمدد العضلة" },
                      { ar: "القوس الانعكاسية", fr: "Arc réflexe", definition: "المسار العصبي الذي تسلكه السيالة العصبية من المستقبل إلى العضو المنفذ" },
                      { ar: "المغزل العضلي", fr: "Fuseau neuromusculaire", definition: "مستقبل حسي موجود في العضلة يتنبه بالتمدد" },
                      { ar: "المشبك", fr: "Synapse", definition: "منطقة الاتصال الوظيفي بين عصبونين أو بين عصبون وخلية منفذة" },
                      { ar: "النقل المشبكي", fr: "Transmission synaptique", definition: "آلية انتقال السيالة العصبية عبر المشبك" }
                    ],
                    textbookPages: "ص 12-25",
                    textbookActivities: [
                      {
                        number: "1",
                        title: "إظهار المنعكس العضلي",
                        description: "تجربة الضرب على الوتر الرضفي لإظهار المنعكس الركبي",
                        documents: ["صورة تجربة المنعكس الركبي", "رسم تخطيطي للقوس الانعكاسية"]
                      },
                      {
                        number: "2",
                        title: "تحليل بنية القوس الانعكاسية",
                        description: "دراسة مكونات القوس الانعكاسية من خلال وثائق ورسومات",
                        documents: ["صورة مجهرية للنخاع الشوكي", "رسم تخطيطي للقوس الانعكاسية"]
                      },
                      {
                        number: "3",
                        title: "دراسة المغزل العضلي",
                        description: "تحليل بنية ووظيفة المغزل العضلي كمستقبل حسي",
                        documents: ["رسم تخطيطي للمغزل العضلي", "صورة مجهرية"]
                      }
                    ],
                    textbookDocuments: [
                      "وثيقة 1: تجربة المنعكس الركبي",
                      "وثيقة 2: مقطع في النخاع الشوكي",
                      "وثيقة 3: بنية المغزل العضلي",
                      "وثيقة 4: رسم تخطيطي للقوس الانعكاسية",
                      "وثيقة 5: تسجيل كهربائي للسيالة العصبية"
                    ],
                    objectives: [
                      "تعريف المنعكس العضلي",
                      "تحديد مكونات القوس الانعكاسية",
                      "شرح آلية عمل المغزل العضلي",
                      "تفسير دور المنعكس العضلي في تنظيم التوتر العضلي"
                    ],
                    indicators: [
                      "يعرّف المنعكس العضلي بدقة علمية",
                      "يسمي مكونات القوس الانعكاسية بالترتيب",
                      "ينجز رسمًا تخطيطيًا وظيفيًا للقوس الانعكاسية",
                      "يفسر آلية الحفاظ على وضعية الجسم"
                    ],
                    pedagogicalTools: [
                      "مطرقة الانعكاسات",
                      "نماذج تشريحية",
                      "صور مجهرية",
                      "شرائح محضرة للنخاع الشوكي",
                      "جهاز العرض الرقمي",
                      "الكتاب المدرسي"
                    ],
                    evaluationCriteria: [
                      "الملاءمة: توظيف المعارف المتعلقة بالمنعكس العضلي",
                      "الاستعمال السليم: استخدام المصطلحات العلمية بدقة",
                      "الانسجام: التسلسل المنطقي في تفسير الآلية",
                      "الإتقان: جودة الرسم التخطيطي"
                    ],
                    // ========== البيانات الجديدة المفصلة ==========
                    documents: [
                      {
                        number: 1,
                        title: "تجربة المنعكس الركبي",
                        type: "photo",
                        description: "صورة تُبيّن تجربة الطرق على الوتر الرضفي باستعمال مطرقة الانعكاسات، مع ملاحظة استجابة الساق",
                        source: "الكتاب المدرسي ص 14",
                        questions: [
                          { number: 1, question: "ماذا تلاحظ عند الطرق على الوتر الرضفي؟", answer: "نلاحظ حركة سريعة للساق نحو الأمام (امتداد الساق)", type: "observation" },
                          { number: 2, question: "هل هذه الحركة إرادية أم لا إرادية؟ علل.", answer: "حركة لا إرادية، لأنها تحدث دون تدخل الإرادة وبشكل آلي وسريع", type: "analysis" },
                          { number: 3, question: "ما العضلة المتدخلة في هذه الاستجابة؟", answer: "العضلة الرباعية الفخذية (Quadriceps)", type: "deduction" }
                        ]
                      },
                      {
                        number: 2,
                        title: "تسجيل كهربائي للنشاط العضلي",
                        type: "graph",
                        description: "تسجيل كهربائي يُظهر كمون العمل العضلي قبل وبعد الطرق على الوتر الرضفي، مع تحديد زمن الاستجابة",
                        source: "الكتاب المدرسي ص 15",
                        questions: [
                          { number: 1, question: "ما الزمن الفاصل بين التنبيه والاستجابة؟", answer: "حوالي 30-40 ميلي ثانية (ms)", type: "observation" },
                          { number: 2, question: "ماذا تستنتج من قصر هذا الزمن؟", answer: "المسار العصبي قصير ومباشر، مما يدل على أن المركز العصبي قريب (النخاع الشوكي وليس الدماغ)", type: "deduction" },
                          { number: 3, question: "فسّر سرعة الاستجابة.", answer: "الاستجابة سريعة لأن القوس الانعكاسية قصيرة وتمر مباشرة عبر النخاع الشوكي دون المرور بالدماغ", type: "explanation" }
                        ]
                      },
                      {
                        number: 3,
                        title: "رسم تخطيطي للقوس الانعكاسية",
                        type: "diagram",
                        description: "رسم تخطيطي يُبيّن مكونات القوس الانعكاسية الخمسة: المستقبل الحسي، الليف الحسي، المركز العصبي، الليف الحركي، العضو المنفذ",
                        source: "الكتاب المدرسي ص 18",
                        questions: [
                          { number: 1, question: "سمِّ العناصر المكونة للقوس الانعكاسية بالترتيب.", answer: "1- المستقبل الحسي (المغزل العضلي) 2- الليف العصبي الحسي 3- المركز العصبي (النخاع الشوكي) 4- الليف العصبي الحركي 5- العضو المنفذ (العضلة)", type: "observation" },
                          { number: 2, question: "ما اتجاه السيالة العصبية في كل من الليف الحسي والليف الحركي؟", answer: "الليف الحسي: من المستقبل نحو المركز العصبي (جابذ). الليف الحركي: من المركز نحو العضلة (نابذ)", type: "analysis" },
                          { number: 3, question: "ما دور المركز العصبي في هذه القوس؟", answer: "يستقبل السيالة الحسية ويحولها مباشرة إلى سيالة حركية (مركز انعكاسي)", type: "explanation" }
                        ]
                      },
                      {
                        number: 4,
                        title: "بنية المغزل العضلي",
                        type: "diagram",
                        description: "رسم تخطيطي تفصيلي للمغزل العضلي يُظهر الألياف العضلية داخل المغزل والنهايات العصبية الحسية الملتفة حولها",
                        source: "الكتاب المدرسي ص 20",
                        questions: [
                          { number: 1, question: "أين يتوضع المغزل العضلي؟", answer: "يتوضع داخل العضلة الهيكلية، موازيًا للألياف العضلية", type: "observation" },
                          { number: 2, question: "بماذا يتنبه المغزل العضلي؟", answer: "يتنبه بتمدد العضلة (الشد أو التطاول)", type: "analysis" },
                          { number: 3, question: "ما طبيعة المغزل العضلي؟", answer: "مستقبل حسي ميكانيكي حساس للتمدد (Mécanorécepteur)", type: "deduction" }
                        ]
                      },
                      {
                        number: 5,
                        title: "مقطع عرضي في النخاع الشوكي",
                        type: "photo",
                        description: "صورة مجهرية لمقطع عرضي في النخاع الشوكي تُظهر المادة الرمادية على شكل فراشة والمادة البيضاء المحيطة",
                        source: "الكتاب المدرسي ص 22",
                        questions: [
                          { number: 1, question: "ميّز بين المادة الرمادية والمادة البيضاء.", answer: "المادة الرمادية: في الوسط (شكل فراشة)، تحتوي أجسام الخلايا العصبية. المادة البيضاء: محيطية، تحتوي الألياف العصبية الميالينية", type: "comparison" },
                          { number: 2, question: "أين تدخل الألياف الحسية وأين تخرج الألياف الحركية؟", answer: "الألياف الحسية تدخل من الجذر الخلفي، والألياف الحركية تخرج من الجذر الأمامي", type: "analysis" }
                        ]
                      }
                    ],
                    detailedProcess: [
                      "الضرب على الوتر الرضفي بمطرقة الانعكاسات",
                      "تمدد العضلة الرباعية الفخذية",
                      "تنبيه المغزل العضلي (المستقبل الحسي الميكانيكي)",
                      "تولد سيالة عصبية حسية (كمون عمل)",
                      "انتقال السيالة عبر الليف العصبي الحسي",
                      "وصول السيالة إلى النخاع الشوكي (المركز العصبي)",
                      "تحويل مباشر للسيالة إلى العصبون الحركي (مشبك واحد)",
                      "انتقال السيالة الحركية عبر الليف العصبي الحركي",
                      "وصول السيالة إلى العضلة الرباعية (العضو المنفذ)",
                      "انقباض العضلة وامتداد الساق"
                    ],
                    teacherActions: [
                      "يُحفّز المتعلمين على الملاحظة الدقيقة",
                      "يطرح أسئلة توجيهية لاستكشاف المفهوم",
                      "يُدير النقاش بين المتعلمين",
                      "يُسجّل الفرضيات على السبورة",
                      "يُوزّع الوثائق ويشرح المطلوب",
                      "يتجول بين المجموعات للتوجيه والمساعدة",
                      "يُصحّح المفاهيم الخاطئة بطريقة بنائية",
                      "يُساعد على بناء المفهوم تدريجيًا",
                      "يُنظّم عرض النتائج",
                      "يُصوغ الاستنتاج النهائي مع المتعلمين",
                      "يُملي الحوصلة ويتأكد من تدوينها"
                    ],
                    studentActions: [
                      "يُلاحظ الوثيقة بدقة وتركيز",
                      "يُدوّن ملاحظاته الأولية",
                      "يطرح تساؤلات واستفسارات",
                      "يقترح فرضيات لتفسير الظاهرة",
                      "يُقارن بين المعطيات",
                      "يُحلّل الوثائق ويستخرج المعلومات",
                      "يُناقش زملاءه في المجموعة",
                      "يُصحّح فرضياته بناءً على النتائج",
                      "يُنجز الرسم التخطيطي مع البيانات",
                      "يبني الاستنتاج الجزئي",
                      "يُصوغ الحوصلة بأسلوبه",
                      "يُدوّن الحصيلة المعرفية"
                    ],
                    commonErrors: [
                      {
                        error: "يعتقد أن الدماغ هو المسؤول عن المنعكس العضلي",
                        correction: "المركز العصبي للمنعكس العضلي هو النخاع الشوكي وليس الدماغ",
                        strategy: "تحليل زمن الاستجابة القصير جدًا الذي لا يسمح بوصول السيالة للدماغ"
                      },
                      {
                        error: "يخلط بين المغزل العضلي والعصب",
                        correction: "المغزل العضلي مستقبل حسي موجود داخل العضلة، بينما العصب يحتوي على ألياف عصبية",
                        strategy: "استخدام رسم تخطيطي يُوضّح موقع كل منهما"
                      },
                      {
                        error: "يخلط بين الليف الحسي والليف الحركي",
                        correction: "الليف الحسي جابذ (من المستقبل للمركز)، الليف الحركي نابذ (من المركز للمنفذ)",
                        strategy: "رسم أسهم توضح اتجاه السيالة في كل ليف"
                      },
                      {
                        error: "يعتقد أن المنعكس إرادي يمكن التحكم فيه",
                        correction: "المنعكس العضلي لا إرادي وغير قابل للتحكم الإرادي",
                        strategy: "تجربة عملية: محاولة منع المنعكس الركبي (مستحيل)"
                      },
                      {
                        error: "لا يُميّز بين التنبيه والاستجابة",
                        correction: "التنبيه: الطرق على الوتر. الاستجابة: انقباض العضلة",
                        strategy: "تحليل تسلسل الأحداث زمنيًا"
                      }
                    ],
                    blackboardContent: {
                      title: "المنعكس العضلي (Réflexe myotatique)",
                      problematic: "كيف يتم تنسيق استجابة العضلات للحفاظ على وضعية الجسم؟",
                      mainConcepts: [
                        "المنعكس العضلي: استجابة عضلية لا إرادية لتمدد العضلة",
                        "القوس الانعكاسية: المسار العصبي للمنعكس",
                        "المغزل العضلي: المستقبل الحسي للتمدد"
                      ],
                      diagram: "رسم القوس الانعكاسية مع البيانات الخمسة",
                      conclusion: "المنعكس العضلي آلية عصبية أحادية المشبك تضمن الحفاظ على التوتر العضلي ووضعية الجسم",
                      summary: [
                        "المنعكس العضلي = تمدد → انقباض",
                        "مكونات القوس: مستقبل ← ليف حسي ← مركز ← ليف حركي ← منفذ",
                        "خصائصه: لا إرادي، سريع، نمطي، فطري",
                        "دوره: الحفاظ على وضعية الجسم والتوازن"
                      ]
                    }
                  },
                  {
                    code: "L2",
                    title: "طبيعة الرسالة العصبية",
                    duration: "4 ساعات",
                    sessionsCount: 2,
                    targetLearnings: [
                      "يحدد طبيعة الرسالة العصبية",
                      "يفسر آلية توليد كمون العمل",
                      "يحلل خصائص السيالة العصبية",
                      "يقارن بين التواترات المختلفة للسيالة"
                    ],
                    knowledgeResources: [
                      "كمون الراحة (Potentiel de repos)",
                      "كمون العمل (Potentiel d'action)",
                      "الاستقطاب (Polarisation)",
                      "زوال الاستقطاب (Dépolarisation)",
                      "عودة الاستقطاب (Repolarisation)",
                      "العتبة (Seuil)",
                      "قانون الكل أو لا شيء (Loi du tout ou rien)",
                      "تواتر كمونات العمل (Fréquence des PA)"
                    ],
                    methodResources: [
                      "تحليل تسجيلات راسم الاهتزاز المهبطي",
                      "قراءة منحنيات كمون العمل",
                      "استخدام جداول المعطيات",
                      "المقارنة والاستنتاج"
                    ],
                    valueResources: [
                      "الدقة في القياس والتحليل",
                      "الصرامة العلمية"
                    ],
                    transversalCompetencies: [
                      "معالجة المعلومات وتحليلها",
                      "التفكير المنطقي"
                    ],
                    prerequisites: [
                      "بنية الغشاء الهيولي",
                      "النقل عبر الغشاء",
                      "مفهوم فرق الكمون"
                    ],
                    keyConcepts: [
                      { ar: "كمون الراحة", fr: "Potentiel de repos", definition: "فرق الكمون بين وجهي غشاء الليف العصبي في حالة الراحة (-70mV)" },
                      { ar: "كمون العمل", fr: "Potentiel d'action", definition: "تغير عابر وسريع في كمون الغشاء استجابة لتنبيه فوق عتبوي" },
                      { ar: "زوال الاستقطاب", fr: "Dépolarisation", definition: "انعكاس مؤقت في استقطاب الغشاء" }
                    ],
                    textbookPages: "ص 26-40",
                    textbookActivities: [
                      {
                        number: "1",
                        title: "قياس كمون الراحة",
                        description: "تحليل تسجيلات كهربائية لكمون الراحة",
                        documents: ["تسجيل راسم الاهتزاز", "جدول قيم الكمون"]
                      },
                      {
                        number: "2",
                        title: "دراسة كمون العمل",
                        description: "تحليل مراحل كمون العمل",
                        documents: ["منحنى كمون العمل", "رسم تفسيري"]
                      }
                    ],
                    textbookDocuments: [
                      "وثيقة 1: تسجيل كمون الراحة",
                      "وثيقة 2: مراحل كمون العمل",
                      "وثيقة 3: قانون الكل أو لا شيء"
                    ],
                    objectives: [
                      "تحديد قيمة كمون الراحة وأصله",
                      "وصف مراحل كمون العمل",
                      "شرح قانون الكل أو لا شيء"
                    ],
                    indicators: [
                      "يحدد قيمة كمون الراحة",
                      "يصف مراحل كمون العمل",
                      "يفسر آلية توليد كمون العمل"
                    ],
                    pedagogicalTools: [
                      "راسم الاهتزاز المهبطي (محاكاة)",
                      "رسومات تخطيطية",
                      "جهاز العرض"
                    ],
                    evaluationCriteria: [
                      "الدقة في قراءة التسجيلات",
                      "صحة تفسير الظواهر الكهربائية",
                      "الربط بين البنية والوظيفة"
                    ]
                  },
                  {
                    code: "L3",
                    title: "النقل المشبكي",
                    duration: "4 ساعات",
                    sessionsCount: 2,
                    targetLearnings: [
                      "يحدد بنية المشبك",
                      "يفسر آلية النقل المشبكي",
                      "يحدد دور الناقلات العصبية",
                      "يميز بين أنواع المشابك"
                    ],
                    knowledgeResources: [
                      "المشبك (Synapse)",
                      "الزر المشبكي (Bouton synaptique)",
                      "الشق المشبكي (Fente synaptique)",
                      "الغشاء بعد المشبكي (Membrane post-synaptique)",
                      "الحويصلات المشبكية (Vésicules synaptiques)",
                      "الناقل العصبي (Neurotransmetteur)",
                      "الأستيل كولين (Acétylcholine)",
                      "المستقبلات الغشائية (Récepteurs membranaires)"
                    ],
                    methodResources: [
                      "تحليل صور مجهرية إلكترونية",
                      "بناء نموذج للمشبك",
                      "تحليل تجارب علمية"
                    ],
                    valueResources: [
                      "تقدير أهمية البحث العلمي",
                      "الوعي بمخاطر المواد المؤثرة على النقل المشبكي"
                    ],
                    transversalCompetencies: [
                      "النمذجة العلمية",
                      "التفكير النقدي"
                    ],
                    prerequisites: [
                      "بنية العصبون",
                      "كمون العمل",
                      "الإفراز الخلوي"
                    ],
                    keyConcepts: [
                      { ar: "المشبك", fr: "Synapse", definition: "منطقة الاتصال الوظيفي بين عصبونين" },
                      { ar: "الناقل العصبي", fr: "Neurotransmetteur", definition: "جزيء كيميائي يضمن نقل الرسالة العصبية عبر المشبك" },
                      { ar: "الأستيل كولين", fr: "Acétylcholine", definition: "ناقل عصبي منبه يعمل على مستوى المشابك العصبية العضلية" }
                    ],
                    textbookPages: "ص 41-55",
                    textbookActivities: [
                      {
                        number: "1",
                        title: "دراسة بنية المشبك",
                        description: "تحليل صور مجهرية إلكترونية للمشبك",
                        documents: ["صورة بالمجهر الإلكتروني", "رسم تخطيطي"]
                      },
                      {
                        number: "2",
                        title: "آلية النقل المشبكي",
                        description: "تحليل مراحل النقل المشبكي",
                        documents: ["رسم متحرك", "نتائج تجريبية"]
                      }
                    ],
                    textbookDocuments: [
                      "وثيقة 1: بنية المشبك بالمجهر الإلكتروني",
                      "وثيقة 2: مراحل النقل المشبكي",
                      "وثيقة 3: تأثير الكورار على النقل المشبكي"
                    ],
                    objectives: [
                      "وصف بنية المشبك",
                      "شرح مراحل النقل المشبكي",
                      "تحديد دور الناقلات العصبية"
                    ],
                    indicators: [
                      "يرسم بنية المشبك مع البيانات",
                      "يرتب مراحل النقل المشبكي",
                      "يفسر دور الناقل العصبي"
                    ],
                    pedagogicalTools: [
                      "صور مجهرية إلكترونية",
                      "نماذج ثلاثية الأبعاد",
                      "محاكاة رقمية"
                    ],
                    evaluationCriteria: [
                      "دقة الرسم التخطيطي",
                      "صحة ترتيب المراحل",
                      "التفسير العلمي السليم"
                    ]
                  }
                ]
              },
              {
                code: "U2",
                name: "التنظيم الهرموني",
                duration: "12 ساعة",
                terminalCompetency: "يقترح حلولًا مبنية على أساس علمي لمشاكل مرتبطة بالتنظيم الوظيفي في العضوية",
                stageCompetency: "يحدد دور الجهاز الهرموني في التنظيم الوظيفي للعضوية",
                lessons: [
                  {
                    code: "L1",
                    title: "تنظيم تحلون الدم",
                    duration: "4 ساعات",
                    sessionsCount: 2,
                    targetLearnings: [
                      "يحدد مفهوم تحلون الدم",
                      "يشرح آلية تنظيم تحلون الدم",
                      "يحدد دور الأنسولين والغلوكاغون",
                      "يفسر اختلالات تحلون الدم"
                    ],
                    knowledgeResources: [
                      "تحلون الدم (Glycémie)",
                      "الأنسولين (Insuline)",
                      "الغلوكاغون (Glucagon)",
                      "البنكرياس (Pancréas)",
                      "جزر لانجرهانس (Îlots de Langerhans)",
                      "الخلايا بيتا (Cellules β)",
                      "الخلايا ألفا (Cellules α)",
                      "التغذية الراجعة (Rétrocontrôle)"
                    ],
                    methodResources: [
                      "تحليل منحنيات تحلون الدم",
                      "قراءة نتائج تجريبية",
                      "الاستدلال العلمي"
                    ],
                    valueResources: [
                      "الوعي بأهمية التوازن الغذائي",
                      "مسؤولية الحفاظ على الصحة"
                    ],
                    transversalCompetencies: [
                      "حل المشكلات",
                      "التفكير النقدي"
                    ],
                    prerequisites: [
                      "الهضم والامتصاص",
                      "مفهوم الهرمون",
                      "الأيض الخلوي"
                    ],
                    keyConcepts: [
                      { ar: "تحلون الدم", fr: "Glycémie", definition: "تركيز الغلوكوز في الدم (0.8-1.2 g/L)" },
                      { ar: "الأنسولين", fr: "Insuline", definition: "هرمون خافض لتحلون الدم تفرزه الخلايا β" },
                      { ar: "الغلوكاغون", fr: "Glucagon", definition: "هرمون رافع لتحلون الدم تفرزه الخلايا α" }
                    ],
                    textbookPages: "ص 60-75",
                    textbookActivities: [
                      {
                        number: "1",
                        title: "قياس تحلون الدم",
                        description: "تحليل منحنيات تحلون الدم قبل وبعد الوجبة",
                        documents: ["منحنى تحلون الدم", "جدول قيم"]
                      },
                      {
                        number: "2",
                        title: "دور البنكرياس",
                        description: "تجارب استئصال وزرع البنكرياس",
                        documents: ["نتائج تجريبية", "رسم تخطيطي"]
                      }
                    ],
                    textbookDocuments: [
                      "وثيقة 1: منحنى تحلون الدم",
                      "وثيقة 2: بنية جزر لانجرهانس",
                      "وثيقة 3: تأثير الأنسولين والغلوكاغون"
                    ],
                    objectives: [
                      "تعريف تحلون الدم وحدوده الطبيعية",
                      "تحديد أعضاء تنظيم تحلون الدم",
                      "شرح آلية التنظيم الهرموني"
                    ],
                    indicators: [
                      "يحدد القيمة الطبيعية لتحلون الدم",
                      "يسمي الهرمونات المتدخلة",
                      "يفسر آلية التغذية الراجعة"
                    ],
                    pedagogicalTools: [
                      "جهاز قياس السكر",
                      "رسومات تخطيطية",
                      "وثائق علمية"
                    ],
                    evaluationCriteria: [
                      "دقة المعلومات",
                      "صحة التفسير",
                      "الربط بين السبب والنتيجة"
                    ]
                  }
                ]
              }
            ]
          },
          {
            code: "D2",
            name: "التحولات الطاقوية",
            units: [
              {
                code: "U1",
                name: "التركيب الضوئي",
                duration: "12 ساعة",
                terminalCompetency: "يقترح حلولًا مبنية على أساس علمي لمشاكل مرتبطة بالتحولات الطاقوية في العالم الحي",
                stageCompetency: "يشرح آليات التركيب الضوئي على المستوى الخلوي والجزيئي",
                lessons: [
                  {
                    code: "L1",
                    title: "التفاعلات الضوئية والتفاعلات اللاضوئية",
                    duration: "6 ساعات",
                    sessionsCount: 3,
                    targetLearnings: [
                      "يحدد مقر التركيب الضوئي",
                      "يميز بين المرحلتين الضوئية واللاضوئية",
                      "يشرح دور الصبغات في التقاط الضوء",
                      "يفسر تحويل الطاقة الضوئية إلى طاقة كيميائية"
                    ],
                    knowledgeResources: [
                      "الصانعة الخضراء (Chloroplaste)",
                      "التيلاكويدات (Thylakoïdes)",
                      "السدى (Stroma)",
                      "اليخضور (Chlorophylle)",
                      "المرحلة الضوئية (Phase photochimique)",
                      "المرحلة اللاضوئية (Phase non photochimique)",
                      "التحلل الضوئي للماء (Photolyse de l'eau)",
                      "دورة كالفن (Cycle de Calvin)"
                    ],
                    methodResources: [
                      "تحليل طيف الامتصاص",
                      "تحليل تجارب روبن وكامن",
                      "قراءة رسومات تخطيطية"
                    ],
                    valueResources: [
                      "تقدير أهمية النباتات في التوازن البيئي",
                      "الوعي بضرورة المحافظة على البيئة"
                    ],
                    transversalCompetencies: [
                      "التفكير التحليلي",
                      "النمذجة"
                    ],
                    prerequisites: [
                      "بنية الخلية النباتية",
                      "مفهوم الطاقة",
                      "التفاعلات الكيميائية"
                    ],
                    keyConcepts: [
                      { ar: "التركيب الضوئي", fr: "Photosynthèse", definition: "عملية تحويل الطاقة الضوئية إلى طاقة كيميائية مخزنة في المادة العضوية" },
                      { ar: "اليخضور", fr: "Chlorophylle", definition: "صبغة خضراء تمتص الضوء الأحمر والأزرق وتعكس الأخضر" }
                    ],
                    textbookPages: "ص 80-100",
                    textbookActivities: [
                      {
                        number: "1",
                        title: "مقر التركيب الضوئي",
                        description: "تحديد البلاستيدات الخضراء كمقر للتركيب الضوئي",
                        documents: ["صور مجهرية", "تجربة أنجلمان"]
                      }
                    ],
                    textbookDocuments: [
                      "وثيقة 1: بنية البلاستيدة الخضراء",
                      "وثيقة 2: طيف امتصاص اليخضور"
                    ],
                    objectives: [
                      "تحديد البلاستيدة الخضراء كمقر للتركيب الضوئي",
                      "وصف مراحل التركيب الضوئي"
                    ],
                    indicators: [
                      "يحدد أجزاء البلاستيدة الخضراء",
                      "يميز بين المرحلتين"
                    ],
                    pedagogicalTools: [
                      "مجهر ضوئي",
                      "شرائح نباتية",
                      "محاكاة رقمية"
                    ],
                    evaluationCriteria: [
                      "دقة التحديد",
                      "صحة التفسير"
                    ]
                  }
                ]
              }
            ]
          }
        ]
      },
      {
        code: "M",
        name: "رياضيات",
        fullName: "شعبة الرياضيات",
        domains: []
      }
    ]
  },
  {
    code: "3AS",
    name: "السنة الثالثة ثانوي",
    branches: [
      {
        code: "SE",
        name: "علوم تجريبية",
        fullName: "شعبة العلوم التجريبية",
        domains: [
          {
            code: "D1",
            name: "التخصص الوظيفي للبروتينات",
            units: [
              {
                code: "U1",
                name: "العلاقة بين بنية ووظيفة البروتين",
                duration: "12 ساعة",
                terminalCompetency: "يقترح حلولًا مبنية على أساس علمي لمشاكل مرتبطة بالتخصص الوظيفي للبروتينات",
                stageCompetency: "يفسر العلاقة بين بنية البروتين ووظيفته",
                lessons: [
                  {
                    code: "L1",
                    title: "النشاط الإنزيمي للبروتينات",
                    duration: "6 ساعات",
                    sessionsCount: 3,
                    targetLearnings: [
                      "يحدد مفهوم الإنزيم",
                      "يشرح آلية التحفيز الإنزيمي",
                      "يحلل العوامل المؤثرة في النشاط الإنزيمي"
                    ],
                    knowledgeResources: [
                      "الإنزيم (Enzyme)",
                      "الموقع الفعال (Site actif)",
                      "مادة التفاعل (Substrat)",
                      "معقد إنزيم-مادة التفاعل (Complexe ES)"
                    ],
                    methodResources: [
                      "تحليل حركية التفاعل الإنزيمي",
                      "رسم وتفسير المنحنيات"
                    ],
                    valueResources: [
                      "الدقة والصرامة العلمية"
                    ],
                    transversalCompetencies: [
                      "التفكير التحليلي"
                    ],
                    prerequisites: [
                      "بنية البروتين",
                      "التفاعلات الكيميائية"
                    ],
                    keyConcepts: [
                      { ar: "الإنزيم", fr: "Enzyme", definition: "بروتين محفز حيوي متخصص" },
                      { ar: "الموقع الفعال", fr: "Site actif", definition: "منطقة من الإنزيم ترتبط بها مادة التفاعل" }
                    ],
                    textbookPages: "ص 10-30",
                    textbookActivities: [],
                    textbookDocuments: [],
                    objectives: ["تعريف الإنزيم", "شرح آلية عمله"],
                    indicators: ["يعرّف الإنزيم", "يرسم الموقع الفعال"],
                    pedagogicalTools: ["وثائق علمية", "محاكاة"],
                    evaluationCriteria: ["الدقة العلمية"]
                  }
                ]
              }
            ]
          },
          {
            code: "D2",
            name: "دور البروتينات في الدفاع عن الذات",
            units: []
          }
        ]
      }
    ]
  },
  {
    code: "1AS",
    name: "السنة الأولى ثانوي",
    branches: [
      {
        code: "JTC",
        name: "جذع مشترك علوم",
        fullName: "جذع مشترك علوم وتكنولوجيا",
        domains: [
          {
            code: "D1",
            name: "استعمال المادة وتحويل الطاقة",
            units: [
              {
                code: "U1",
                name: "المادة والطاقة في العالم الحي",
                duration: "8 ساعات",
                terminalCompetency: "يفسر تحولات المادة والطاقة في العالم الحي",
                stageCompetency: "يحدد مصادر المادة والطاقة في العالم الحي",
                lessons: [
                  {
                    code: "L1",
                    title: "مفهوم العالم الحي",
                    duration: "2 ساعات",
                    sessionsCount: 1,
                    targetLearnings: [
                      "يميز بين العالم الحي والعالم الجامد",
                      "يحدد خصائص الكائنات الحية"
                    ],
                    knowledgeResources: [
                      "العالم الحي (Le monde vivant)",
                      "خصائص الكائنات الحية"
                    ],
                    methodResources: ["الملاحظة والمقارنة"],
                    valueResources: ["احترام الكائنات الحية"],
                    transversalCompetencies: ["التفكير النقدي"],
                    prerequisites: ["معارف من الطور المتوسط"],
                    keyConcepts: [],
                    textbookPages: "ص 8-15",
                    textbookActivities: [],
                    textbookDocuments: [],
                    objectives: ["تعريف العالم الحي"],
                    indicators: ["يميز بين الحي والجامد"],
                    pedagogicalTools: ["عينات حية"],
                    evaluationCriteria: ["صحة التمييز"]
                  }
                ]
              }
            ]
          }
        ]
      }
    ]
  }
];

// دالة للبحث في المنهاج
export function findLesson(levelCode: string, branchCode: string, domainCode: string, unitCode: string, lessonCode: string): CurriculumLesson | null {
  const level = curriculumData.find(l => l.code === levelCode);
  if (!level) return null;
  
  const branch = level.branches.find(b => b.code === branchCode);
  if (!branch) return null;
  
  const domain = branch.domains.find(d => d.code === domainCode);
  if (!domain) return null;
  
  const unit = domain.units.find(u => u.code === unitCode);
  if (!unit) return null;
  
  return unit.lessons.find(l => l.code === lessonCode) || null;
}

export function getLevelBranches(levelCode: string): CurriculumBranch[] {
  const level = curriculumData.find(l => l.code === levelCode);
  return level?.branches || [];
}

export function getBranchDomains(levelCode: string, branchCode: string): CurriculumDomain[] {
  const level = curriculumData.find(l => l.code === levelCode);
  const branch = level?.branches.find(b => b.code === branchCode);
  return branch?.domains || [];
}

export function getDomainUnits(levelCode: string, branchCode: string, domainCode: string): CurriculumUnit[] {
  const level = curriculumData.find(l => l.code === levelCode);
  const branch = level?.branches.find(b => b.code === branchCode);
  const domain = branch?.domains.find(d => d.code === domainCode);
  return domain?.units || [];
}

export function getUnitLessons(levelCode: string, branchCode: string, domainCode: string, unitCode: string): CurriculumLesson[] {
  const level = curriculumData.find(l => l.code === levelCode);
  const branch = level?.branches.find(b => b.code === branchCode);
  const domain = branch?.domains.find(d => d.code === domainCode);
  const unit = domain?.units.find(u => u.code === unitCode);
  return unit?.lessons || [];
}

export function getFullLessonData(levelCode: string, branchCode: string, domainCode: string, unitCode: string, lessonCode: string) {
  const level = curriculumData.find(l => l.code === levelCode);
  if (!level) return null;
  
  const branch = level.branches.find(b => b.code === branchCode);
  if (!branch) return null;
  
  const domain = branch.domains.find(d => d.code === domainCode);
  if (!domain) return null;
  
  const unit = domain.units.find(u => u.code === unitCode);
  if (!unit) return null;
  
  const lesson = unit.lessons.find(l => l.code === lessonCode);
  if (!lesson) return null;
  
  return {
    level: { code: level.code, name: level.name },
    branch: { code: branch.code, name: branch.name, fullName: branch.fullName },
    domain: { code: domain.code, name: domain.name },
    unit: {
      code: unit.code,
      name: unit.name,
      duration: unit.duration,
      terminalCompetency: unit.terminalCompetency,
      stageCompetency: unit.stageCompetency
    },
    lesson
  };
}
