import { ArrowLeft, Droplets, ExternalLink, ShieldCheck } from 'lucide-react'
import { Link } from 'react-router-dom'
import { BLOOD_FINDER_SERVICE } from '../data/bloodFinder.js'

export default function BloodFinderPage() {
  return (
    <div className="page-stack">
      <section className="page-card">
        <div className="bf-header-row">
          <div>
            <p className="eyebrow">জরুরি স্বাস্থ্য ও রক্ত সহায়তা</p>
            <h1>{BLOOD_FINDER_SERVICE.title}</h1>
          </div>
          <span className="bf-badge">
            <Droplets size={15} />
            {BLOOD_FINDER_SERVICE.badge}
          </span>
        </div>

        <p className="page-lead">
          {BLOOD_FINDER_SERVICE.description} আমাদের প্রি-বিল্ট ব্লাড ডোনার ও ব্লাড-গ্রুপ
          ফাইন্ডার প্ল্যাটফর্মটি নির্বিঘ্নে ব্যবহার করতে নিচের বোতামে ক্লিক করে নতুন
          ব্রাউজার ট্যাবে খুলুন।
        </p>

        <div className="bf-action-bar">
          <a
            className="button button-blood"
            href={BLOOD_FINDER_SERVICE.url}
            target="_blank"
            rel="noopener noreferrer"
          >
            ব্লাড ফাইন্ডার খুলুন <ExternalLink size={16} />
          </a>

          <Link className="text-link bf-back-link" to="/emergency">
            <ArrowLeft size={15} /> সব জরুরি সেবায় ফিরুন
          </Link>
        </div>

        <div className="callout-box bf-reassure-box">
          <ShieldCheck size={18} style={{ flexShrink: 0, marginTop: 2 }} />
          <div>
            <strong>নিরাপদ নতুন ট্যাব লঞ্চ:</strong> পূর্ণাঙ্গ মোবাইল ও ডেস্কটপ অভিজ্ঞতার
            জন্য Blood Finder সরাসরি <code>bpi-blood-finder.web.app</code>-এ একটি আলাদা
            নিরাপদ ট্যাবে খুলবে, যাতে Crime Watch BD-র চলমান কাজ অক্ষুণ্ণ থাকে।
          </div>
        </div>
      </section>
    </div>
  )
}
