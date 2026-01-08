import React from 'react';
import { useNavigate } from 'react-router-dom';
import DashboardLayout from '../../components/layouts/DashboardLayout';
import { LuInfo } from "react-icons/lu";

const visaCards = [
  {
    label: "PVV",
    fullName: "PVV",
    description: "A Professional Visit Visa (PVV) is usually issued to foreign professionals invited for short-term, non-permanent assignments such as training, consultation, technical work, or expert services.",
    info: [
      "Short-term: Usually valid from a few weeks up to several months.",
      "Non-employment: You must not be on the host company's payroll. Payment usually remains from your home employer.",
      "Sponsor required: A registered host organization in the receiving country must sponsor your visit.",
      "Specific purpose: Your visit must be tied to a defined assignment, not general job-seeking.",
      "Documents commonly required: Sponsorship/Invitation letter, Contract or assignment letter, Proof of qualifications, Passport validity (typically 6+ months), Return flight/travel itinerary, Company registration documents (host).",
    ],
    warnings: [
      "Do NOT perform activities outside the stated purpose—this can invalidate the visa immediately.",
      "Do NOT receive local salary unless explicitly permitted.",
      "Ensure your assignment dates match the visa's validity.",
      "If equipment/tools are brought in, ensure customs clearance is accounted for."
    ],
  },
  {
    label: "SAWP",
    fullName: "SAWP",
    description: "This Special Application Work Permitis (SAWP) typically used for non-standard or exceptional employment situations that don't fit regular work permit categories.",
    info: [
      "Case-by-case approval: Often used for special skills, urgent industry needs, or unique employment arrangements.",
      "More documentation: Authorities may request additional justification and background checks.",
      "Employer obligations: Usually stricter compliance—proof no local worker can fill the role, project justification, etc.",
      "May allow longer stay than a typical visitor-level permit but shorter than standard long-term employment passes.",
    ],
    warnings: [
      "Application processing can be slower due to special evaluation—submit early.",
      "Your employer must maintain compliance standards; any violation may invalidate your permit.",
      "Purpose creep is risky—only perform the job role stated in your SAWP approval letter.",
      "Keep copies of approval notices with you when traveling."
    ],
  },
  {
    label: "LPA",
    fullName: "LPA",
    description: "Long-Term Permit / Long-Term Pass (LPA) is designed for extended employment or residence (1–5 years depending on country).",
    info: [
      "Often tied to employment, spouse/family sponsorship, or long-term professional roles.",
      "Requires more extensive documentation: Employment contract or proof of relationship, Police clearance certificates, Medical exams, Financial capability proof, Biometrics.",
      "Usually allows multiple entry, local renting options, schooling for dependents, and sometimes tax registration.",
    ],
    warnings: [
      "Must update authorities of address changes, job changes, or marital status changes.",
      "Leaving your employer prematurely may cause immediate cancellation of the permit.",
      "Overstaying after expiry can lead to bans or fines—track validity and renew early.",
      "Be cautious of employment contract clauses tied to the permit—some may restrict switching employers."
    ]
  }
];

const VisaInfo = () => {
  const navigate = useNavigate();

  return (
    <DashboardLayout activeMenu="Visa Info">
      <div className="w-full max-w-[1800px] mx-auto flex flex-col gap-6 px-4 sm:px-6 lg:px-8 xl:px-10 2xl:px-12 py-6">
        {/* Header Section */}
        <div className="text-center mb-6">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Choose Your Visa Type</h1>
          <p className="text-gray-600">Select the visa category that best fits your employment needs</p>
        </div>

        {/* Information section */}
        <div className="btn2-primary h-auto rounded-xl px-7 py-4 mb-4 w-full relative shadow-xl">
          <div className="flex items-center gap-2 border-b border-white/30 pb-3 mb-4 text-white">
            <LuInfo className="text-xl text-white" />
            <span className="font-semibold">Important Notes!</span>
          </div>
          <div className="text-white text-sm leading-relaxed">
            <p className="mb-3">
              All visa applications must be submitted with complete and accurate documentation. Applications that are incomplete or contain insufficient information will be rejected without review. Applicants are advised to thoroughly verify all requirements before submission to avoid delays or denial.
            </p>
            <p className="mb-3">
              Processing times vary significantly by visa category. Standard processing periods are as follows: PVV applications typically require 4-6 weeks, SAWP applications require 6-8 weeks, and LPA applications may take 8-12 weeks from the date of submission. Applicants should plan their travel and work arrangements accordingly to accommodate these timelines.
            </p>
            <p className="mb-3">
              Passport validity is a critical requirement for all visa applications. Your passport must remain valid for a minimum of six months beyond your intended period of stay. Applications submitted with expired passports or those expiring within the required validity period will result in automatic denial without consideration.
            </p>
            <p>
              Please be advised that all application fees are non-refundable, regardless of the final decision on your application. Additionally, submission of false information or fraudulent documentation constitutes a serious offense and will result in permanent disqualification from future applications, as well as potential legal proceedings under applicable immigration laws.
            </p>
          </div>
        </div>

        {/* Visa Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12">
          {visaCards.map((card, idx) => (
            <div
              key={idx}
              className="group relative bg-white rounded-2xl border-2 border-gray-200 p-6 flex flex-col transition-all duration-300 hover:scale-105 hover:shadow-2xl hover:border-primary"
            >
              {/* Most Popular Badge */}
              {card.label === 'SAWP' && (
                <div className="absolute -top-3 left-1/2 -translate-x-1/2 bg-primary text-white px-4 py-1 rounded-full text-xs font-semibold">
                  Most Popular
                </div>
              )}

              {/* Visa Type */}
              <div className="mb-4">
                <h3 className="text-2xl font-bold text-gray-900">{card.fullName}</h3>
                <p className="text-sm text-gray-500 mt-1">{card.description}</p>
              </div>

              {/* Features List */}
              <div className="flex-1 mb-6 space-y-3">
                {card.info.map((str, i) => (
                  <div key={i} className="flex items-start gap-2">
                    <svg className="w-5 h-5 text-green-500 mt-0.5 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
                      <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd"/>
                    </svg>
                    <span className="text-sm text-gray-700 leading-relaxed">{str}</span>
                  </div>
                ))}
              </div>

              {/* Warnings */}
              <div className="mb-6 bg-red-50 border border-red-200 rounded-lg p-3">
                <p className="text-xs font-semibold text-red-700 mb-2">Important Warnings:</p>
                <div className="space-y-1.5">
                  {card.warnings.map((w, i) => (
                    <div key={i} className="flex items-start gap-2">
                      <svg className="w-4 h-4 text-red-500 mt-0.5 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
                        <path fillRule="evenodd" d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z" clipRule="evenodd"/>
                      </svg>
                      <span className="text-xs text-red-600 leading-relaxed">{w}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Apply Button */}
              <button
                onClick={() => navigate('/visaRequest', { state: { visaType: card.label } })}
                className="w-full py-3 px-6 rounded-lg font-semibold text-sm transition-all duration-300 border-2 border-gray-200 bg-white text-gray-700 group-hover:bg-primary group-hover:text-white group-hover:border-primary"
              >
                Apply for {card.label}
              </button>
            </div>
          ))}
        </div>
      </div>
    </DashboardLayout>
  );
};

export default VisaInfo;
