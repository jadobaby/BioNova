import sanitizeHtml from "sanitize-html";

/**
 * تنقية HTML قبل حقنه عبر dangerouslySetInnerHTML.
 * تمنع ثغرات XSS القادمة من محتوى الذكاء الاصطناعي أو إدخالات المستخدمين:
 * يسمح فقط بوسوم التنسيق الأساسية ويحذف السكربتات ومعالجات الأحداث
 * (onclick, onerror ...) وأي روابط غير آمنة.
 */

const ALLOWED_TAGS = [
  "p",
  "br",
  "strong",
  "b",
  "em",
  "i",
  "u",
  "s",
  "code",
  "pre",
  "blockquote",
  "ul",
  "ol",
  "li",
  "table",
  "thead",
  "tbody",
  "tr",
  "th",
  "td",
  "h1",
  "h2",
  "h3",
  "h4",
  "h5",
  "h6",
  "a",
  "span",
  "div",
  "sub",
  "sup",
  "hr",
];

export function sanitizeHtmlContent(dirty: string | undefined | null): string {
  if (!dirty) return "";

  return sanitizeHtml(dirty, {
    allowedTags: ALLOWED_TAGS,
    allowedAttributes: {
      a: ["href", "target", "rel"],
      td: ["colspan", "rowspan"],
      th: ["colspan", "rowspan"],
      ol: ["start"],
    },
    // نسمح فقط بالروابط الآمنة (http/https/mailto)
    allowedSchemes: ["http", "https", "mailto"],
    // الروابط تُفتح في تبويب جديد دائمًا مع حماية noopener
    transformTags: {
      a: sanitizeHtml.simpleTransform("a", {
        rel: "noopener noreferrer",
        target: "_blank",
      }),
    },
  });
}
