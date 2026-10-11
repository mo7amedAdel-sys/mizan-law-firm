/**
 * Seed script — Mizan Law Firm approved reference content.
 *
 * Services, FAQ, and team content below reflect the approved Master
 * Information Sheet only. Nothing here is invented: no fees, guarantees,
 * case results, awards, or unconfirmed specialties. Testimonials are left
 * empty until real, client-approved testimonials are provided — the
 * homepage section hides itself automatically when there are none.
 *
 * Re-running `npm run db:seed` is safe and idempotent: services/FAQ/
 * testimonials/the lawyer record are fully reconciled to the lists below
 * (stale demo rows from earlier seed versions are removed), while
 * ContactMessage, Consultation, and chat history are never touched.
 */
import { PrismaClient } from '@prisma/client'
import bcrypt from 'bcryptjs'

const prisma = new PrismaClient()

async function main() {
  // --- Admin user (single admin, per approved info) ---
  // Seed the demo administrator only outside production. Create a production
  // administrator through an explicit, reviewed provisioning process.
  if (process.env.NODE_ENV === 'development' || process.env.NODE_ENV === 'test') {
    const passwordHash = await bcrypt.hash('ChangeThisPassword123!', 12)
    await prisma.admin.upsert({
      where: { email: 'admin@example.com' },
      update: { name: 'عادل فتح الله سليم' },
      create: {
        name: 'عادل فتح الله سليم',
        email: 'admin@example.com',
        passwordHash,
        role: 'OWNER',
      },
    })
  }

  // --- Services (the 7 confirmed services only) ---
  const services = [
    {
      slug: 'legal-consultation',
      title: 'الاستشارات القانونية',
      shortDesc: 'استشارات قانونية دقيقة تساعدك على فهم موقفك القانوني واتخاذ القرار المناسب.',
      fullDesc:
        'نقدّم استشارات قانونية مبنية على دراسة دقيقة لتفاصيل حالتك، مع شرح واضح للخيارات المتاحة والمخاطر المحتملة، بما يساعدك على اتخاذ قرار مستنير.',
      includes: ['مراجعة تفاصيل الحالة', 'شرح الموقف القانوني', 'توضيح الخيارات المتاحة', 'توصيات عملية للخطوات التالية'],
      clientNeeds: ['فهم حقوقك والتزاماتك', 'تقييم موقف قانوني قبل اتخاذ قرار', 'الاستعداد لإجراء قانوني'],
      icon: 'scale',
      order: 1,
    },
    {
      slug: 'family',
      title: 'قضايا الأسرة',
      shortDesc: 'متابعة قانونية لقضايا الأسرة بخصوصية واحترافية تامة.',
      fullDesc:
        'نتعامل مع قضايا الأسرة بحساسية وسرية تامة، مع تقديم المشورة القانونية اللازمة لحماية حقوقك وحقوق أسرتك وفقًا للقانون المصري.',
      includes: ['استشارة أولية سرية', 'متابعة الإجراءات القانونية', 'تمثيل قانوني عند الحاجة'],
      clientNeeds: ['استشارة في قضية أسرية', 'متابعة إجراء قانوني قائم'],
      icon: 'users',
      order: 2,
    },
    {
      slug: 'contracts',
      title: 'صياغة ومراجعة العقود',
      shortDesc: 'صياغة عقود واضحة ومراجعة دقيقة قبل التوقيع لحماية حقوقك.',
      fullDesc:
        'نصوغ العقود بلغة قانونية واضحة تحمي مصالحك، ونراجع أي عقد معروض عليك قبل التوقيع لتحديد البنود التي قد تحتاج تعديلاً.',
      includes: ['صياغة عقود مخصصة', 'مراجعة عقود قبل التوقيع', 'توضيح البنود الغامضة أو الخطرة'],
      clientNeeds: ['عقد جديد يحتاج صياغة', 'عقد معروض عليك للتوقيع', 'نزاع حول بنود عقد قائم'],
      icon: 'file-text',
      order: 3,
    },
    {
      slug: 'business',
      title: 'خدمات الشركات والأعمال',
      shortDesc: 'دعم قانوني للشركات والأعمال في التأسيس والمتابعة القانونية المستمرة.',
      fullDesc:
        'نقدم الدعم القانوني للشركات والأعمال، من خلال المتابعة القانونية المستمرة وصياغة الاتفاقيات والمستندات اللازمة لنشاطك التجاري.',
      includes: ['متابعة قانونية للأعمال', 'صياغة ومراجعة المستندات التجارية', 'استشارات قانونية للشركات'],
      clientNeeds: ['تأسيس نشاط تجاري', 'متابعة قانونية مستمرة للشركة', 'استشارة قبل إجراء تجاري'],
      icon: 'briefcase',
      order: 4,
    },
    {
      slug: 'civil-commercial',
      title: 'القضايا المدنية والتجارية',
      shortDesc: 'متابعة قانونية للقضايا المدنية والتجارية بخبرة ودقة.',
      fullDesc:
        'نتابع القضايا المدنية والتجارية بدراسة دقيقة للموقف القانوني، وشرح واضح للإجراءات والخيارات المتاحة في كل مرحلة.',
      includes: ['دراسة تفاصيل القضية', 'شرح الإجراءات القانونية', 'المتابعة والتمثيل القانوني'],
      clientNeeds: ['نزاع مدني أو تجاري قائم', 'استشارة قبل اتخاذ إجراء قانوني'],
      icon: 'landmark',
      order: 5,
    },
    {
      slug: 'criminal',
      title: 'القضايا الجنائية',
      shortDesc: 'متابعة قانونية في القضايا الجنائية.',
      fullDesc:
        'نقدم المتابعة القانونية في القضايا الجنائية، مع شرح واضح للإجراءات والحقوق في كل مرحلة.',
      includes: ['دراسة تفاصيل القضية', 'شرح الإجراءات الجنائية', 'المتابعة والتمثيل القانوني'],
      clientNeeds: ['استشارة عاجلة في قضية جنائية', 'متابعة قضية قائمة'],
      icon: 'gavel',
      order: 6,
    },
    {
      slug: 'individuals-companies',
      title: 'الخدمات القانونية للأفراد والشركات',
      shortDesc: 'خدمات قانونية عامة مصممة لتناسب احتياجات الأفراد والشركات.',
      fullDesc:
        'إلى جانب التخصصات المحددة، نقدّم خدمات قانونية عامة للأفراد والشركات، بما يضمن وجود مرجعية قانونية موثوقة لمختلف الاحتياجات.',
      includes: ['استشارات قانونية عامة', 'متابعة قانونية للأفراد والشركات'],
      clientNeeds: ['احتياج قانوني لا يندرج تحت تخصص محدد', 'الرغبة في مرجعية قانونية مستمرة'],
      icon: 'handshake',
      order: 7,
    },
  ]

  const approvedSlugs = services.map((s) => s.slug)
  await prisma.service.deleteMany({ where: { slug: { notIn: approvedSlugs } } })
  for (const s of services) {
    await prisma.service.upsert({ where: { slug: s.slug }, update: s, create: s })
  }

  // --- FAQ (the 10 approved questions only; answers use only confirmed
  // business information — no invented fees, guarantees, or response times) ---
  const faqs = [
    {
      question: 'كيف يمكنني حجز استشارة قانونية؟',
      answer: 'يمكنك حجز استشارة من خلال نموذج حجز الاستشارة على الموقع، أو عبر التواصل هاتفيًا أو عبر واتساب.',
      order: 1,
    },
    {
      question: 'هل يجب الحجز مسبقًا قبل الاستشارة؟',
      answer: 'نعم، الاستشارات تتم بحجز مسبق لضمان تخصيص الوقت الكافي لحالتك.',
      order: 2,
    },
    {
      question: 'هل يمكن التواصل عبر WhatsApp؟',
      answer: 'نعم، يمكنك التواصل عبر واتساب خلال أوقات العمل.',
      order: 3,
    },
    {
      question: 'هل يمكن الحصول على استشارة عبر الهاتف؟',
      answer: 'نعم، الاستشارة الهاتفية من القنوات المتاحة حاليًا للتواصل مع المكتب.',
      order: 4,
    },
    {
      question: 'هل يمكن تحديد موعد لاستشارة حضورية؟',
      answer: 'الاستشارة الحضورية قد تُرتَّب حسب الظروف ولا تُعد خيارًا ثابتًا متاحًا دائمًا؛ يمكن مناقشة ذلك عند التواصل.',
      order: 5,
    },
    {
      question: 'ما المعلومات التي أحتاج إلى تقديمها عند حجز الاستشارة؟',
      answer: 'يُفضَّل تقديم وصف مختصر وواضح لموضوع الاستشارة، وأي مستندات متعلقة بها إن وُجدت.',
      order: 6,
    },
    {
      question: 'هل يقدم المكتب خدمات قانونية للأفراد والشركات؟',
      answer: 'نعم، يقدّم المكتب خدمات قانونية تغطي احتياجات الأفراد والشركات على حد سواء.',
      order: 7,
    },
    {
      question: 'هل يمكن طلب مراجعة أو صياغة عقد؟',
      answer: 'نعم، مراجعة وصياغة العقود من الخدمات الأساسية التي يقدمها المكتب.',
      order: 8,
    },
    {
      question: 'هل يقدم المكتب خدمات في قضايا الأسرة؟',
      answer: 'نعم، يتابع المكتب قضايا الأسرة بخصوصية واحترافية تامة.',
      order: 9,
    },
    {
      question: 'كيف يمكنني التواصل مع المكتب؟',
      answer: 'يمكنك التواصل عبر الهاتف أو واتساب أو نموذج التواصل على الموقع، خلال أيام وساعات العمل المعلنة.',
      order: 10,
    },
  ]
  await prisma.faq.deleteMany({})
  for (const f of faqs) {
    await prisma.faq.create({ data: f })
  }

  // --- Testimonials: none approved yet. Intentionally left empty — the
  // homepage section hides itself automatically when there are none. ---
  await prisma.testimonial.deleteMany({})

  // --- Team: single confirmed lawyer, no photo ---
  const lawyerSlug = 'adel-fathallah-salim'
  await prisma.lawyer.deleteMany({ where: { slug: { not: lawyerSlug } } })
  await prisma.lawyer.upsert({
    where: { slug: lawyerSlug },
    update: {},
    create: {
      slug: lawyerSlug,
      name: 'الأستاذ/ عادل فتح الله سليم',
      position: 'محامي حر لأعمال المحاماة والاستشارات القانونية',
      bio: 'أكثر من 25 عامًا في مجال المحاماة والاستشارات القانونية، مع التزام بتقديم خدمات قانونية مهنية وموثوقة للأفراد والشركات وفقًا للقانون المصري.',
      practiceAreas: [
        'الاستشارات القانونية',
        'قضايا الأسرة',
        'صياغة ومراجعة العقود',
        'خدمات الشركات والأعمال',
        'القضايا المدنية والتجارية',
        'القضايا الجنائية',
      ],
      photoUrl: null,
      order: 1,
    },
  })

  console.log('✅ Seed complete — Mizan Law Firm approved content.')
}

main()
  .catch((e) => {
    console.error(e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })
