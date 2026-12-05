'use strict';
/* SpecLedger — UI translations (English / Arabic). The Markdown export itself stays English on purpose:
   it is a technical document (URLs, TypeScript, enum labels keep their original Arabic text). */
const I18N = {
  en: {
    'lang.other': 'العربية', 'lang.title': 'Switch language',
    'app.sub': 'Swagger snapshots, diff and Markdown export', 'app.title': 'SpecLedger — Swagger snapshots, diff & Markdown export',
    'theme.title': 'Switch light / dark theme', 'upload': 'Upload swagger.json',
    'tab.explorer': 'Explorer', 'tab.changes': 'Changes', 'tab.snaps': 'Snapshots', 'tab.coverage': 'Coverage',
    'cmp.viewing': 'Viewing', 'cmp.with': 'Compared with', 'cmp.none': '— none —',
    'hero.h1': 'Know exactly what changed in your API.',
    'hero.p': 'Drop a swagger.json and SpecLedger keeps it as a snapshot in your browser. Upload the next version and it shows what is new, removed or changed, then exports the endpoints you pick as one Markdown file.',
    'hero.choose': 'Choose file', 'hero.hint': 'or drag it anywhere onto this page',
    'hero.f1': 'Permissions, parameters, TypeScript types and validation', 'hero.f2': 'Enums with their Arabic and English labels', 'hero.f3': 'Everything stays in your browser',
    'drop.over': 'Drop swagger.json to add a snapshot',
    'q.ph': 'Search path, summary, permission, tag', 'f.all': 'All', 'f.new': 'New', 'f.changed': 'Changed',
    'b.selVis': 'Select visible', 'b.selDiff': 'Select new + changed', 'b.clr': 'Clear',
    'sel.n': '{n} selected', 'size': '{kb} · {lines} lines', 'raw': 'Raw JSON',
    'raw.title': 'Append the untouched OpenAPI JSON of every endpoint and schema, so nothing can be missing',
    'copy': 'Copy MD', 'dl': 'Download .md', 'copied': 'Copied to clipboard', 'sel.first': 'Select endpoints first',
    'md.placeholder': '← Tick endpoints or whole tags on the left.\n\nThe Markdown for everything you select (URL, permissions, parameters, validation, TypeScript interfaces, enums with Arabic/English labels, notes) appears here.',
    'tree.none': 'No endpoints match.', 'st.new': 'new', 'st.changed': 'changed', 'st.types': 'types',
    'meta.ep': '{n} endpoints', 'meta.sc': '{n} schemas',
    'ch.empty': 'Choose a snapshot in “Compared with” (or upload a newer swagger.json) to see what changed.',
    'ch.new': 'new endpoints', 'ch.removed': 'removed endpoints', 'ch.changed': 'endpoints changed', 'ch.typed': 'affected by type changes', 'ch.schemas': 'schema changes', 'ch.meta': 'API metadata changes',
    'ch.selBtn': 'Select new + changed in Explorer', 'ch.repCopy': 'Copy change report', 'ch.repDl': 'Download report (.md)',
    'ch.s.meta': 'API metadata (info, servers, security, tags…)', 'ch.s.new': 'New endpoints', 'ch.s.removed': 'Removed endpoints', 'ch.s.changed': 'Changed endpoints',
    'ch.s.typed': 'Affected by schema changes', 'ch.s.newSch': 'New schemas', 'ch.s.remSch': 'Removed schemas', 'ch.s.chgSch': 'Changed schemas (incl. enum values & Arabic labels)',
    'ch.raw': 'Raw JSON differences', 'ch.types': '{n} type(s)', 'ch.sel': '{n} endpoints selected',
    'sn.delAll': 'Delete all', 'sn.hint': 'Rename a snapshot to tell versions apart, for example “Release 2.4”. New uploads ask for a name first.',
    'sn.name': 'Name', 'sn.up': 'Uploaded', 'sn.ver': 'Version', 'sn.ep': 'Endpoints', 'sn.sc': 'Schemas', 'sn.size': 'Size',
    'sn.view': 'View', 'sn.base': 'Baseline', 'sn.ren': 'Rename', 'sn.del': 'Delete', 'sn.nameAria': 'Snapshot name',
    'sn.renamed': 'Renamed', 'sn.deleted': 'Snapshot deleted', 'sn.allDeleted': 'All snapshots deleted',
    'sn.confirmAll': 'Delete all {n} saved snapshots? This cannot be undone.', 'sn.confirm': 'Delete snapshot “{name}”? This cannot be undone.',
    'cv.ep': 'endpoints', 'cv.par': 'parameters', 'cv.sch': 'schemas', 'cv.enf': 'enum fields', 'cv.env': 'enum values', 'cv.miss': 'enum values without Arabic label', 'cv.ex': 'examples',
    'cv.warn': '{n} keyword(s) in this file have no dedicated section in the Markdown. They are still included in the “Raw JSON” blocks — keep that option ticked.',
    'cv.ok': 'All {n} distinct keywords found in this file are rendered by the Markdown export.', 'cv.missList': 'Enum values with no Arabic label',
    'cv.level': 'Level', 'cv.key': 'Keyword', 'cv.occ': 'Occurrences', 'cv.export': 'Export', 'cv.rendered': 'Rendered', 'cv.rawOnly': 'Raw JSON only',
    'dlg.title': 'Name your snapshot', 'dlg.p': 'This name appears in the snapshot lists and in the export header. You can rename it later in the Snapshots tab.',
    'dlg.pat': 'Default name pattern', 'dlg.patSaved': 'saved for next uploads',
    'dlg.tok': 'Tokens: <code>{file}</code> file name, <code>{title}</code> API title, <code>{version}</code> API version, <code>{date}</code> today, <code>{time}</code> now.',
    'dlg.cancel': 'Cancel', 'dlg.save': 'Save snapshot', 'dlg.info': '{size} · {n} endpoints',
    'dup.title': 'Duplicate file — nothing changed', 'dup.p': 'These files are identical to snapshots you already saved, so there is nothing new in them.',
    'dup.same': 'Identical to “{name}” saved {date}', 'dup.batch': 'Identical to another file in this upload', 'dup.note': 'If you add them anyway, the date and time are added to the name so the copies stay distinguishable.',
    'dup.skip': 'Skip', 'dup.add': 'Add anyway',
    'err.json': '{file}: not valid JSON', 'err.paths': '{file}: no “paths” — not a swagger/OpenAPI file', 'err.store': 'Storage unavailable: {msg}',
    'foot.by': 'Created by',
  },
  ar: {
    'lang.other': 'English', 'lang.title': 'تغيير اللغة',
    'app.sub': 'لقطات Swagger ومقارنة الإصدارات وتصدير Markdown', 'app.title': 'SpecLedger — لقطات Swagger ومقارنة الإصدارات وتصدير Markdown',
    'theme.title': 'تبديل الوضع الفاتح / الداكن', 'upload': 'رفع ملف swagger.json',
    'tab.explorer': 'المستكشف', 'tab.changes': 'التغييرات', 'tab.snaps': 'اللقطات', 'tab.coverage': 'التغطية',
    'cmp.viewing': 'العرض الحالي', 'cmp.with': 'المقارنة مع', 'cmp.none': '— بدون —',
    'hero.h1': 'اعرف بدقة ما الذي تغيّر في واجهة API الخاصة بك.',
    'hero.p': 'أسقِط ملف swagger.json وسيحفظه SpecLedger كلقطة داخل متصفحك. ارفع الإصدار التالي ليعرض لك ما هو جديد أو محذوف أو متغيّر، ثم صدّر نقاط النهاية التي تختارها في ملف Markdown واحد.',
    'hero.choose': 'اختيار ملف', 'hero.hint': 'أو اسحبه وأفلته في أي مكان في الصفحة',
    'hero.f1': 'الصلاحيات والمعاملات وأنواع TypeScript وقواعد التحقق', 'hero.f2': 'القيم المعدّدة (Enums) بتسمياتها العربية والإنجليزية', 'hero.f3': 'كل شيء يبقى داخل متصفحك',
    'drop.over': 'أفلت ملف swagger.json لإضافة لقطة',
    'q.ph': 'ابحث في المسار أو الملخص أو الصلاحية أو الوسم', 'f.all': 'الكل', 'f.new': 'جديد', 'f.changed': 'متغيّر',
    'b.selVis': 'تحديد الظاهر', 'b.selDiff': 'تحديد الجديد والمتغيّر', 'b.clr': 'مسح',
    'sel.n': 'تم تحديد {n}', 'size': '{kb} · {lines} سطر', 'raw': 'JSON الخام',
    'raw.title': 'إلحاق JSON الأصلي لكل نقطة نهاية ومخطط حتى لا ينقص أي شيء',
    'copy': 'نسخ MD', 'dl': 'تنزيل .md', 'copied': 'تم النسخ إلى الحافظة', 'sel.first': 'حدّد نقاط النهاية أولاً',
    'md.placeholder': '← حدّد نقاط نهاية أو وسوماً كاملة من القائمة.\n\nسيظهر هنا ملف Markdown لكل ما تحدده (الرابط، الصلاحيات، المعاملات، التحقق، واجهات TypeScript، القيم المعدّدة بالتسميات العربية والإنجليزية، الملاحظات).',
    'tree.none': 'لا توجد نقاط نهاية مطابقة.', 'st.new': 'جديد', 'st.changed': 'متغيّر', 'st.types': 'أنواع',
    'meta.ep': '{n} نقطة نهاية', 'meta.sc': '{n} مخطط',
    'ch.empty': 'اختر لقطة في «المقارنة مع» (أو ارفع ملف swagger.json أحدث) لترى ما الذي تغيّر.',
    'ch.new': 'نقاط نهاية جديدة', 'ch.removed': 'نقاط نهاية محذوفة', 'ch.changed': 'نقاط نهاية متغيّرة', 'ch.typed': 'متأثرة بتغيّر الأنواع', 'ch.schemas': 'تغييرات المخططات', 'ch.meta': 'تغييرات بيانات API',
    'ch.selBtn': 'حدّد الجديد والمتغيّر في المستكشف', 'ch.repCopy': 'نسخ تقرير التغييرات', 'ch.repDl': 'تنزيل التقرير (.md)',
    'ch.s.meta': 'بيانات API (المعلومات، الخوادم، الأمان، الوسوم…)', 'ch.s.new': 'نقاط النهاية الجديدة', 'ch.s.removed': 'نقاط النهاية المحذوفة', 'ch.s.changed': 'نقاط النهاية المتغيّرة',
    'ch.s.typed': 'متأثرة بتغيّر المخططات', 'ch.s.newSch': 'مخططات جديدة', 'ch.s.remSch': 'مخططات محذوفة', 'ch.s.chgSch': 'مخططات متغيّرة (بما فيها قيم Enum والتسميات العربية)',
    'ch.raw': 'فروقات JSON الخام', 'ch.types': '{n} نوع', 'ch.sel': 'تم تحديد {n} نقطة نهاية',
    'sn.delAll': 'حذف الكل', 'sn.hint': 'غيّر اسم اللقطة لتمييز الإصدارات، مثل «الإصدار 2.4». كل رفع جديد يطلب منك الاسم أولاً.',
    'sn.name': 'الاسم', 'sn.up': 'تاريخ الرفع', 'sn.ver': 'الإصدار', 'sn.ep': 'نقاط النهاية', 'sn.sc': 'المخططات', 'sn.size': 'الحجم',
    'sn.view': 'عرض', 'sn.base': 'مرجع المقارنة', 'sn.ren': 'إعادة تسمية', 'sn.del': 'حذف', 'sn.nameAria': 'اسم اللقطة',
    'sn.renamed': 'تمت إعادة التسمية', 'sn.deleted': 'تم حذف اللقطة', 'sn.allDeleted': 'تم حذف كل اللقطات',
    'sn.confirmAll': 'هل تريد حذف كل اللقطات المحفوظة ({n})؟ لا يمكن التراجع عن ذلك.', 'sn.confirm': 'هل تريد حذف اللقطة «{name}»؟ لا يمكن التراجع عن ذلك.',
    'cv.ep': 'نقاط نهاية', 'cv.par': 'معاملات', 'cv.sch': 'مخططات', 'cv.enf': 'حقول Enum', 'cv.env': 'قيم Enum', 'cv.miss': 'قيم Enum بلا تسمية عربية', 'cv.ex': 'أمثلة',
    'cv.warn': '{n} كلمة مفتاحية في هذا الملف ليس لها قسم مخصص في Markdown، لكنها مضمّنة في كتل «JSON الخام» — أبقِ هذا الخيار مفعّلاً.',
    'cv.ok': 'كل الكلمات المفتاحية المختلفة في هذا الملف ({n}) معروضة في تصدير Markdown.', 'cv.missList': 'قيم Enum بلا تسمية عربية',
    'cv.level': 'المستوى', 'cv.key': 'الكلمة المفتاحية', 'cv.occ': 'عدد المرات', 'cv.export': 'التصدير', 'cv.rendered': 'معروض', 'cv.rawOnly': 'JSON الخام فقط',
    'dlg.title': 'سمِّ اللقطة', 'dlg.p': 'يظهر هذا الاسم في قوائم اللقطات وفي ترويسة التصدير. يمكنك تغييره لاحقاً من تبويب اللقطات.',
    'dlg.pat': 'نمط الاسم الافتراضي', 'dlg.patSaved': 'يُحفظ للرفع القادم',
    'dlg.tok': 'المتغيرات: <code>{file}</code> اسم الملف، <code>{title}</code> عنوان API، <code>{version}</code> إصدار API، <code>{date}</code> تاريخ اليوم، <code>{time}</code> الوقت الآن.',
    'dlg.cancel': 'إلغاء', 'dlg.save': 'حفظ اللقطة', 'dlg.info': '{size} · {n} نقطة نهاية',
    'dup.title': 'ملف مكرر — لا توجد تغييرات', 'dup.p': 'هذه الملفات مطابقة للقطات محفوظة مسبقاً، لذلك لا يوجد فيها أي جديد.',
    'dup.same': 'مطابق لـ «{name}» المحفوظ في {date}', 'dup.batch': 'مطابق لملف آخر في هذا الرفع', 'dup.note': 'إذا أضفتها رغم ذلك فسيُضاف التاريخ والوقت إلى الاسم ليسهل التمييز بين النسخ.',
    'dup.skip': 'تخطّي', 'dup.add': 'إضافة على أي حال',
    'err.json': '{file}: ملف JSON غير صالح', 'err.paths': '{file}: لا يحتوي على «paths» — ليس ملف swagger/OpenAPI', 'err.store': 'التخزين غير متاح: {msg}',
    'foot.by': 'تم الإنشاء بواسطة',
  },
};
let LANG = 'en';
const t = (k, v) => { const s = I18N[LANG][k] ?? I18N.en[k] ?? k; return v ? s.replace(/\{(\w+)\}/g, (_, x) => v[x] ?? '') : s };
function applyI18n() {
  const root = document.documentElement; root.lang = LANG; root.dir = LANG === 'ar' ? 'rtl' : 'ltr';
  document.title = t('app.title');
  document.querySelectorAll('[data-i18n]').forEach(e => e.textContent = t(e.dataset.i18n));
  document.querySelectorAll('[data-i18n-html]').forEach(e => e.innerHTML = t(e.dataset.i18nHtml));
  for (const [a, k] of [['title', 'i18nTitle'], ['placeholder', 'i18nPh'], ['aria-label', 'i18nAria']]) document.querySelectorAll(`[data-${k.replace(/[A-Z]/g, c => '-' + c.toLowerCase())}]`).forEach(e => e.setAttribute(a, t(e.dataset[k])));
  const m = document.querySelector('main'); if (m) m.dataset.drop = t('drop.over');
}
function setLang(l) {
  LANG = l === 'ar' ? 'ar' : 'en'; try { localStorage.setItem('sl-lang', LANG) } catch { }
  applyI18n(); if (typeof window.onLang === 'function') window.onLang();
}
(function () {
  let l; try { l = localStorage.getItem('sl-lang') } catch { }
  LANG = l || ((navigator.language || '').toLowerCase().startsWith('ar') ? 'ar' : 'en');
  document.getElementById('lang').onclick = () => setLang(LANG === 'ar' ? 'en' : 'ar');
  applyI18n();
})();
