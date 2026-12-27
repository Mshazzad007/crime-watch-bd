import { Droplets, ExternalLink, Phone } from 'lucide-react'
import { emergencyServices } from '../data/emergencyServices.js'
import { BLOOD_FINDER_SERVICE } from '../data/bloodFinder.js'

export default function EmergencyPage() {
  return (
    <div className="page-stack">
      <section className="page-card">
        <p className="eyebrow">সহায়তা দরকার?</p>
        <h1>জরুরি সেবা ও সহায়তা</h1>
        <p className="page-lead">
          জরুরি অবস্থায় আপনার এলাকার উপযুক্ত সরকারি সেবার সঙ্গে যোগাযোগ করুন।
        </p>

        <div className="notice-box">
          জরুরি প্রয়োজনে সংশ্লিষ্ট সরকারি হটলাইনে সরাসরি যোগাযোগ করুন।
        </div>

        <div className="hotline-grid">
          {emergencyServices.map((service) => (
            <article className="hotline-card" key={service.number}>
              <div className="hotline-card-header">
                <span>{service.title}</span>
                <Phone size={18} />
              </div>
              <p>{service.description}</p>
              <a className="hotline-number" href={`tel:${service.number}`}>
                {service.number}
              </a>
            </article>
          ))}

          <article className="hotline-card hotline-card-blood">
            <div className="hotline-card-header">
              <span>{BLOOD_FINDER_SERVICE.title}</span>
              <Droplets size={18} />
            </div>
            <p>
              {BLOOD_FINDER_SERVICE.description} সরাসরি নতুন ট্যাবে আমাদের প্রি-বিল্ট
              রক্তদাতা ও ব্লাড-গ্রুপ সন্ধান প্ল্যাটফর্ম খুলুন।
            </p>
            <div className="blood-card-links">
              <a
                className="button button-blood"
                href={BLOOD_FINDER_SERVICE.url}
                target="_blank"
                rel="noopener noreferrer"
              >
                ব্লাড ফাইন্ডার খুলুন <ExternalLink size={15} />
              </a>
            </div>
          </article>
        </div>
      </section>
    </div>
  )
}
