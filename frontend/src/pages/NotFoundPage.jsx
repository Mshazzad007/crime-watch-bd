import { Link } from 'react-router-dom'

export default function NotFoundPage() {
  return (
    <section className="page-card">
      <p className="eyebrow">404</p>
      <h1>এই পৃষ্ঠাটি পাওয়া যায়নি</h1>
      <p className="page-lead">লিংকটি ভুল হতে পারে, অথবা পৃষ্ঠাটি সরানো হয়েছে।</p>
      <Link className="button button-primary" to="/">হোমে ফিরে যান</Link>
    </section>
  )
}
