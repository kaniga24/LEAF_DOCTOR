import { Link } from 'react-router-dom';
import { BrandMark } from './BrandMark';

export function Footer() {
  return (
    <footer className="bg-[#103A2B] text-[#E3ECE4] border-t border-[#1D4E3B] mt-auto">
      <div className="max-w-7xl mx-auto px-5 sm:px-8 py-14">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-10 pb-12 border-b border-[#255743]">
          <div className="md:col-span-5 space-y-4">
            <BrandMark light />
            <p className="text-sm text-[#BDD0C0] leading-relaxed max-w-sm">
              Botanical image analysis, structured pathology references, and seasonal crop health
              records built for growers, agronomists, and agricultural researchers.
            </p>
          </div>

          <div className="md:col-span-2 space-y-3">
            <h3 className="text-sm font-semibold text-white">Platform</h3>
            <ul className="space-y-2 text-sm text-[#BDD0C0]">
              <li>
                <Link to="/how-it-works" className="hover:text-white transition-colors">
                  How It Works
                </Link>
              </li>
              <li>
                <Link to="/diseases" className="hover:text-white transition-colors">
                  Disease Library
                </Link>
              </li>
              <li>
                <Link to="/app/detect" className="hover:text-white transition-colors">
                  Analyse a Leaf
                </Link>
              </li>
              <li>
                <Link to="/about" className="hover:text-white transition-colors">
                  About
                </Link>
              </li>
            </ul>
          </div>

          <div className="md:col-span-2 space-y-3">
            <h3 className="text-sm font-semibold text-white">Workspace</h3>
            <ul className="space-y-2 text-sm text-[#BDD0C0]">
              <li>
                <Link to="/app/dashboard" className="hover:text-white transition-colors">
                  Overview
                </Link>
              </li>
              <li>
                <Link to="/app/history" className="hover:text-white transition-colors">
                  Detection History
                </Link>
              </li>
              <li>
                <Link to="/app/analytics" className="hover:text-white transition-colors">
                  Analytics
                </Link>
              </li>
              <li>
                <Link to="/app/reports" className="hover:text-white transition-colors">
                  PDF Reports
                </Link>
              </li>
            </ul>
          </div>

          <div className="md:col-span-3 space-y-3">
            <h3 className="text-sm font-semibold text-white">Scientific Notice</h3>
            <p className="text-xs text-[#AFC3B2] leading-relaxed">
              Automated visual leaf screening provides preliminary guidance only. Confirm severe or
              regulated crop pathogens with a certified agricultural extension laboratory or
              licensed agronomist.
            </p>
          </div>
        </div>

        <div className="pt-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-xs text-[#9DB4A1]">
          <p>&copy; 2025 PlantCare AI. Agricultural Health Monitoring.</p>
          <p>Preliminary visual assessment · Not a substitute for laboratory diagnosis</p>
        </div>
      </div>
    </footer>
  );
}
