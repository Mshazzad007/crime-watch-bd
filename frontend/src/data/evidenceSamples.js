const makeSvgImage = (title, subtitle, accent = '#13835f', lines = []) => {
  const svg = `
    <svg xmlns="http://www.w3.org/2000/svg" width="800" height="480" viewBox="0 0 800 480">
      <defs>
        <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="#f8fafc"/>
          <stop offset="100%" stop-color="#e2ece9"/>
        </linearGradient>
      </defs>
      <rect width="800" height="480" fill="url(#bg)"/>
      <rect x="36" y="36" width="728" height="408" rx="16" fill="#ffffff" stroke="#cbd5e1" stroke-width="2"/>
      <rect x="36" y="36" width="728" height="64" rx="16" fill="${accent}"/>
      <text x="64" y="75" font-family="Segoe UI, sans-serif" font-size="22" font-weight="700" fill="#ffffff">${title}</text>
      <text x="64" y="132" font-family="Segoe UI, sans-serif" font-size="16" font-weight="600" fill="#334155">${subtitle}</text>
      <line x1="64" y1="152" x2="736" y2="152" stroke="#e2e8f0" stroke-width="2"/>
      ${lines
        .map(
          (line, i) =>
            `<text x="64" y="${190 + i * 34}" font-family="Segoe UI, sans-serif" font-size="15" fill="#475569">${line}</text>`,
        )
        .join('')}
      <rect x="64" y="365" width="210" height="42" rx="8" fill="#f1f5f9" stroke="#cbd5e1"/>
      <text x="82" y="391" font-family="Consolas, monospace" font-size="13" fill="#64748b">SAMPLE EVIDENCE PREVIEW</text>
    </svg>
  `.trim()
  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`
}

export const REPORT_ATTACHMENTS = {
  'RPT-2026-001': [
    {
      id: 'ATT-101',
      type: 'image',
      fileName: 'land_office_fee_receipt.png',
      fileSize: '420 KB',
      format: 'PNG Image',
      publishSafe: false,
      caption: 'অতিরিক্ত ফি আদায়ের নমুনা রশিদের ছবি',
      src: makeSvgImage(
        'অভিযোগ প্রমাণ: রশিদের নমুনা ছবি',
        'উপজেলা ভূমি অফিস · নামজারি ফি সংক্রান্ত রশিদ (নমুনা)',
        '#13835f',
        [
          '• সরকারি নির্ধারিত ফি: ১,১৫০ টাকা',
          '• দাবি করা অতিরিক্ত অর্থ: ৫,০০০ টাকা (হাতে লেখা নোট)',
          '• তারিখ: ২৮ নভেম্বর ২০২৬ · সকাল ১১:৩০',
        ],
      ),
    },
    {
      id: 'ATT-102',
      type: 'document',
      fileName: 'witness_statement_001.pdf',
      fileSize: '185 KB',
      format: 'PDF Document',
      documentTitle: 'প্রত্যক্ষদর্শী ও ভুক্তভোগীর লিখিত বিবরণী (নমুনা)',
      documentLines: [
        'ঘটনার স্থান: ধামরাই উপজেলা ভূমি অফিস সংলগ্ন এলাকা, ঢাকা।',
        'বিবরণ: আবেদনকারী নির্ধারিত সরকারি চালান জমা দিতে চাইলে দাপ্তরিক রশিদ ছাড়া অতিরিক্ত অর্থ দাবি করা হয় বলে উল্লেখ রয়েছে।',
        'যাচাইয়ের নোট: মূল রশিদের ক্রমিক নম্বর ও অফিসিয়াল ফি চার্টের সাথে মিলিয়ে দেখা প্রয়োজন।',
      ],
    },
    {
      id: 'ATT-103',
      type: 'video',
      fileName: 'counter_interaction_clip.mp4',
      fileSize: '1.8 MB',
      format: 'MP4 Video',
      caption: 'ঘটনাস্থলের সংক্ষিপ্ত নমুনা ভিডিও ক্লিপ',
      src: '/evidence-sample.mp4',
    },
  ],
  'RPT-2026-002': [
    {
      id: 'ATT-201',
      type: 'image',
      fileName: 'canal_encroachment_site.jpg',
      fileSize: '610 KB',
      format: 'JPEG Image',
      caption: 'খালপাড় দখলের ঘটনাস্থলের নমুনা ছবি',
      src: makeSvgImage(
        'ঘটনাস্থল: খালপাড় দখল (নমুনা ছবি)',
        'আলীকদম বাজার সংলগ্ন খালপাড় সড়ক, বান্দরবান',
        '#0f4c81',
        [
          '• পর্যবেক্ষণ: পানি নিষ্কাশন খালের প্রস্থ সংকুচিত করে সীমানা প্রাচীর নির্মাণ',
          '• সম্ভাব্য প্রভাব: বর্ষা মৌসুমে বাজার এলাকায় জলাবদ্ধতা',
          '• সূত্র: স্থানীয় নাগরিক জরিপ স্কেচ (নমুনা)',
        ],
      ),
    },
    {
      id: 'ATT-202',
      type: 'document',
      fileName: 'mouza_sketch_reference.pdf',
      fileSize: '310 KB',
      format: 'PDF Document',
      documentTitle: 'মৌজা ম্যাপ ও খাল সীমানা রেফারেন্স নথি',
      documentLines: [
        'দখলকৃত অংশের আনুমানিক দৈর্ঘ্য: ১২০ ফুট।',
        'সংশ্লিষ্ট কর্তৃপক্ষ: উপজেলা প্রশাসন ও পানি উন্নয়ন বোর্ড।',
        'নোট: সরকারি সার্ভেয়ারের মাধ্যমে সীমানা চিহ্নিতকরণ আবশ্যক।',
      ],
    },
  ],
  'RPT-2026-003': [
    {
      id: 'ATT-301',
      type: 'image',
      fileName: 'fake_job_leaflet_scan.png',
      fileSize: '340 KB',
      format: 'PNG Image',
      caption: 'ভুয়া নিয়োগ লিফলেটের স্ক্রিনশট',
      src: makeSvgImage(
        'স্ক্রিনশট: ভুয়া নিয়োগ বিজ্ঞপ্তি',
        'বাগেরহাট সদর · কেন্দ্রীয় বাসস্ট্যান্ড সংলগ্ন বাণিজ্যিক ভবন',
        '#b45309',
        [
          '• বিজ্ঞাপনের ধরন: সরকারি প্রকল্পের ভুয়া লোগো ব্যবহার',
          '• জামানত দাবি: প্রতি প্রার্থীর কাছ থেকে ৩,৫০০ টাকা',
          '• যাচাই অবস্থা: সংশ্লিষ্ট দপ্তর থেকে কোনো বিজ্ঞপ্তি প্রকাশিত হয়নি',
        ],
      ),
    },
    {
      id: 'ATT-302',
      type: 'video',
      fileName: 'office_front_recording.mp4',
      fileSize: '1.4 MB',
      format: 'MP4 Video',
      caption: 'অফিস প্রাঙ্গণের নমুনা ভিডিও রেকর্ড',
      src: '/evidence-sample.mp4',
    },
  ],
  'RPT-2026-004': [
    {
      id: 'ATT-401',
      type: 'document',
      fileName: 'doe_public_advisory_notice.pdf',
      fileSize: '245 KB',
      format: 'PDF Document',
      publishSafe: true,
      documentTitle: 'পরিবেশ অধিদপ্তরের সরকারি সতর্কীকরণ বিজ্ঞপ্তি (নমুনা)',
      documentLines: [
        'বিষয়: নদীতীরবর্তী এলাকায় অপরিশোধিত রাসায়নিক বর্জ্য নিষ্কাশন প্রতিরোধ।',
        'সূত্র: জেলা পরিবেশ কার্যালয়, বরগুনা (প্রকাশিত বিজ্ঞপ্তি)।',
        'জনস্বার্থ সিদ্ধান্ত: জনসাধারণকে সতর্ক থাকার ও তাৎক্ষণিক ৯৯৯/৩৩৩-এ জানানোর অনুরোধ।',
      ],
    },
  ],
  'RPT-2026-005': [
    {
      id: 'ATT-501',
      type: 'document',
      fileName: 'unverified_claim_note.txt',
      fileSize: '18 KB',
      format: 'Text Note',
      documentTitle: 'জমা হওয়া অপ্রমাণিত বক্তব্যের সারসংক্ষেপ',
      documentLines: [
        'পর্যালোচনা ফলাফল: কোনো দালিলিক প্রমাণ, রশিদ, ছবি বা সরকারি সূত্র সংযুক্ত নেই।',
        'নৈতিক নীতিমালা: ব্যক্তিগত বিরোধ বা অপ্রমাণিত অভিযোগ প্রকাশযোগ্য নয়।',
      ],
    },
  ],
}
