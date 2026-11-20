// Indian FSSAI License validation and state code mapping
export const INDIAN_STATES_FSSAI_MAP: Record<string, string> = {
  '01': 'Jammu & Kashmir',
  '02': 'Himachal Pradesh',
  '03': 'Punjab',
  '04': 'Chandigarh',
  '05': 'Uttarakhand',
  '06': 'Haryana',
  '07': 'Delhi',
  '08': 'Rajasthan',
  '09': 'Uttar Pradesh',
  '10': 'Bihar',
  '11': 'Sikkim',
  '12': 'Arunachal Pradesh',
  '13': 'Nagaland',
  '14': 'Manipur',
  '15': 'Mizoram',
  '16': 'Tripura',
  '17': 'Meghalaya',
  '18': 'Assam',
  '19': 'West Bengal',
  '20': 'Jharkhand',
  '21': 'Odisha',
  '22': 'Chhattisgarh',
  '23': 'Madhya Pradesh',
  '24': 'Gujarat',
  '27': 'Maharashtra',
  '28': 'Andhra Pradesh',
  '29': 'Karnataka',
  '30': 'Goa',
  '32': 'Kerala',
  '33': 'Tamil Nadu',
  '36': 'Telangana',
};

export interface FSSAIVerificationResult {
  isValidFormat: boolean;
  licenseNumber: string;
  licenseType: 'Registration / Small Food Business' | 'State License' | 'Central License' | 'Unknown';
  stateCode: string;
  stateName: string;
  registrationYear: string;
  serialNumber: string;
  recommendation: 'APPROVE' | 'FLAG_FOR_MANUAL_REVIEW' | 'REJECT';
  confidenceScore: number;
  aiNotes: string[];
}

export function validateAndAnalyzeFSSAI(licenseNumber: string, kitchenState?: string): FSSAIVerificationResult {
  const cleanNumber = licenseNumber.replace(/\s+/g, '').trim();
  const is14Digits = /^[0-9]{14}$/.test(cleanNumber);

  if (!is14Digits) {
    return {
      isValidFormat: false,
      licenseNumber: cleanNumber,
      licenseType: 'Unknown',
      stateCode: '',
      stateName: 'Unknown',
      registrationYear: '',
      serialNumber: '',
      recommendation: 'REJECT',
      confidenceScore: 10,
      aiNotes: [
        'Invalid FSSAI format: License must be exactly 14 numerical digits.',
        'Length received: ' + cleanNumber.length + ' characters.'
      ]
    };
  }

  // Breakdown 14 digits
  // 1st digit: License Type (1 = Registration / State, 2 = Central)
  // 2nd & 3rd digit: State code
  // 4th & 5th digit: Year of grant (e.g. 23 = 2023)
  // 6th to 14th digit: 9-digit unique sequential serial
  const typeDigit = cleanNumber.charAt(0);
  const stateCode = cleanNumber.substring(1, 3);
  const yearCode = cleanNumber.substring(3, 5);
  const serial = cleanNumber.substring(5);

  let licenseType: FSSAIVerificationResult['licenseType'] = 'Unknown';
  if (typeDigit === '1') {
    licenseType = 'Registration / Small Food Business';
  } else if (typeDigit === '2') {
    licenseType = 'Central License';
  } else {
    licenseType = 'State License';
  }

  const stateName = INDIAN_STATES_FSSAI_MAP[stateCode] || 'Unregistered State Code (' + stateCode + ')';
  const notes: string[] = [];
  let confidence = 85;

  notes.push(`License Type: ${licenseType}`);
  notes.push(`Registered State: ${stateName} (Code: ${stateCode})`);
  notes.push(`Issuance / Enrollment Year: 20${yearCode}`);
  notes.push(`Unique Serial ID: ${serial}`);

  let recommendation: FSSAIVerificationResult['recommendation'] = 'APPROVE';

  if (!INDIAN_STATES_FSSAI_MAP[stateCode]) {
    recommendation = 'FLAG_FOR_MANUAL_REVIEW';
    confidence -= 25;
    notes.push(`Warning: State code ${stateCode} is not in standard FSSAI registry list.`);
  }

  const currentYearLastTwo = new Date().getFullYear() % 100;
  const numYear = parseInt(yearCode, 10);
  if (numYear > currentYearLastTwo || numYear < 15) {
    recommendation = 'FLAG_FOR_MANUAL_REVIEW';
    confidence -= 20;
    notes.push(`Anomaly: Issuance year 20${yearCode} is atypical for current operational licenses.`);
  }

  if (kitchenState && stateName !== 'Unknown' && !stateName.toLowerCase().includes(kitchenState.toLowerCase()) && !kitchenState.toLowerCase().includes(stateName.toLowerCase())) {
    confidence -= 15;
    notes.push(`Notice: Kitchen stated state "${kitchenState}" differs from FSSAI registered state "${stateName}".`);
  }

  if (confidence >= 80 && recommendation !== 'FLAG_FOR_MANUAL_REVIEW') {
    recommendation = 'APPROVE';
  }

  return {
    isValidFormat: true,
    licenseNumber: cleanNumber,
    licenseType,
    stateCode,
    stateName,
    registrationYear: `20${yearCode}`,
    serialNumber: serial,
    recommendation,
    confidenceScore: confidence,
    aiNotes: notes
  };
}
