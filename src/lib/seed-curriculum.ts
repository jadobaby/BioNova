import { db } from "@/db";
import { levels, branches, domains, units, lessons } from "@/db/schema";

// ============================================================
// قاعدة المعرفة الشاملة لمنهاج علوم الطبيعة والحياة
// التعليم الثانوي الجزائري — جميع المستويات والشعب
// ============================================================

export async function seedFullCurriculum() {
  // تنظيف الجداول (ترتيب عكسي بسبب المفاتيح الأجنبية)
  await db.delete(lessons);
  await db.delete(units);
  await db.delete(domains);
  await db.delete(branches);
  await db.delete(levels);

  // ==================== المستويات ====================
  const [level1] = await db.insert(levels).values({ code: "1AS", name: "السنة الأولى ثانوي", order: 1 }).returning();
  const [level2] = await db.insert(levels).values({ code: "2AS", name: "السنة الثانية ثانوي", order: 2 }).returning();
  const [level3] = await db.insert(levels).values({ code: "3AS", name: "السنة الثالثة ثانوي", order: 3 }).returning();

  // ==================== 1AS — الشعب ====================
  const [b1_jt] = await db.insert(branches).values({ levelId: level1.id, code: "JTC", name: "جذع مشترك علوم", fullName: "جذع مشترك علوم وتكنولوجيا" }).returning();
  const [b1_jl] = await db.insert(branches).values({ levelId: level1.id, code: "JTL", name: "جذع مشترك آداب", fullName: "جذع مشترك آداب" }).returning();

  // ==================== 2AS — الشعب ====================
  const [b2_se] = await db.insert(branches).values({ levelId: level2.id, code: "SE", name: "علوم تجريبية", fullName: "شعبة العلوم التجريبية" }).returning();
  const [b2_m] = await db.insert(branches).values({ levelId: level2.id, code: "M", name: "رياضيات", fullName: "شعبة الرياضيات" }).returning();
  const [b2_tm] = await db.insert(branches).values({ levelId: level2.id, code: "TM", name: "تقني رياضي", fullName: "شعبة التقني رياضي" }).returning();
  const [b2_ge] = await db.insert(branches).values({ levelId: level2.id, code: "GE", name: "تسيير واقتصاد", fullName: "شعبة التسيير والاقتصاد" }).returning();

  // ==================== 3AS — الشعب ====================
  const [b3_se] = await db.insert(branches).values({ levelId: level3.id, code: "SE", name: "علوم تجريبية", fullName: "شعبة العلوم التجريبية" }).returning();
  const [b3_m] = await db.insert(branches).values({ levelId: level3.id, code: "M", name: "رياضيات", fullName: "شعبة الرياضيات" }).returning();

  // ============================================================
  // 1AS — جذع مشترك علوم وتكنولوجيا
  // ============================================================
  const [d1_1] = await db.insert(domains).values({ branchId: b1_jt.id, code: "D1", name: "استعمال المادة وتحويل الطاقة", order: 1 }).returning();
  const [d1_2] = await db.insert(domains).values({ branchId: b1_jt.id, code: "D2", name: "وحدة بنية الكائنات الحية", order: 2 }).returning();

  // — المجال 1: الوحدة 1
  const [u1_1_1] = await db.insert(units).values({ domainId: d1_1.id, code: "U1", name: "المادة والطاقة في العالم الحي", order: 1, duration: "8 ساعات", terminalCompetency: "يفسر تحولات المادة والطاقة في العالم الحي", stageCompetency: "يحدد مصادر المادة والطاقة" }).returning();

  await insertLesson(u1_1_1.id, "L1", "التركيب الضوئي وإنتاج المادة العضوية", 1, "4 ساعات", 2,
    ["يحدد مقر التركيب الضوئي", "يحدد المواد الضرورية للتركيب الضوئي", "يحدد نواتج التركيب الضوئي"],
    ["التركيب الضوئي (Photosynthèse)", "الصانعة الخضراء (Chloroplaste)", "اليخضور (Chlorophylle)", "ثاني أكسيد الكربون (CO2)", "الماء (H2O)", "الغلوكوز (Glucose)", "الأكسجين (O2)", "النشاء (Amidon)"],
    ["تحليل نتائج تجريبية", "إنجاز تجارب بسيطة", "رسم تخطيطي"],
    ["التعامل المسؤول مع النباتات", "تقدير أهمية النباتات"],
    [{ ar: "التركيب الضوئي", fr: "Photosynthèse", definition: "عملية بيولوجية تحول فيها النباتات الخضراء الطاقة الضوئية إلى طاقة كيميائية مخزنة في المادة العضوية" }],
    ["مفهوم الخلية", "أعضاء الجهاز النباتي"]
  );
  await insertLesson(u1_1_1.id, "L2", "التنفس والتخمر", 2, "4 ساعات", 2,
    ["يحدد مفهوم التنفس الخلوي", "يحدد مفهوم التخمر", "يقارن بين التنفس والتخمر"],
    ["التنفس (Respiration)", "التخمر (Fermentation)", "الميتوكندري (Mitochondrie)", "ATP", "حمض اللبن (Acide lactique)", "الإيثانول (Éthanol)"],
    ["تحليل منحنيات", "مقارنة نتائج تجريبية"],
    ["الوعي بأهمية التنفس"],
    [{ ar: "التنفس الخلوي", fr: "Respiration cellulaire", definition: "تفكيك المادة العضوية بوجود الأكسجين لإنتاج الطاقة (ATP)" }],
    ["التركيب الضوئي", "مفهوم الطاقة"]
  );

  // — المجال 2: الوحدة 1
  const [u1_2_1] = await db.insert(units).values({ domainId: d1_2.id, code: "U1", name: "التركيب الكيميائي للخلية", order: 1, duration: "8 ساعات", terminalCompetency: "يحدد التركيب الكيميائي للخلية", stageCompetency: "يتعرف على الجزيئات الأساسية المكونة للخلية" }).returning();

  await insertLesson(u1_2_1.id, "L1", "الجزيئات البيولوجية الكبيرة", 1, "4 ساعات", 2,
    ["يحدد أنواع الجزيئات البيولوجية", "يحدد بنية ووظيفة كل نوع"],
    ["السكريات (Glucides)", "البروتينات (Protéines)", "الدسم (Lipides)", "الأحماض النووية (Acides nucléiques)", "الحمض الأميني (Acide aminé)", "النوكليوتيد (Nucléotide)"],
    ["الكشف عن الجزيئات العضوية", "تحليل نتائج"],
    ["الدقة العلمية"],
    [{ ar: "الجزيئات البيولوجية", fr: "Biomolécules", definition: "جزيئات عضوية كبيرة تدخل في تركيب الخلية" }],
    ["مفهوم الخلية"]
  );
  await insertLesson(u1_2_1.id, "L2", "بنية الحمض النووي ADN", 2, "4 ساعات", 2,
    ["يصف بنية جزيئة ADN", "يحدد قواعد تكامل الأسس الآزوتية"],
    ["الحمض النووي الريبي منقوص الأكسجين (ADN)", "النوكليوتيد (Nucléotide)", "الأسس الآزوتية (Bases azotées)", "أدنين (Adénine)", "تيمين (Thymine)", "سيتوزين (Cytosine)", "غوانين (Guanine)", "اللولب المضاعف (Double hélice)"],
    ["بناء نموذج ADN", "تحليل تركيب نوكليوتيدي"],
    ["تقدير أهمية الاكتشافات العلمية"],
    [{ ar: "ADN", fr: "Acide désoxyribonucléique", definition: "جزيئة تحمل المعلومة الوراثية، تتكون من سلسلتين نوكليوتيديتين ملتفتين" }],
    ["مفهوم الخلية", "الجزيئات العضوية"]
  );

  // ============================================================
  // 1AS — جذع مشترك آداب
  // ============================================================
  const [d1_l1] = await db.insert(domains).values({ branchId: b1_jl.id, code: "D1", name: "تنوع الكائنات الحية وتصنيفها", order: 1 }).returning();
  const [u1_l_1] = await db.insert(units).values({ domainId: d1_l1.id, code: "U1", name: "تنوع الكائنات الحية", order: 1, duration: "6 ساعات", terminalCompetency: "يتعرف على التنوع البيولوجي وأهميته", stageCompetency: "يصنف الكائنات الحية" }).returning();
  await insertLesson(u1_l_1.id, "L1", "التنوع البيولوجي ومعايير التصنيف", 1, "4 ساعات", 2,
    ["يتعرف على التنوع البيولوجي", "يستخدم معايير لتصنيف الكائنات"],
    ["التنوع البيولوجي (Biodiversité)", "التصنيف (Classification)", "المعيار (Critère)"],
    ["الملاحظة والمقارنة", "استخدام مفاتيح التصنيف"],
    ["احترام الكائنات الحية وبيئتها"],
    [{ ar: "التنوع البيولوجي", fr: "Biodiversité", definition: "تنوع الكائنات الحية في وسط بيئي" }],
    ["معارف الطور المتوسط"]
  );

  // ============================================================
  // 2AS — علوم تجريبية — المجال 1: التنظيم العصبي
  // ============================================================
  const [d2_1] = await db.insert(domains).values({ branchId: b2_se.id, code: "D1", name: "آليات التنظيم على مستوى العضوية", order: 1 }).returning();

  const [u2_1_1] = await db.insert(units).values({ domainId: d2_1.id, code: "U1", name: "التنظيم العصبي", order: 1, duration: "16 ساعة", terminalCompetency: "يقترح حلولًا مبنية على أساس علمي لمشاكل مرتبطة بالتنظيم الوظيفي في العضوية", stageCompetency: "يحدد دور الجهاز العصبي في التنظيم الوظيفي للعضوية" }).returning();

  await insertLesson(u2_1_1.id, "L1", "المنعكس العضلي", 1, "4 ساعات", 2,
    ["يحدد مفهوم المنعكس العضلي", "يحلل مكونات القوس الانعكاسية", "يفسر آلية حدوث المنعكس العضلي", "يحدد دور المنعكس العضلي في الحفاظ على وضعية الجسم"],
    ["المنعكس العضلي (Réflexe myotatique)", "القوس الانعكاسية (Arc réflexe)", "المستقبل الحسي (Récepteur sensoriel)", "المغزل العضلي (Fuseau neuromusculaire)", "الليف العصبي الحسي (Fibre nerveuse sensitive)", "المركز العصبي (Centre nerveux)", "الليف العصبي الحركي (Fibre nerveuse motrice)", "العضو المنفذ (Organe effecteur)", "المشبك (Synapse)"],
    ["استقصاء المعلومات من وثائق", "تحليل تسجيلات كهربائية", "إنجاز رسومات تخطيطية وظيفية"],
    ["الدقة والموضوعية", "العمل التعاوني"],
    [{ ar: "المنعكس العضلي", fr: "Réflexe myotatique", definition: "استجابة عضلية لا إرادية ناتجة عن تمدد العضلة" }, { ar: "القوس الانعكاسية", fr: "Arc réflexe", definition: "المسار العصبي من المستقبل إلى العضو المنفذ" }, { ar: "المغزل العضلي", fr: "Fuseau neuromusculaire", definition: "مستقبل حسي يتنبه بالتمدد" }],
    ["مفهوم التنبيه والاستجابة", "بنية الخلية العصبية"]
  );
  await insertLesson(u2_1_1.id, "L2", "طبيعة الرسالة العصبية", 2, "4 ساعات", 2,
    ["يحدد طبيعة الرسالة العصبية", "يفسر آلية توليد كمون العمل", "يحلل خصائص السيالة العصبية"],
    ["كمون الراحة (Potentiel de repos)", "كمون العمل (Potentiel d'action)", "الاستقطاب (Polarisation)", "زوال الاستقطاب (Dépolarisation)", "عودة الاستقطاب (Repolarisation)", "العتبة (Seuil)", "قانون الكل أو لا شيء (Loi du tout ou rien)"],
    ["تحليل تسجيلات راسم الاهتزاز", "قراءة منحنيات كمون العمل"],
    ["الدقة في القياس"],
    [{ ar: "كمون الراحة", fr: "Potentiel de repos", definition: "فرق الكمون بين وجهي الغشاء في حالة الراحة (-70mV)" }, { ar: "كمون العمل", fr: "Potentiel d'action", definition: "تغير عابر في كمون الغشاء استجابة لتنبيه فوق عتبوي" }],
    ["بنية الغشاء الهيولي", "النقل عبر الغشاء"]
  );
  await insertLesson(u2_1_1.id, "L3", "النقل المشبكي", 3, "4 ساعات", 2,
    ["يحدد بنية المشبك", "يفسر آلية النقل المشبكي", "يحدد دور الناقلات العصبية"],
    ["المشبك (Synapse)", "الزر المشبكي (Bouton synaptique)", "الشق المشبكي (Fente synaptique)", "الحويصلات المشبكية (Vésicules synaptiques)", "الناقل العصبي (Neurotransmetteur)", "الأستيل كولين (Acétylcholine)", "المستقبلات الغشائية (Récepteurs membranaires)"],
    ["تحليل صور مجهرية إلكترونية", "بناء نموذج للمشبك"],
    ["الوعي بمخاطر المؤثرات على النقل المشبكي"],
    [{ ar: "المشبك", fr: "Synapse", definition: "منطقة الاتصال الوظيفي بين عصبونين" }, { ar: "الناقل العصبي", fr: "Neurotransmetteur", definition: "جزيء كيميائي ينقل الرسالة عبر المشبك" }],
    ["بنية العصبون", "كمون العمل"]
  );
  await insertLesson(u2_1_1.id, "L4", "الإدماج العصبي", 4, "4 ساعات", 2,
    ["يحدد مفهوم الإدماج العصبي", "يفسر كيفية اتخاذ القرار على مستوى المركز العصبي"],
    ["الإدماج العصبي (Intégration nerveuse)", "التجميع الزمني (Sommation temporelle)", "التجميع المكاني (Sommation spatiale)", "PPSE", "PPSI"],
    ["تحليل تسجيلات كمونات بعد مشبكية", "المقارنة والاستنتاج"],
    ["التفكير النقدي"],
    [{ ar: "الإدماج العصبي", fr: "Intégration nerveuse", definition: "معالجة المعلومات على مستوى المركز العصبي" }],
    ["النقل المشبكي", "كمون العمل"]
  );

  // 2AS SE — المجال 1: الوحدة 2: التنظيم الهرموني
  const [u2_1_2] = await db.insert(units).values({ domainId: d2_1.id, code: "U2", name: "التنظيم الهرموني", order: 2, duration: "12 ساعة", terminalCompetency: "يقترح حلولًا مبنية على أساس علمي لمشاكل مرتبطة بالتنظيم الوظيفي في العضوية", stageCompetency: "يحدد دور الجهاز الهرموني في التنظيم الوظيفي" }).returning();

  await insertLesson(u2_1_2.id, "L1", "تنظيم تحلون الدم", 1, "4 ساعات", 2,
    ["يحدد مفهوم تحلون الدم", "يشرح آلية تنظيم تحلون الدم", "يحدد دور الأنسولين والغلوكاغون"],
    ["تحلون الدم (Glycémie)", "الأنسولين (Insuline)", "الغلوكاغون (Glucagon)", "البنكرياس (Pancréas)", "جزر لانجرهانس (Îlots de Langerhans)", "الخلايا بيتا (Cellules β)", "الخلايا ألفا (Cellules α)", "التغذية الراجعة (Rétrocontrôle)"],
    ["تحليل منحنيات تحلون الدم", "قراءة نتائج تجريبية"],
    ["الوعي بأهمية التوازن الغذائي"],
    [{ ar: "تحلون الدم", fr: "Glycémie", definition: "تركيز الغلوكوز في الدم (0.8-1.2 g/L)" }, { ar: "الأنسولين", fr: "Insuline", definition: "هرمون خافض لتحلون الدم" }],
    ["الهضم والامتصاص", "مفهوم الهرمون"]
  );
  await insertLesson(u2_1_2.id, "L2", "داء السكري", 2, "4 ساعات", 2,
    ["يميز بين نوعي داء السكري", "يفسر أسباب كل نوع", "يقترح طرق الوقاية والعلاج"],
    ["داء السكري النوع 1 (Diabète type 1)", "داء السكري النوع 2 (Diabète type 2)", "مناعة ذاتية (Auto-immunité)", "مقاومة الأنسولين (Insulino-résistance)"],
    ["تحليل وثائق طبية", "الاستدلال العلمي"],
    ["المسؤولية تجاه الصحة"],
    [{ ar: "داء السكري", fr: "Diabète", definition: "اضطراب مزمن يتميز بارتفاع مستمر لتحلون الدم" }],
    ["تنظيم تحلون الدم", "دور الأنسولين"]
  );

  // 2AS SE — المجال 2: التحولات الطاقوية
  const [d2_2] = await db.insert(domains).values({ branchId: b2_se.id, code: "D2", name: "التحولات الطاقوية في الكائنات الحية", order: 2 }).returning();
  const [u2_2_1] = await db.insert(units).values({ domainId: d2_2.id, code: "U1", name: "آليات التركيب الضوئي", order: 1, duration: "12 ساعة", terminalCompetency: "يفسر آليات تحويل الطاقة في الكائنات الحية", stageCompetency: "يشرح آليات التركيب الضوئي" }).returning();

  await insertLesson(u2_2_1.id, "L1", "التفاعلات الضوئية واللاضوئية", 1, "6 ساعات", 3,
    ["يحدد مقر التركيب الضوئي", "يميز بين المرحلتين الضوئية واللاضوئية", "يشرح دور الصبغات", "يفسر تحويل الطاقة الضوئية إلى كيميائية"],
    ["الصانعة الخضراء (Chloroplaste)", "التيلاكويدات (Thylakoïdes)", "السدى (Stroma)", "اليخضور (Chlorophylle)", "المرحلة الضوئية (Phase photochimique)", "المرحلة اللاضوئية (Phase non photochimique)", "التحلل الضوئي للماء (Photolyse)", "دورة كالفن (Cycle de Calvin)"],
    ["تحليل طيف الامتصاص", "تحليل تجارب"],
    ["تقدير أهمية النباتات"],
    [{ ar: "التركيب الضوئي", fr: "Photosynthèse", definition: "تحويل الطاقة الضوئية إلى طاقة كيميائية" }],
    ["بنية الخلية النباتية", "مفهوم الطاقة"]
  );

  const [u2_2_2] = await db.insert(units).values({ domainId: d2_2.id, code: "U2", name: "آليات التنفس والتخمر", order: 2, duration: "8 ساعات", terminalCompetency: "يفسر آليات تحويل الطاقة", stageCompetency: "يشرح آليات التنفس والتخمر على المستوى الخلوي" }).returning();
  await insertLesson(u2_2_2.id, "L1", "التنفس الخلوي", 1, "4 ساعات", 2,
    ["يحدد مقر التنفس الخلوي", "يشرح مراحل التنفس الخلوي"],
    ["انحلال الغلوكوز (Glycolyse)", "حلقة كريبس (Cycle de Krebs)", "السلسلة التنفسية (Chaîne respiratoire)", "الميتوكندري (Mitochondrie)", "ATP"],
    ["تحليل رسومات تخطيطية", "مقارنة الحصيلة الطاقوية"],
    ["فهم أهمية الطاقة الحيوية"],
    [{ ar: "التنفس الخلوي", fr: "Respiration cellulaire", definition: "هدم الغلوكوز بوجود O2 لإنتاج ATP" }],
    ["التركيب الضوئي", "بنية الميتوكندري"]
  );

  // 2AS SE — المجال 3: نشاط البروتينات
  const [d2_3] = await db.insert(domains).values({ branchId: b2_se.id, code: "D3", name: "نشاط البروتينات", order: 3 }).returning();
  const [u2_3_1] = await db.insert(units).values({ domainId: d2_3.id, code: "U1", name: "بنية البروتين ووظيفته", order: 1, duration: "8 ساعات", terminalCompetency: "يربط بين بنية البروتين ووظيفته", stageCompetency: "يحدد العلاقة بنية-وظيفة" }).returning();
  await insertLesson(u2_3_1.id, "L1", "بنية البروتين", 1, "4 ساعات", 2,
    ["يحدد التركيب الكيميائي للبروتين", "يميز مستويات بنية البروتين"],
    ["الحمض الأميني (Acide aminé)", "الرابطة الببتيدية (Liaison peptidique)", "البنية الأولية (Structure primaire)", "البنية الثانوية (Structure secondaire)", "البنية الثالثية (Structure tertiaire)", "البنية الرابعية (Structure quaternaire)"],
    ["تحليل نماذج جزيئية", "المقارنة"],
    ["الدقة العلمية"],
    [{ ar: "البروتين", fr: "Protéine", definition: "جزيئة بيولوجية كبيرة تتكون من سلسلة أحماض أمينية" }],
    ["الجزيئات العضوية"]
  );

  // ============================================================
  // 2AS — رياضيات
  // ============================================================
  const [d2_m1] = await db.insert(domains).values({ branchId: b2_m.id, code: "D1", name: "الطاقة في العالم الحي", order: 1 }).returning();
  const [u2_m_1] = await db.insert(units).values({ domainId: d2_m1.id, code: "U1", name: "تحولات الطاقة", order: 1, duration: "8 ساعات", terminalCompetency: "يفسر تحولات الطاقة في الكائنات الحية", stageCompetency: "يحدد مصادر الطاقة" }).returning();
  await insertLesson(u2_m_1.id, "L1", "التركيب الضوئي والتنفس", 1, "4 ساعات", 2,
    ["يقارن بين التركيب الضوئي والتنفس", "يحدد مصادر الطاقة في الكائنات الحية"],
    ["التركيب الضوئي (Photosynthèse)", "التنفس (Respiration)", "ATP"],
    ["المقارنة والتحليل"],
    ["تقدير أهمية الطاقة"],
    [],
    ["معارف السنة الأولى"]
  );

  // ============================================================
  // 3AS — علوم تجريبية
  // ============================================================
  const [d3_1] = await db.insert(domains).values({ branchId: b3_se.id, code: "D1", name: "التخصص الوظيفي للبروتينات", order: 1 }).returning();
  const [u3_1_1] = await db.insert(units).values({ domainId: d3_1.id, code: "U1", name: "العلاقة بين بنية ووظيفة البروتين", order: 1, duration: "12 ساعة", terminalCompetency: "يقترح حلولًا مبنية على أساس علمي لمشاكل مرتبطة بالتخصص الوظيفي للبروتينات", stageCompetency: "يفسر العلاقة بين بنية البروتين ووظيفته" }).returning();

  await insertLesson(u3_1_1.id, "L1", "النشاط الإنزيمي للبروتينات", 1, "6 ساعات", 3,
    ["يحدد مفهوم الإنزيم", "يشرح آلية التحفيز الإنزيمي", "يحلل العوامل المؤثرة"],
    ["الإنزيم (Enzyme)", "الموقع الفعال (Site actif)", "مادة التفاعل (Substrat)", "معقد إنزيم-مادة التفاعل (Complexe ES)", "سرعة التفاعل (Vitesse de réaction)", "Vmax", "Km"],
    ["تحليل حركية التفاعل الإنزيمي", "رسم وتفسير المنحنيات"],
    ["الصرامة العلمية"],
    [{ ar: "الإنزيم", fr: "Enzyme", definition: "بروتين محفز حيوي متخصص يسرع التفاعل دون أن يستهلك" }, { ar: "الموقع الفعال", fr: "Site actif", definition: "منطقة من الإنزيم ترتبط بها مادة التفاعل" }],
    ["بنية البروتين", "التفاعلات الكيميائية"]
  );

  // 3AS SE — المجال 2: المناعة
  const [d3_2] = await db.insert(domains).values({ branchId: b3_se.id, code: "D2", name: "دور البروتينات في الدفاع عن الذات", order: 2 }).returning();
  const [u3_2_1] = await db.insert(units).values({ domainId: d3_2.id, code: "U1", name: "الاستجابة المناعية", order: 1, duration: "20 ساعة", terminalCompetency: "يقترح حلولًا لمشاكل مناعية", stageCompetency: "يشرح آليات الاستجابة المناعية" }).returning();

  await insertLesson(u3_2_1.id, "L1", "الذات واللاذات", 1, "4 ساعات", 2,
    ["يحدد مفهوم الذات واللاذات", "يشرح دور CMH في تحديد الذات"],
    ["الذات (Le soi)", "اللاذات (Le non-soi)", "مولد الضد (Antigène)", "CMH (Complexe majeur d'histocompatibilité)", "محددات مولد الضد (Épitopes)"],
    ["تحليل نتائج زراعة الأعضاء", "الاستدلال العلمي"],
    ["الوعي بأهمية التبرع بالأعضاء"],
    [{ ar: "الذات", fr: "Le soi", definition: "مجموع الجزيئات الخاصة بالعضوية المميزة لها" }, { ar: "مولد الضد", fr: "Antigène", definition: "كل جزيئة قادرة على إثارة استجابة مناعية" }],
    ["بنية الغشاء الهيولي"]
  );
  await insertLesson(u3_2_1.id, "L2", "المناعة الخلطية", 2, "4 ساعات", 2,
    ["يحدد بنية الجسم المضاد", "يشرح آلية إنتاج الأجسام المضادة", "يفسر خصوصية الأجسام المضادة"],
    ["الجسم المضاد (Anticorps)", "الغلوبيلين المناعي (Immunoglobuline)", "اللمفاويات B (Lymphocytes B)", "البلازموسيت (Plasmocyte)", "معقد مناعي (Complexe immun)"],
    ["تحليل تجارب أوختيرلوني", "تحليل بنية الجسم المضاد"],
    ["تقدير البحث العلمي"],
    [{ ar: "الجسم المضاد", fr: "Anticorps", definition: "بروتين مناعي تفرزه البلازموسيتات يرتبط نوعيًا بمولد الضد" }],
    ["الذات واللاذات"]
  );
  await insertLesson(u3_2_1.id, "L3", "المناعة الخلوية", 3, "4 ساعات", 2,
    ["يحدد دور اللمفاويات T", "يشرح آلية التخريب الخلوي", "يميز بين أنواع LT"],
    ["اللمفاويات T (Lymphocytes T)", "LTc (Lymphocytes T cytotoxiques)", "LTh (Lymphocytes T auxiliaires)", "البيرفورين (Perforine)", "الأنترلوكين (Interleukine)"],
    ["تحليل تجارب الانحلال الخلوي", "تحليل صور"],
    ["الوعي بخطورة الأمراض المناعية"],
    [{ ar: "المناعة الخلوية", fr: "Immunité cellulaire", definition: "استجابة مناعية يتم فيها تخريب الخلايا المصابة مباشرة" }],
    ["المناعة الخلطية", "الذات واللاذات"]
  );
  await insertLesson(u3_2_1.id, "L4", "اختلالات الجهاز المناعي", 4, "4 ساعات", 2,
    ["يحدد أنواع الاختلالات المناعية", "يشرح آلية نقص المناعة المكتسبة"],
    ["الحساسية (Allergie)", "أمراض المناعة الذاتية (Maladies auto-immunes)", "السيدا (SIDA)", "فيروس VIH", "نقص المناعة (Immunodéficience)"],
    ["تحليل وثائق طبية", "الاستدلال"],
    ["المسؤولية تجاه الصحة والوقاية"],
    [{ ar: "السيدا", fr: "SIDA", definition: "متلازمة نقص المناعة المكتسبة" }],
    ["المناعة الخلطية والخلوية"]
  );

  // 3AS SE — المجال 3: الوراثة
  const [d3_3] = await db.insert(domains).values({ branchId: b3_se.id, code: "D3", name: "آليات انتقال الصفات الوراثية", order: 3 }).returning();
  const [u3_3_1] = await db.insert(units).values({ domainId: d3_3.id, code: "U1", name: "من البروتين إلى الصفة", order: 1, duration: "16 ساعة", terminalCompetency: "يفسر آليات انتقال الصفات الوراثية", stageCompetency: "يربط بين المورثة والبروتين والصفة" }).returning();

  await insertLesson(u3_3_1.id, "L1", "تركيب البروتين", 1, "6 ساعات", 3,
    ["يشرح آلية الاستنساخ", "يشرح آلية الترجمة", "يحدد العلاقة مورثة-بروتين"],
    ["الاستنساخ (Transcription)", "ARNm", "الترجمة (Traduction)", "الريبوزوم (Ribosome)", "الرامزة (Codon)", "الرامزة المضادة (Anti-codon)", "ARNt"],
    ["تحليل مخططات الاستنساخ والترجمة", "استخدام جدول الشفرة الوراثية"],
    ["تقدير أهمية الشفرة الوراثية"],
    [{ ar: "الاستنساخ", fr: "Transcription", definition: "نسخ المعلومة الوراثية من ADN إلى ARNm" }, { ar: "الترجمة", fr: "Traduction", definition: "ترجمة المعلومة من ARNm إلى سلسلة أحماض أمينية (بروتين)" }],
    ["بنية ADN", "بنية البروتين"]
  );
  await insertLesson(u3_3_1.id, "L2", "الطفرات وعلاقتها بالبروتينات", 2, "4 ساعات", 2,
    ["يحدد أنواع الطفرات", "يفسر تأثير الطفرة على البروتين"],
    ["الطفرة (Mutation)", "طفرة نقطية (Mutation ponctuelle)", "الاستبدال (Substitution)", "الإضافة (Addition)", "الحذف (Délétion)", "المرض الوراثي (Maladie génétique)", "فقر الدم المنجلي (Drépanocytose)"],
    ["مقارنة تسلسلات نوكليوتيدية", "تحليل حالات مرضية"],
    ["الوعي بالأمراض الوراثية"],
    [{ ar: "الطفرة", fr: "Mutation", definition: "تغير في تسلسل النوكليوتيدات لجزيئة ADN" }],
    ["تركيب البروتين", "بنية ADN"]
  );

  // 3AS SE — المجال 4: التكتونية
  const [d3_4] = await db.insert(domains).values({ branchId: b3_se.id, code: "D4", name: "التكتونية العامة", order: 4 }).returning();
  const [u3_4_1] = await db.insert(units).values({ domainId: d3_4.id, code: "U1", name: "النشاط التكتوني وعلاقته بالجيولوجيا", order: 1, duration: "8 ساعات", terminalCompetency: "يفسر الظواهر الجيولوجية المرتبطة بحركة الصفائح", stageCompetency: "يحدد العلاقة بين البنيات الجيولوجية والنشاط التكتوني" }).returning();
  await insertLesson(u3_4_1.id, "L1", "البراكين والزلازل", 1, "4 ساعات", 2,
    ["يحدد آلية حدوث الزلازل", "يحدد أنواع البراكين", "يربط بين النشاط الجيولوجي وحركة الصفائح"],
    ["الزلزال (Séisme)", "البركان (Volcan)", "الصفائح التكتونية (Plaques tectoniques)", "الغلاف الصخري (Lithosphère)", "بؤرة الزلزال (Foyer)", "المركز السطحي (Épicentre)"],
    ["تحليل خرائط", "قراءة مخططات"],
    ["الوعي بالمخاطر الطبيعية"],
    [{ ar: "الصفائح التكتونية", fr: "Plaques tectoniques", definition: "قطع كبيرة من الغلاف الصخري تتحرك فوق الأستينوسفير" }],
    ["بنية الأرض"]
  );

  // 3AS — رياضيات
  const [d3_m1] = await db.insert(domains).values({ branchId: b3_m.id, code: "D1", name: "وحدة الكائن الحي", order: 1 }).returning();
  const [u3_m_1] = await db.insert(units).values({ domainId: d3_m1.id, code: "U1", name: "آليات التنظيم", order: 1, duration: "8 ساعات", terminalCompetency: "يفسر آليات التنظيم", stageCompetency: "يحدد آليات التنظيم" }).returning();
  await insertLesson(u3_m_1.id, "L1", "التنظيم العصبي الهرموني", 1, "4 ساعات", 2,
    ["يقارن بين التنظيم العصبي والهرموني", "يشرح تكامل الجهازين"],
    ["التنظيم العصبي (Régulation nerveuse)", "التنظيم الهرموني (Régulation hormonale)", "التغذية الراجعة (Rétrocontrôle)"],
    ["المقارنة والتحليل"],
    ["فهم تكامل الأجهزة"],
    [],
    ["معارف السنة الثانية"]
  );

  // 2AS — تقني رياضي
  const [d2_tm1] = await db.insert(domains).values({ branchId: b2_tm.id, code: "D1", name: "وحدة الكائن الحي", order: 1 }).returning();
  const [u2_tm_1] = await db.insert(units).values({ domainId: d2_tm1.id, code: "U1", name: "التنسيق الوظيفي", order: 1, duration: "8 ساعات", terminalCompetency: "يفسر آليات التنسيق الوظيفي", stageCompetency: "يحدد آليات التنسيق" }).returning();
  await insertLesson(u2_tm_1.id, "L1", "الاتصال العصبي", 1, "4 ساعات", 2,
    ["يحدد مفهوم الاتصال العصبي", "يشرح دور الجهاز العصبي في التنسيق"],
    ["الاتصال العصبي (Communication nerveuse)", "السيالة العصبية (Influx nerveux)", "المنعكس (Réflexe)"],
    ["تحليل وثائق"],
    ["فهم أهمية الجهاز العصبي"],
    [],
    ["معارف السنة الأولى"]
  );

  // 2AS — تسيير واقتصاد
  const [d2_ge1] = await db.insert(domains).values({ branchId: b2_ge.id, code: "D1", name: "الإنسان والبيئة", order: 1 }).returning();
  const [u2_ge_1] = await db.insert(units).values({ domainId: d2_ge1.id, code: "U1", name: "التوازنات الطبيعية", order: 1, duration: "6 ساعات", terminalCompetency: "يعي أهمية التوازنات الطبيعية", stageCompetency: "يحدد العوامل المؤثرة" }).returning();
  await insertLesson(u2_ge_1.id, "L1", "النظام البيئي والتوازنات", 1, "3 ساعات", 1,
    ["يعرف النظام البيئي", "يحدد العوامل المؤثرة في التوازن"],
    ["النظام البيئي (Écosystème)", "السلسلة الغذائية (Chaîne alimentaire)", "الشبكة الغذائية (Réseau alimentaire)", "التوازن البيئي (Équilibre écologique)"],
    ["تحليل وثائق بيئية"],
    ["المسؤولية البيئية"],
    [{ ar: "النظام البيئي", fr: "Écosystème", definition: "مجموعة الكائنات الحية والوسط الذي تعيش فيه مع العلاقات بينها" }],
    ["معارف الطور المتوسط"]
  );

  return { success: true, message: "تم تحميل المنهاج الكامل بنجاح" };
}

// دالة مساعدة لإدراج درس
async function insertLesson(
  unitId: string, code: string, title: string, order: number,
  duration: string, sessionsCount: number,
  targetLearnings: string[], knowledgeResources: string[],
  methodResources: string[], valueResources: string[],
  keyConcepts: { ar: string; fr: string; definition?: string }[],
  prerequisites: string[]
) {
  await db.insert(lessons).values({
    unitId, code, title, order, duration, sessionsCount,
    targetLearnings: JSON.stringify(targetLearnings),
    knowledgeResources: JSON.stringify(knowledgeResources),
    methodResources: JSON.stringify(methodResources),
    valueResources: JSON.stringify(valueResources),
    transversalCompetencies: JSON.stringify(["التفكير النقدي", "التواصل العلمي", "حل المشكلات"]),
    prerequisites: JSON.stringify(prerequisites),
    keyConcepts: JSON.stringify(keyConcepts),
    objectives: JSON.stringify(targetLearnings),
    indicators: JSON.stringify(targetLearnings.map(t => `مؤشر: ${t}`)),
    pedagogicalTools: JSON.stringify(["الكتاب المدرسي", "جهاز العرض", "وثائق علمية", "رسومات تخطيطية"]),
    evaluationCriteria: JSON.stringify(["الملاءمة", "الاستعمال السليم للأدوات", "الانسجام", "الإتقان"]),
  });
}
