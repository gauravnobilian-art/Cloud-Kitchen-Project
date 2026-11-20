'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  ChefHat,
  ShieldCheck,
  CheckCircle2,
  AlertCircle,
  Sparkles,
  ArrowRight,
  ArrowLeft,
  Store,
  CreditCard,
  Building2,
  FileText,
  BadgeAlert,
  QrCode,
  HelpCircle
} from 'lucide-react';
import { validateAndAnalyzeFSSAI, FSSAIVerificationResult } from '@/lib/fssai';

export default function OnboardKitchenPage() {
  const router = useRouter();

  // Wizard state
  const [step, setStep] = useState<number>(1);
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [errorMsg, setErrorMsg] = useState<string>('');
  const [successData, setSuccessData] = useState<any>(null);

  // Form Fields
  const [name, setName] = useState('');
  const [tagline, setTagline] = useState('');
  const [description, setDescription] = useState('');
  const [cuisineInput, setCuisineInput] = useState('North Indian, Homestyle, Thalis');
  const [vegOnly, setVegOnly] = useState(false);
  const [address, setAddress] = useState('');
  const [city, setCity] = useState('New Delhi');
  const [pincode, setPincode] = useState('110001');

  // Owner details
  const [ownerName, setOwnerName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [upiId, setUpiId] = useState('');
  const [pin, setPin] = useState('1234');
  const [fboLegalCertified, setFboLegalCertified] = useState(false);

  // Compliance
  const [fssaiNumber, setFssaiNumber] = useState('');
  const [fssaiAnalysis, setFssaiAnalysis] = useState<FSSAIVerificationResult | null>(null);
  const [hygieneChecked, setHygieneChecked] = useState(false);
  const [packagingChecked, setPackagingChecked] = useState(false);
  const [tempChecked, setTempChecked] = useState(false);

  // Handle live FSSAI change
  const handleFssaiChange = (val: string) => {
    const clean = val.replace(/\D/g, '').slice(0, 14);
    setFssaiNumber(clean);
    if (clean.length === 14) {
      const res = validateAndAnalyzeFSSAI(clean, city);
      setFssaiAnalysis(res);
    } else {
      setFssaiAnalysis(null);
    }
  };

  const handleNext = () => {
    setErrorMsg('');
    if (step === 1) {
      if (!name.trim() || !address.trim() || !city.trim() || !pincode.trim()) {
        setErrorMsg('Please complete all kitchen identity and address fields.');
        return;
      }
      setStep(2);
    } else if (step === 2) {
      if (!ownerName.trim() || !phone.trim() || !upiId.trim() || !pin.trim() || pin.length < 4) {
        setErrorMsg('Please enter Owner Name, Phone number, UPI ID, and a 4-digit access PIN.');
        return;
      }
      setStep(3);
    } else if (step === 3) {
      if (!fssaiNumber || fssaiNumber.length !== 14) {
        setErrorMsg('A valid 14-digit FSSAI License Number is mandatory for onboarding.');
        return;
      }
      if (!hygieneChecked || !packagingChecked || !tempChecked || !fboLegalCertified) {
        setErrorMsg('Please certify all mandatory food hygiene declarations and statutory FBO liability terms.');
        return;
      }
      setStep(4);
    }
  };

  const handleSubmit = async () => {
    setIsSubmitting(true);
    setErrorMsg('');

    try {
      const cuisineList = cuisineInput
        .split(',')
        .map(c => c.trim())
        .filter(Boolean);

      const payload = {
        name: name.trim(),
        tagline: tagline.trim() || 'Authentic Cloud Kitchen Flavors',
        description: description.trim() || 'Freshly cooked home-style meals delivered fast.',
        cuisineTypes: cuisineList.length ? cuisineList : ['Cloud Kitchen', 'Homestyle'],
        vegOnly,
        address: address.trim(),
        city: city.trim(),
        pincode: pincode.trim(),
        ownerName: ownerName.trim(),
        phone: phone.trim(),
        email: email.trim(),
        upiId: upiId.trim(),
        pin: pin.trim(),
        fssaiNumber: fssaiNumber.trim(),
      };

      const res = await fetch('/api/kitchens', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      const data = await res.json();
      if (data.success && data.data) {
        setSuccessData(data);
        setStep(5);
      } else {
        setErrorMsg(data.error || 'Failed to submit onboarding application.');
      }
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Network error';
      setErrorMsg(msg);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 py-10 space-y-8">
      {/* Title & Badge */}
      <div className="text-center space-y-2">
        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-brand-50 border border-brand-200 text-brand-700 text-xs font-bold uppercase tracking-wider">
          <ChefHat className="w-3.5 h-3.5" />
          <span>Cloud Kitchen Partner Onboarding</span>
        </div>
        <h1 className="text-3xl sm:text-4xl font-black text-slate-900 tracking-tight">
          Launch Your Food Business
        </h1>
        <p className="text-sm text-slate-500 max-w-lg mx-auto">
          Keep 100% of your earnings with zero commissions. ₹501 one-time onboarding + ₹201/month to stay active.
        </p>
      </div>

      {/* Step Progress Indicator */}
      {step < 5 && (
        <div className="flex items-center justify-between relative max-w-xl mx-auto px-4">
          <div className="absolute top-1/2 left-8 right-8 -translate-y-1/2 h-1 bg-slate-200 -z-0" />
          {[
            { num: 1, label: 'Kitchen' },
            { num: 2, label: 'Owner & UPI' },
            { num: 3, label: 'FSSAI License' },
            { num: 4, label: 'Plan' },
          ].map(s => (
            <div key={s.num} className="relative z-10 flex flex-col items-center">
              <div
                className={`w-9 h-9 rounded-full flex items-center justify-center text-xs font-bold border-2 transition-all ${
                  step === s.num
                    ? 'bg-brand-500 border-brand-500 text-white shadow-md shadow-brand-500/30'
                    : step > s.num
                    ? 'bg-emerald-600 border-emerald-600 text-white'
                    : 'bg-white border-slate-300 text-slate-400'
                }`}
              >
                {step > s.num ? <CheckCircle2 className="w-4 h-4" /> : s.num}
              </div>
              <span className="text-[11px] font-semibold text-slate-600 mt-1">{s.label}</span>
            </div>
          ))}
        </div>
      )}

      {errorMsg && (
        <div className="p-4 bg-rose-50 border border-rose-200 text-rose-700 rounded-xl text-sm font-medium flex items-center gap-2">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{errorMsg}</span>
        </div>
      )}

      {/* Step 1: Kitchen Basics */}
      {step === 1 && (
        <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200 shadow-sm space-y-6">
          <div className="border-b pb-4">
            <h2 className="text-lg font-extrabold text-slate-900">Step 1: Kitchen Identity & Location</h2>
            <p className="text-xs text-slate-500">Provide how your cloud kitchen will appear to customers</p>
          </div>

          <div className="space-y-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Kitchen / Brand Name *
              </label>
              <input
                type="text"
                placeholder="e.g. Royal Handi Dum Biryani"
                value={name}
                onChange={e => setName(e.target.value)}
                className="w-full p-3 text-sm border border-slate-300 rounded-xl focus:ring-2 focus:ring-brand-500 focus:outline-none"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Tagline / Speciality
                </label>
                <input
                  type="text"
                  placeholder="e.g. Pure Ghee Slow-Cooked Awadhi Dum"
                  value={tagline}
                  onChange={e => setTagline(e.target.value)}
                  className="w-full p-3 text-sm border border-slate-300 rounded-xl focus:ring-2 focus:ring-brand-500 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Cuisines (comma-separated)
                </label>
                <input
                  type="text"
                  placeholder="Biryani, North Indian, Mughlai"
                  value={cuisineInput}
                  onChange={e => setCuisineInput(e.target.value)}
                  className="w-full p-3 text-sm border border-slate-300 rounded-xl focus:ring-2 focus:ring-brand-500 focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Kitchen Bio / Description
              </label>
              <textarea
                rows={2}
                placeholder="Tell food lovers about your culinary experience, secret spices, and fresh ingredients..."
                value={description}
                onChange={e => setDescription(e.target.value)}
                className="w-full p-3 text-sm border border-slate-300 rounded-xl focus:ring-2 focus:ring-brand-500 focus:outline-none"
              />
            </div>

            <div className="p-3 bg-slate-50 rounded-xl border border-slate-200 flex items-center justify-between">
              <div>
                <div className="text-xs font-bold text-slate-800">Pure Vegetarian Kitchen?</div>
                <div className="text-[11px] text-slate-500">Only vegetarian food is stored & prepared here</div>
              </div>
              <input
                type="checkbox"
                checked={vegOnly}
                onChange={e => setVegOnly(e.target.checked)}
                className="w-5 h-5 text-emerald-600 rounded focus:ring-emerald-500 cursor-pointer"
              />
            </div>

            <div className="border-t pt-4 space-y-4">
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-600">
                Operating Address
              </h3>
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Full Kitchen Facility Address *
                </label>
                <input
                  type="text"
                  placeholder="Shop / House / Unit Number, Street Name, Landmark"
                  value={address}
                  onChange={e => setAddress(e.target.value)}
                  className="w-full p-3 text-sm border border-slate-300 rounded-xl focus:ring-2 focus:ring-brand-500 focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    City *
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. New Delhi"
                    value={city}
                    onChange={e => setCity(e.target.value)}
                    className="w-full p-3 text-sm border border-slate-300 rounded-xl focus:ring-2 focus:ring-brand-500 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Pincode *
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. 110001"
                    value={pincode}
                    onChange={e => setPincode(e.target.value)}
                    className="w-full p-3 text-sm border border-slate-300 rounded-xl focus:ring-2 focus:ring-brand-500 focus:outline-none"
                  />
                </div>
              </div>
            </div>
          </div>

          <div className="flex justify-end pt-4">
            <button
              onClick={handleNext}
              className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-bold text-sm shadow-md transition-all"
            >
              <span>Next: Owner & UPI Details</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      {/* Step 2: Owner & Payout Details */}
      {step === 2 && (
        <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200 shadow-sm space-y-6">
          <div className="border-b pb-4">
            <h2 className="text-lg font-extrabold text-slate-900">Step 2: Owner & Direct Payouts</h2>
            <p className="text-xs text-slate-500">
              Where customer payments are routed (100% direct, zero platform cuts)
            </p>
          </div>

          <div className="space-y-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Owner / Head Chef Full Name *
              </label>
              <input
                type="text"
                placeholder="e.g. Rajesh Kumar"
                value={ownerName}
                onChange={e => setOwnerName(e.target.value)}
                className="w-full p-3 text-sm border border-slate-300 rounded-xl focus:ring-2 focus:ring-brand-500 focus:outline-none"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Mobile Phone Number *
                </label>
                <input
                  type="tel"
                  placeholder="+91 98112 34567"
                  value={phone}
                  onChange={e => setPhone(e.target.value)}
                  className="w-full p-3 text-sm border border-slate-300 rounded-xl focus:ring-2 focus:ring-brand-500 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  4-Digit Access PIN (for logging into Kitchen Portal) *
                </label>
                <input
                  type="password"
                  maxLength={4}
                  placeholder="e.g. 1234"
                  value={pin}
                  onChange={e => setPin(e.target.value)}
                  className="w-full p-3 text-sm font-mono tracking-widest border border-slate-300 rounded-xl focus:ring-2 focus:ring-brand-500 focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Email Address
              </label>
              <input
                type="email"
                placeholder="chef@kitchen.com"
                value={email}
                onChange={e => setEmail(e.target.value)}
                className="w-full p-3 text-sm border border-slate-300 rounded-xl focus:ring-2 focus:ring-brand-500 focus:outline-none"
              />
            </div>

            <div className="bg-brand-50/70 border border-brand-200 rounded-2xl p-5 space-y-3">
              <div className="flex items-center gap-2">
                <QrCode className="w-5 h-5 text-brand-600" />
                <h3 className="font-extrabold text-sm text-slate-900">Direct UPI ID for Settlements</h3>
              </div>
              <p className="text-xs text-slate-600 leading-relaxed">
                Enter your GPay, PhonePe, Paytm, or Bank UPI handle. Customers pay directly to this ID, ensuring instant funds with zero middleman holding!
              </p>
              <div>
                <input
                  type="text"
                  placeholder="e.g. rajeshkumar@okaxis or 9811234567@paytm"
                  value={upiId}
                  onChange={e => setUpiId(e.target.value)}
                  className="w-full p-3 text-sm font-mono font-bold bg-white border border-brand-300 rounded-xl focus:ring-2 focus:ring-brand-500 focus:outline-none"
                />
              </div>
            </div>
          </div>

          <div className="flex items-center justify-between pt-4">
            <button
              onClick={() => setStep(1)}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-slate-600 hover:text-slate-900 text-xs font-bold"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Back</span>
            </button>
            <button
              onClick={handleNext}
              className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-bold text-sm shadow-md transition-all"
            >
              <span>Next: Food License Validation</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      {/* Step 3: FSSAI License & Compliance */}
      {step === 3 && (
        <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200 shadow-sm space-y-6">
          <div className="border-b pb-4">
            <div className="flex items-center gap-2">
              <ShieldCheck className="w-5 h-5 text-emerald-600" />
              <h2 className="text-lg font-extrabold text-slate-900">
                Step 3: FSSAI Food License Verification
              </h2>
            </div>
            <p className="text-xs text-slate-500">
              Mandatory government compliance for all commercial & home food operations
            </p>
          </div>

          <div className="space-y-4">
            <div>
              <div className="flex items-center justify-between mb-1">
                <label className="text-xs font-bold text-slate-700">
                  14-Digit FSSAI Registration / License Number *
                </label>
                <span className="text-[11px] text-slate-400 font-mono">
                  {fssaiNumber.length}/14 Digits
                </span>
              </div>
              <input
                type="text"
                placeholder="e.g. 10723001004589"
                value={fssaiNumber}
                onChange={e => handleFssaiChange(e.target.value)}
                maxLength={14}
                className="w-full p-3.5 text-base font-mono font-bold tracking-wider border border-slate-300 rounded-xl focus:ring-2 focus:ring-brand-500 focus:outline-none"
              />
              <p className="text-[11px] text-slate-500 mt-1">
                You can find your 14-digit number on your official FSSAI Certificate or FoSCoS portal.
              </p>
            </div>

            {/* Live AI Analysis Widget */}
            {fssaiAnalysis && (
              <div
                className={`p-4 rounded-2xl border text-xs space-y-3 transition-all ${
                  fssaiAnalysis.isValidFormat
                    ? 'bg-emerald-50 border-emerald-200 text-emerald-900'
                    : 'bg-rose-50 border-rose-200 text-rose-900'
                }`}
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Sparkles className="w-4 h-4 text-emerald-600" />
                    <span className="font-extrabold text-sm">
                      AI License Structural Audit: {fssaiAnalysis.recommendation}
                    </span>
                  </div>
                  <span className="font-bold bg-white px-2 py-0.5 rounded-full border border-emerald-200 text-[10px]">
                    Confidence: {fssaiAnalysis.confidenceScore}%
                  </span>
                </div>

                <div className="grid grid-cols-2 gap-2 text-[11px]">
                  <div>
                    <span className="text-slate-500">State:</span>{' '}
                    <span className="font-bold">{fssaiAnalysis.stateName}</span>
                  </div>
                  <div>
                    <span className="text-slate-500">Issued Year:</span>{' '}
                    <span className="font-bold">{fssaiAnalysis.registrationYear}</span>
                  </div>
                  <div>
                    <span className="text-slate-500">License Category:</span>{' '}
                    <span className="font-bold">{fssaiAnalysis.licenseType}</span>
                  </div>
                  <div>
                    <span className="text-slate-500">Serial ID:</span>{' '}
                    <span className="font-mono">{fssaiAnalysis.serialNumber}</span>
                  </div>
                </div>

                <div className="pt-1 text-[11px] text-emerald-800 space-y-0.5">
                  {fssaiAnalysis.aiNotes.map((note, idx) => (
                    <div key={idx} className="flex items-center gap-1.5">
                      <CheckCircle2 className="w-3 h-3 text-emerald-600 shrink-0" />
                      <span>{note}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Hygiene Declarations */}
            <div className="pt-2 space-y-2">
              <label className="block text-xs font-bold text-slate-700">
                Mandatory Food Safety Checklist
              </label>

              <label className="flex items-start gap-3 p-3 bg-slate-50 rounded-xl border border-slate-200 cursor-pointer hover:bg-slate-100/70 transition-colors">
                <input
                  type="checkbox"
                  checked={hygieneChecked}
                  onChange={e => setHygieneChecked(e.target.checked)}
                  className="w-4 h-4 mt-0.5 text-brand-600 rounded"
                />
                <span className="text-xs text-slate-700 leading-snug">
                  I certify that all food ingredients are stored at hygienic temperatures and potable filtered water is used for all cooking.
                </span>
              </label>

              <label className="flex items-start gap-3 p-3 bg-slate-50 rounded-xl border border-slate-200 cursor-pointer hover:bg-slate-100/70 transition-colors">
                <input
                  type="checkbox"
                  checked={packagingChecked}
                  onChange={e => setPackagingChecked(e.target.checked)}
                  className="w-4 h-4 mt-0.5 text-brand-600 rounded"
                />
                <span className="text-xs text-slate-700 leading-snug">
                  I guarantee that 100% food-grade, leak-proof, and tamper-evident packaging materials will be utilized for all deliveries.
                </span>
              </label>

              <label className="flex items-start gap-3 p-3 bg-slate-50 rounded-xl border border-slate-200 cursor-pointer hover:bg-slate-100/70 transition-colors">
                <input
                  type="checkbox"
                  checked={tempChecked}
                  onChange={e => setTempChecked(e.target.checked)}
                  className="w-4 h-4 mt-0.5 text-brand-600 rounded"
                />
                <span className="text-xs text-slate-700 leading-snug">
                  I understand that our FSSAI license will be reviewed by the admin team, and compliance audits run automatically.
                </span>
              </label>

              <label className="flex items-start gap-3 p-3 bg-amber-50/80 rounded-xl border border-amber-300 cursor-pointer hover:bg-amber-100/70 transition-colors">
                <input
                  type="checkbox"
                  checked={fboLegalCertified}
                  onChange={e => setFboLegalCertified(e.target.checked)}
                  className="w-4 h-4 mt-0.5 text-orange-600 rounded"
                />
                <span className="text-xs text-amber-950 font-medium leading-snug">
                  <strong>Statutory FBO Legal Warranty:</strong> I certify under penalty of law that I am the authorized Food Business Operator (FBO) holding valid FSSAI registration. I assume exclusive civil, regulatory, and penal liability for food safety, hygiene, preparation quality, weights, packaging, and direct customer tax liabilities pursuant to Sections 26 & 27 of the FSS Act, 2006.
                </span>
              </label>
            </div>
          </div>

          <div className="flex items-center justify-between pt-4">
            <button
              onClick={() => setStep(2)}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-slate-600 hover:text-slate-900 text-xs font-bold"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Back</span>
            </button>
            <button
              onClick={handleNext}
              className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-bold text-sm shadow-md transition-all"
            >
              <span>Next: Subscription Plan</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      {/* Step 4: ₹501 Onboarding + ₹201/mo Plan */}
      {step === 4 && (
        <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200 shadow-sm space-y-6">
          <div className="border-b pb-4">
            <h2 className="text-lg font-extrabold text-slate-900">Step 4: Bharat Cloud Kitchen Pass</h2>
            <p className="text-xs text-slate-500">
              ₹501 One-Time Setup + ₹201/Month to stay active. 0% Commission on all food sales.
            </p>
          </div>

          <div className="bg-gradient-to-br from-amber-500/10 via-orange-50 to-orange-100/30 border-2 border-orange-400 rounded-3xl p-6 sm:p-8 space-y-6">
            <div className="flex items-start justify-between">
              <div>
                <span className="px-3 py-1 rounded-full bg-orange-600 text-white text-xs font-bold uppercase tracking-wider">
                  Partner Pass
                </span>
                <h3 className="text-2xl font-black text-slate-900 mt-2">The Cloud Kitchen Bharat Pass</h3>
                <p className="text-xs text-slate-600">Complete ordering storefront, live KDS & transparent search algorithm</p>
              </div>

              <div className="text-right">
                <div className="text-3xl sm:text-4xl font-black text-orange-700">₹501</div>
                <div className="text-xs text-slate-500 font-bold">One-Time Onboarding</div>
                <div className="text-[11px] text-emerald-700 font-bold mt-0.5">Then ₹201/mo to stay active</div>
              </div>
            </div>

            <div className="p-3 bg-white/90 backdrop-blur-sm rounded-xl border border-orange-200 text-xs font-bold text-stone-800 flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-orange-600 shrink-0" />
              <span>Transparent Algorithm: Higher fulfillment, great reviews, and on-time ₹201 renewals keep you at the TOP!</span>
            </div>

            <div className="space-y-3 text-xs text-slate-700">
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                <span><b>0% Commission</b> on all food orders (save ₹15,000+ compared to aggregators)</span>
              </div>
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                <span><b>Direct UPI Settlements</b> immediately to your registered UPI ID</span>
              </div>
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                <span><b>Kitchen Display System (KDS)</b> with audio alerts for incoming orders</span>
              </div>
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                <span><b>Transparent Karma Rank</b> driven by order fulfillment, ratings, and tenure</span>
              </div>
            </div>
          </div>

          <div className="flex items-center justify-between pt-4">
            <button
              onClick={() => setStep(3)}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-slate-600 hover:text-slate-900 text-xs font-bold"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Back</span>
            </button>
            <button
              onClick={handleSubmit}
              disabled={isSubmitting}
              className="inline-flex items-center gap-2 px-8 py-4 rounded-2xl bg-gradient-to-r from-orange-600 to-amber-600 hover:from-orange-700 hover:to-amber-700 text-white font-extrabold text-sm shadow-xl shadow-orange-500/20 transition-all hover:scale-105"
            >
              {isSubmitting ? (
                <span>Submitting Application...</span>
              ) : (
                <>
                  <span>Activate with ₹501 Onboarding Fee</span>
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </button>
          </div>
        </div>
      )}

      {/* Step 5: Onboarding Success Screen */}
      {step === 5 && successData && (
        <div className="bg-white rounded-3xl p-8 sm:p-10 border border-slate-200 shadow-xl text-center space-y-6">
          <div className="w-16 h-16 bg-emerald-100 text-emerald-600 rounded-3xl mx-auto flex items-center justify-center">
            <CheckCircle2 className="w-10 h-10" />
          </div>

          <div className="space-y-2">
            <span className="text-xs font-bold text-emerald-700 bg-emerald-50 border border-emerald-200 px-3 py-1 rounded-full uppercase">
              Application Dispatched
            </span>
            <h2 className="text-2xl sm:text-3xl font-black text-slate-900">
              Welcome to The Cloud Kitchen, {successData.data?.name}!
            </h2>
            <p className="text-sm text-slate-500 max-w-md mx-auto">
              Your cloud kitchen onboarding application has been submitted and an instant alert was dispatched to the founder&apos;s Telegram console.
            </p>
          </div>

          {/* AI Pre-Audit Card */}
          <div className="bg-slate-50 border border-slate-200 rounded-2xl p-5 text-left text-xs space-y-2 max-w-lg mx-auto">
            <div className="flex items-center justify-between font-bold text-slate-800">
              <span>FSSAI License Pre-Audit:</span>
              <span className="text-emerald-700 bg-emerald-100 px-2 py-0.5 rounded">
                Format Verified (14-Digit)
              </span>
            </div>
            <div className="text-slate-600 font-mono">
              License No: {successData.data?.fssaiNumber}
            </div>
            <p className="text-slate-500">
              Your 14-day free trial pass is active. You can already start adding your dishes, menu prices, and images in the Kitchen Portal!
            </p>
          </div>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-4 pt-2">
            <Link
              href="/partner/dashboard"
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-bold text-sm shadow-md"
            >
              <Store className="w-4 h-4" />
              <span>Open Kitchen Portal (KDS)</span>
            </Link>
            <Link
              href="/admin"
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-purple-50 hover:bg-purple-100 text-purple-700 font-bold text-sm border border-purple-200"
            >
              <ShieldCheck className="w-4 h-4" />
              <span>Review in Founder Admin Console</span>
            </Link>
          </div>
        </div>
      )}
    </div>
  );
}
