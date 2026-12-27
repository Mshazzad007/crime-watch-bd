import { Link } from 'react-router-dom'

export default function SiteFooter() {
  return (
    <footer className="site-footer">
      <div className="shell-container footer-inner">
        <div className="footer-brand-row">
          <img
            src="/logo-icon.png?v=2"
            alt="Crime Watch BD লোগো"
            width={34}
            height={34}
            className="footer-logo-img"
          />
          <div>
            <strong>Crime Watch BD</strong>
            <p>জনস্বার্থে তথ্য, দায়িত্বশীল পর্যালোচনা ও জবাবদিহি।</p>
          </div>
        </div>

        <div className="footer-links">
          <Link to="/how-it-works">কার্যপ্রণালি</Link>
          <Link to="/privacy">গোপনীয়তা</Link>
          <Link to="/emergency">জরুরি সেবা</Link>
        </div>

        <p className="footer-disclaimer">
          অভিযোগ মানেই অপরাধ প্রমাণিত হওয়া নয়। এই উদ্যোগ কোনো সরকারি সংস্থা নয়।
        </p>
      </div>
    </footer>
  )
}