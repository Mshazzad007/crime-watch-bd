const steps = [
  ['তথ্য জমা', 'ঘটনার বিবরণ ও প্রাসঙ্গিক নথি জমার ব্যবস্থা থাকবে।'],
  ['পর্যালোচনা', 'তথ্যের উৎস, প্রেক্ষাপট, গোপনীয়তা এবং সম্ভাব্য ঝুঁকি দেখা হবে।'],
  ['প্রয়োজনে কর্তৃপক্ষকে জানানো', 'উপযুক্ত হলে সংশ্লিষ্ট কর্তৃপক্ষের কাছে তথ্য পাঠানোর ব্যবস্থা থাকবে।'],
  ['দায়িত্বশীল প্রকাশ', 'আইনগত ও সম্পাদকীয় পর্যালোচনার পরে প্রকাশযোগ্য তথ্য সূত্রসহ দেখানো হবে।'],
]

export default function HowItWorksPage() {
  return (
    <section className="page-card">
      <p className="eyebrow">আমাদের কার্যপ্রণালি</p>
      <h1>তথ্য কীভাবে পর্যালোচনা করা হবে</h1>
      <p className="page-lead">
        অভিযোগ, পর্যালোচনা এবং কোনো আদালত বা সরকারি সিদ্ধান্ত—এগুলো আলাদা
        অবস্থা। কোনো সফটওয়্যার বা ওয়েবসাইট নিজে কাউকে অপরাধী ঘোষণা করে না।
      </p>

      <div className="detail-step-list">
        {steps.map(([title, text], index) => (
          <article className="detail-step" key={title}>
            <span>{String(index + 1).padStart(2, '0')}</span>
            <div><h2>{title}</h2><p>{text}</p></div>
          </article>
        ))}
      </div>
    </section>
  )
}