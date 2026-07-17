"use client";

import { useState } from "react";
import Link from "next/link";

interface Unit {
  name: string;
  topics: string[];
}

interface Level {
  name: string;
  code: string;
  branches: {
    name: string;
    code: string;
    domains: {
      name: string;
      units: Unit[];
    }[];
  }[];
}

const curriculum: Level[] = [
  {
    name: "السنة الأولى ثانوي",
    code: "1AS",
    branches: [
      {
        name: "جذع مشترك علوم وتكنولوجيا",
        code: "1AS_JTC",
        domains: [
          {
            name: "استعمال المادة وتحويل الطاقة",
            units: [
              {
                name: "المادة والطاقة في العالم الحي",
                topics: [
                  "مفهوم العالم الحي",
                  "المادة في الكائنات الحية",
                  "تحولات الطاقة",
                ],
              },
              {
                name: "التركيب الضوئي",
                topics: [
                  "مقر التركيب الضوئي",
                  "المواد الضرورية للتركيب الضوئي",
                  "نواتج التركيب الضوئي",
                  "العوامل المؤثرة في التركيب الضوئي",
                ],
              },
              {
                name: "التنفس والتخمر",
                topics: [
                  "التنفس الخلوي",
                  "التخمر",
                  "مقارنة بين التنفس والتخمر",
                ],
              },
            ],
          },
          {
            name: "وحدة بنية الكائنات الحية",
            units: [
              {
                name: "التركيب الكيميائي للخلية",
                topics: [
                  "الماء والأملاح المعدنية",
                  "الجزيئات العضوية",
                  "الحمض النووي ADN",
                ],
              },
              {
                name: "النشاط الإنزيمي للبروتينات",
                topics: [
                  "مفهوم الإنزيم",
                  "آلية التحفيز الإنزيمي",
                  "العوامل المؤثرة في النشاط الإنزيمي",
                ],
              },
            ],
          },
        ],
      },
      {
        name: "جذع مشترك آداب",
        code: "1AS_JTL",
        domains: [
          {
            name: "تنوع وتصنيف الكائنات الحية",
            units: [
              {
                name: "تنوع الكائنات الحية",
                topics: [
                  "التنوع البيولوجي",
                  "معايير التصنيف",
                  "المجموعات التصنيفية",
                ],
              },
            ],
          },
          {
            name: "العلاقة بين الكائنات الحية والبيئة",
            units: [
              {
                name: "الأوساط الحيوية",
                topics: [
                  "العوامل البيئية",
                  "التكيف مع الوسط",
                ],
              },
            ],
          },
        ],
      },
    ],
  },
  {
    name: "السنة الثانية ثانوي",
    code: "2AS",
    branches: [
      {
        name: "علوم تجريبية",
        code: "2AS_SE",
        domains: [
          {
            name: "آليات التنظيم على مستوى العضوية",
            units: [
              {
                name: "التنظيم العصبي",
                topics: [
                  "الاستجابة المنعكسة",
                  "البنية والوظيفة للنسيج العصبي",
                  "الرسالة العصبية",
                  "النقل المشبكي",
                ],
              },
              {
                name: "التنظيم الهرموني",
                topics: [
                  "مفهوم الهرمون",
                  "التنظيم الهرموني لتحلون الدم",
                  "التغذية الراجعة",
                ],
              },
            ],
          },
          {
            name: "الاتصال على مستوى العضوية",
            units: [
              {
                name: "الاتصال العصبي",
                topics: [
                  "طبيعة الرسالة العصبية",
                  "انتشار الرسالة العصبية",
                  "المشبك والنقل المشبكي",
                ],
              },
            ],
          },
          {
            name: "وحدة نشاط البروتينات",
            units: [
              {
                name: "بنية البروتين",
                topics: [
                  "الأحماض الأمينية",
                  "الرابطة الببتيدية",
                  "مستويات بنية البروتين",
                ],
              },
              {
                name: "العلاقة بنية - وظيفة",
                topics: [
                  "تخصص البروتينات",
                  "البروتينات الإنزيمية",
                ],
              },
            ],
          },
        ],
      },
      {
        name: "رياضيات",
        code: "2AS_M",
        domains: [
          {
            name: "الطاقة في العالم الحي",
            units: [
              {
                name: "تحولات الطاقة",
                topics: [
                  "التركيب الضوئي وتخزين الطاقة",
                  "التنفس وتحرير الطاقة",
                ],
              },
            ],
          },
        ],
      },
    ],
  },
  {
    name: "السنة الثالثة ثانوي",
    code: "3AS",
    branches: [
      {
        name: "علوم تجريبية",
        code: "3AS_SE",
        domains: [
          {
            name: "التخصص الوظيفي للبروتينات",
            units: [
              {
                name: "العلاقة بين بنية ووظيفة البروتين",
                topics: [
                  "تعدد البروتينات ووظائفها",
                  "مفهوم الإنزيم",
                  "الخصائص الوظيفية للإنزيمات",
                  "نموذج الإنزيم-مادة التفاعل",
                ],
              },
              {
                name: "التحفيز الإنزيمي",
                topics: [
                  "آلية التحفيز الإنزيمي",
                  "حركية التفاعل الإنزيمي",
                  "العوامل المؤثرة في سرعة التفاعل",
                ],
              },
            ],
          },
          {
            name: "آليات المناعة",
            units: [
              {
                name: "الاستجابة المناعية",
                topics: [
                  "الذات واللاذات",
                  "أنماط الاستجابة المناعية",
                  "الخلايا المناعية",
                ],
              },
              {
                name: "المناعة الخلطية",
                topics: [
                  "الأجسام المضادة",
                  "آلية إنتاج الأجسام المضادة",
                  "التعرف على المستضد",
                ],
              },
              {
                name: "المناعة الخلوية",
                topics: [
                  "الخلايا التائية",
                  "آلية تخريب الخلايا المصابة",
                  "الذاكرة المناعية",
                ],
              },
              {
                name: "اختلالات الجهاز المناعي",
                topics: [
                  "الحساسية",
                  "أمراض المناعة الذاتية",
                  "نقص المناعة المكتسبة (السيدا)",
                ],
              },
            ],
          },
          {
            name: "دور البروتينات في الدفاع عن الذات",
            units: [
              {
                name: "الدور الدفاعي للبروتينات",
                topics: [
                  "بنية الجسم المضاد",
                  "خصوصية الأجسام المضادة",
                  "آلية عمل الأجسام المضادة",
                ],
              },
            ],
          },
          {
            name: "دور البروتينات في الاتصال العصبي",
            units: [
              {
                name: "النقل المشبكي والبروتينات",
                topics: [
                  "قنوات شاردية",
                  "مستقبلات الناقلات العصبية",
                  "المؤثرات على النقل المشبكي",
                ],
              },
            ],
          },
          {
            name: "الوراثة",
            units: [
              {
                name: "آليات انتقال الصفات الوراثية",
                topics: [
                  "الانقسام المنصف",
                  "الوراثة البشرية",
                  "الشذوذات الصبغية",
                ],
              },
              {
                name: "الطفرات",
                topics: [
                  "أنواع الطفرات",
                  "أسباب الطفرات",
                  "آثار الطفرات",
                ],
              },
            ],
          },
          {
            name: "التكتونية العامة",
            units: [
              {
                name: "النشاط التكتوني",
                topics: [
                  "البراكين والزلازل",
                  "حركة الصفائح",
                  "الظواهر الجيولوجية",
                ],
              },
            ],
          },
        ],
      },
    ],
  },
];

export default function CurriculumPage() {
  const [selectedLevel, setSelectedLevel] = useState<Level | null>(null);
  const [selectedBranch, setSelectedBranch] = useState<Level["branches"][0] | null>(null);
  const [expandedDomains, setExpandedDomains] = useState<string[]>([]);
  const [expandedUnits, setExpandedUnits] = useState<string[]>([]);

  function toggleDomain(name: string) {
    setExpandedDomains((prev) =>
      prev.includes(name) ? prev.filter((d) => d !== name) : [...prev, name]
    );
  }

  function toggleUnit(name: string) {
    setExpandedUnits((prev) =>
      prev.includes(name) ? prev.filter((u) => u !== name) : [...prev, name]
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-black text-gray-900 flex items-center gap-2">
          <span>📚</span> متصفح المنهاج
        </h1>
        <p className="text-gray-500 mt-1">استعرض محتوى منهاج علوم الطبيعة والحياة حسب المستوى والشعبة</p>
      </div>

      {/* Level Selection */}
      {!selectedLevel && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {curriculum.map((level) => (
            <button
              key={level.code}
              onClick={() => setSelectedLevel(level)}
              className="bg-white rounded-2xl p-6 border border-gray-100 hover:border-emerald-300 hover:shadow-xl transition-all text-right group"
            >
              <div className="w-16 h-16 gradient-bio rounded-2xl flex items-center justify-center text-white text-2xl font-black mb-4 shadow-lg group-hover:scale-110 transition-transform">
                {level.code}
              </div>
              <h3 className="font-bold text-gray-900 group-hover:text-emerald-700 transition text-lg">
                {level.name}
              </h3>
              <p className="text-sm text-gray-400 mt-2">
                {level.branches.length} شعبة متاحة
              </p>
            </button>
          ))}
        </div>
      )}

      {/* Branch Selection */}
      {selectedLevel && !selectedBranch && (
        <div>
          <div className="flex items-center gap-3 mb-6">
            <button
              onClick={() => setSelectedLevel(null)}
              className="text-emerald-600 hover:text-emerald-700 font-medium flex items-center gap-1"
            >
              <span>→</span> الرجوع
            </button>
            <h2 className="text-xl font-bold text-gray-900">{selectedLevel.name}</h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {selectedLevel.branches.map((branch) => (
              <button
                key={branch.code}
                onClick={() => setSelectedBranch(branch)}
                className="bg-white rounded-2xl p-6 border border-gray-100 hover:border-emerald-300 hover:shadow-xl transition-all text-right group"
              >
                <div className="text-3xl mb-3">🎓</div>
                <h3 className="font-bold text-gray-900 group-hover:text-emerald-700 transition">
                  {branch.name}
                </h3>
                <p className="text-sm text-gray-400 mt-2">
                  {branch.domains.length} مجال تعلمي
                </p>
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Domains & Units */}
      {selectedLevel && selectedBranch && (
        <div>
          <div className="flex items-center gap-3 mb-6">
            <button
              onClick={() => setSelectedBranch(null)}
              className="text-emerald-600 hover:text-emerald-700 font-medium flex items-center gap-1"
            >
              <span>→</span> الرجوع
            </button>
            <div>
              <h2 className="text-xl font-bold text-gray-900">{selectedBranch.name}</h2>
              <p className="text-sm text-gray-400">{selectedLevel.name}</p>
            </div>
          </div>

          <div className="space-y-4">
            {selectedBranch.domains.map((domain) => (
              <div key={domain.name} className="bg-white rounded-2xl border border-gray-100 overflow-hidden">
                <button
                  onClick={() => toggleDomain(domain.name)}
                  className="w-full px-6 py-4 flex items-center justify-between hover:bg-emerald-50 transition"
                >
                  <div className="flex items-center gap-3">
                    <span className="text-2xl">📖</span>
                    <span className="font-bold text-gray-900">{domain.name}</span>
                  </div>
                  <span className={`text-emerald-500 transition-transform ${expandedDomains.includes(domain.name) ? "rotate-180" : ""}`}>
                    ▼
                  </span>
                </button>

                {expandedDomains.includes(domain.name) && (
                  <div className="px-6 pb-4 space-y-3">
                    {domain.units.map((unit) => (
                      <div key={unit.name} className="bg-gray-50 rounded-xl overflow-hidden">
                        <button
                          onClick={() => toggleUnit(unit.name)}
                          className="w-full px-4 py-3 flex items-center justify-between hover:bg-emerald-50 transition"
                        >
                          <div className="flex items-center gap-2">
                            <span className="text-lg">📝</span>
                            <span className="font-medium text-gray-800 text-sm">{unit.name}</span>
                          </div>
                          <span className={`text-gray-400 text-sm transition-transform ${expandedUnits.includes(unit.name) ? "rotate-180" : ""}`}>
                            ▼
                          </span>
                        </button>

                        {expandedUnits.includes(unit.name) && (
                          <div className="px-4 pb-4">
                            <div className="space-y-2">
                              {unit.topics.map((topic) => (
                                <div key={topic} className="flex items-center justify-between bg-white rounded-lg px-3 py-2 border border-gray-100">
                                  <span className="text-sm text-gray-600">{topic}</span>
                                  <Link
                                    href={`/dashboard/generate?type=lesson_plan&level=${selectedBranch.code}&topic=${encodeURIComponent(topic)}&unit=${encodeURIComponent(unit.name)}`}
                                    className="text-xs text-emerald-600 hover:text-emerald-700 font-medium px-2 py-1 rounded-lg hover:bg-emerald-50 transition"
                                  >
                                    إنشاء مذكرة
                                  </Link>
                                </div>
                              ))}
                            </div>
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
