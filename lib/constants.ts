export const SITE = {
  name: 'ميزان للمحاماة والاستشارات القانونية',
  shortName: 'ميزان',
  nameEn: 'Mizan Law Firm',
  lawyerName: 'الأستاذ/ عادل فتح الله سليم',
  lawyerTitle: 'محامي حر لأعمال المحاماة والاستشارات القانونية',
  tagline: 'حماية الحقوق مسؤوليتنا',
  experience: 'أكثر من 25 عامًا في مجال المحاماة والاستشارات القانونية',
url: process.env.NEXT_PUBLIC_SITE_URL || 'https://mizan-law-firm-production.up.railway.app',
  phone: process.env.CONTACT_PHONE || '01002067205',
  // wa.me requires the international format (country code, no leading 0).
  // The office's WhatsApp number as given is 01099183335 -> 201099183335.
  whatsapp: process.env.NEXT_PUBLIC_WHATSAPP_NUMBER || '201099183335',
  whatsappDisplay: '01099183335',
  email: process.env.CONTACT_EMAIL || 'moha7adly@gmail.com',
  address: process.env.OFFICE_ADDRESS || 'دمياط - مركز تفتيش كفر سعد',
  locality: 'دمياط، بندر كفر سعد',
  workingDays: 'كل أيام الأسبوع ما عدا الخميس',
  workingHours: 'من 10 صباحًا إلى 12 مساءً',
  facebook: 'https://www.facebook.com/share/1G9ZZ4oLdb/',
}

// The only team member shown on /team (approved information only).
export const TEAM_MEMBER = {
  slug: 'adel-fathallah-salim',
  name: 'عادل فتح الله سليم',
  position: SITE.lawyerTitle,
  bio: `${SITE.experience}، مع التزام بتقديم خدمات قانونية مهنية وموثوقة للأفراد والشركات وفقًا للقانون المصري.`,
}

export const NAV_LINKS = [
  { href: '/', label: 'الرئيسية' },
  { href: '/about', label: 'من نحن' },
  { href: '/services', label: 'خدماتنا' },
  { href: '/team', label: 'فريق العمل' },
  { href: '/faq', label: 'الأسئلة الشائعة' },
  { href: '/contact', label: 'تواصل معنا' },
]

// The blog is not active yet (no real articles). Its routes, API, and admin
// CMS stay fully intact so it can be switched back into NAV_LINKS the moment
// there is real content — nothing below should be read as "blog removed".
export const BLOG_ACTIVE = false

export function whatsappLink(message?: string) {
  const base = `https://wa.me/${SITE.whatsapp}`
  return message ? `${base}?text=${encodeURIComponent(message)}` : base
}

export const TRUST_INDICATORS = [
  { title: 'استشارات قانونية متخصصة', desc: 'تحليل دقيق لكل حالة على حدة' },
  { title: 'سرية تامة', desc: 'خصوصية كاملة لبيانات وملفات العميل' },
  { title: 'متابعة شخصية', desc: 'تواصل مباشر طوال مراحل القضية' },
  { title: 'حلول قانونية عملية', desc: 'توصيات واضحة قابلة للتنفيذ' },
]

export const WHY_CHOOSE_US = [
  { title: 'وضوح قانوني', desc: 'شرح مبسط لموقفك القانوني بلا تعقيد.' },
  { title: 'سرية وخصوصية', desc: 'حماية كاملة لمعلوماتك في جميع المراحل.' },
  { title: 'متابعة مستمرة', desc: 'تحديث دوري لحالة قضيتك أو استشارتك.' },
  { title: 'حلول عملية', desc: 'توصيات واقعية قابلة للتطبيق الفوري.' },
  { title: 'اهتمام بالتفاصيل', desc: 'مراجعة دقيقة لكل مستند وبند تعاقدي.' },
  { title: 'تواصل مباشر', desc: 'قناة تواصل واضحة عبر الهاتف والواتساب.' },
]

export const HOW_IT_WORKS = [
  { step: 1, title: 'أرسل استفسارك', desc: 'عبر النموذج أو واتساب أو الهاتف.' },
  { step: 2, title: 'مراجعة أولية', desc: 'دراسة تفاصيل حالتك من فريقنا.' },
  { step: 3, title: 'تحديد الاستشارة المناسبة', desc: 'اقتراح الخدمة والموعد الأنسب.' },
  { step: 4, title: 'بدء العمل القانوني', desc: 'متابعة الإجراءات خطوة بخطوة.' },
]
