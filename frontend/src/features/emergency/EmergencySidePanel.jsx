import { ArrowUpRight, Droplets, ExternalLink, LockKeyhole, Phone } from 'lucide-react'
import { Link } from 'react-router-dom'
import { emergencyServices } from '../../data/emergencyServices.js'
import { BLOOD_FINDER_SERVICE } from '../../data/bloodFinder.js'

export default function EmergencySidePanel() {
  const mainService = emergencyServices[0]
  const otherServices = emergencyServices.slice(1, 4)

  return (
    <aside className="site-sidebar" aria-label="জরুরি তথ্য">
      <section className="sidebar-card emergency-sidebar-card">
        <p className="sidebar-eyebrow">দ্রুত সহায়তা</p>
        <h2>জরুরি সেবা</h2>
        <p className="sidebar-description">
          তাৎক্ষণিক বিপদে জাতীয় জরুরি সেবায় যোগাযোগ করুন।
        </p>

        <a className="primary-hotline" href={`tel:${mainService.number}`}>
          <span className="phone-icon"><Phone size={18} /></span>
          <span>
            <small>{mainService.title}</small>
            <strong>{mainService.number}</strong>
          </span>
          <ArrowUpRight size={18} />
        </a>

        <div className="mini-hotline-list">
          {otherServices.map((service) => (
            <a
              className="mini-hotline"
              href={`tel:${service.number}`}
              key={service.number}
            >
              <span>{service.title}</span>
              <strong>{service.number}</strong>
            </a>
          ))}
        </div>

        <p className="verification-note">
          জরুরি প্রয়োজনে সংশ্লিষ্ট সরকারি হটলাইনে সরাসরি যোগাযোগ করুন।
        </p>

        <Link className="text-link" to="/emergency">
          সব জরুরি সেবা দেখুন <ArrowUpRight size={15} />
        </Link>

        <div className="sidebar-blood-card">
          <div className="sidebar-blood-top">
            <span className="blood-icon"><Droplets size={17} /></span>
            <div>
              <small>{BLOOD_FINDER_SERVICE.badge}</small>
              <strong>{BLOOD_FINDER_SERVICE.title}</strong>
            </div>
          </div>
          <p>{BLOOD_FINDER_SERVICE.subtitle} — নতুন ট্যাবে প্রি-বিল্ট ব্লাড ফাইন্ডার খুলুন।</p>
          <div className="sidebar-blood-actions">
            <a
              className="button button-blood-sm"
              href={BLOOD_FINDER_SERVICE.url}
              target="_blank"
              rel="noopener noreferrer"
            >
              ব্লাড ফাইন্ডার খুলুন <ExternalLink size={13} />
            </a>
          </div>
        </div>
      </section>

      <section className="sidebar-card privacy-card">
        <span className="privacy-icon"><LockKeyhole size={18} /></span>
        <h2>আপনার নিরাপত্তা গুরুত্বপূর্ণ</h2>
        <p>
          অ্যাকাউন্ট ছাড়া তথ্য দেওয়া গেলেও server log বা ফাইলের metadata-তে
          পরিচয়ের সূত্র থাকতে পারে।
        </p>
        <Link className="text-link" to="/privacy">
          গোপনীয়তা সম্পর্কে জানুন <ArrowUpRight size={15} />
        </Link>
      </section>
    </aside>
  )
}
