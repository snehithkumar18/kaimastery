export interface CountryInfo {
  code: string;
  name: string;
  flag: string;
  iso: string;
  digits?: number;
  pattern?: string;
  example: string;
}

export const ALL_COUNTRIES: CountryInfo[] = [
  // Popular / Top Calisthenics Hubs First
  { code: '+91', name: 'India', flag: '🇮🇳', iso: 'IN', digits: 10, pattern: '^[6-9]\\d{9}$', example: '98765 43210' },
  { code: '+1', name: 'United States', flag: '🇺🇸', iso: 'US', digits: 10, pattern: '^[2-9]\\d{9}$', example: '555 123 4567' },
  { code: '+44', name: 'United Kingdom', flag: '🇬🇧', iso: 'GB', digits: 10, pattern: '^[7]\\d{9}$', example: '7123 456789' },
  { code: '+1', name: 'Canada', flag: '🇨🇦', iso: 'CA', digits: 10, pattern: '^[2-9]\\d{9}$', example: '416 123 4567' },
  { code: '+61', name: 'Australia', flag: '🇦🇺', iso: 'AU', digits: 9, pattern: '^[4]\\d{8}$', example: '412 345 678' },
  { code: '+971', name: 'United Arab Emirates', flag: '🇦🇪', iso: 'AE', digits: 9, pattern: '^[5]\\d{8}$', example: '50 123 4567' },
  { code: '+966', name: 'Saudi Arabia', flag: '🇸🇦', iso: 'SA', digits: 9, pattern: '^[5]\\d{8}$', example: '50 123 4567' },
  { code: '+49', name: 'Germany', flag: '🇩🇪', iso: 'DE', digits: 10, pattern: '^1[5-7]\\d{8}$', example: '151 23456789' },
  { code: '+33', name: 'France', flag: '🇫🇷', iso: 'FR', digits: 9, pattern: '^[67]\\d{8}$', example: '6 12 34 56 78' },
  { code: '+81', name: 'Japan', flag: '🇯🇵', iso: 'JP', digits: 10, pattern: '^[789]0\\d{8}$', example: '90 1234 5678' },
  { code: '+55', name: 'Brazil', flag: '🇧🇷', iso: 'BR', digits: 11, pattern: '^\\d{11}$', example: '11 91234 5678' },
  { code: '+65', name: 'Singapore', flag: '🇸🇬', iso: 'SG', digits: 8, pattern: '^[89]\\d{7}$', example: '8123 4567' },
  { code: '+34', name: 'Spain', flag: '🇪🇸', iso: 'ES', digits: 9, pattern: '^[67]\\d{8}$', example: '612 345 678' },
  { code: '+39', name: 'Italy', flag: '🇮🇹', iso: 'IT', digits: 10, pattern: '^[3]\\d{9}$', example: '312 345 6789' },
  { code: '+7', name: 'Russia', flag: '🇷🇺', iso: 'RU', digits: 10, pattern: '^[9]\\d{9}$', example: '912 345 6789' },
  { code: '+27', name: 'South Africa', flag: '🇿🇦', iso: 'ZA', digits: 9, pattern: '^[6-8]\\d{8}$', example: '82 123 4567' },
  { code: '+234', name: 'Nigeria', flag: '🇳🇬', iso: 'NG', digits: 10, pattern: '^[789]\\d{9}$', example: '802 123 4567' },
  { code: '+62', name: 'Indonesia', flag: '🇮🇩', iso: 'ID', digits: 11, pattern: '^8\\d{8,11}$', example: '812 3456 7890' },
  { code: '+63', name: 'Philippines', flag: '🇵🇭', iso: 'PH', digits: 10, pattern: '^9\\d{9}$', example: '917 123 4567' },
  { code: '+92', name: 'Pakistan', flag: '🇵🇰', iso: 'PK', digits: 10, pattern: '^3\\d{9}$', example: '300 1234567' },
  { code: '+880', name: 'Bangladesh', flag: '🇧🇩', iso: 'BD', digits: 10, pattern: '^1[3-9]\\d{8}$', example: '1712 345678' },
  { code: '+52', name: 'Mexico', flag: '🇲🇽', iso: 'MX', digits: 10, pattern: '^\\d{10}$', example: '55 1234 5678' },
  { code: '+41', name: 'Switzerland', flag: '🇨🇭', iso: 'CH', digits: 9, pattern: '^7[5-9]\\d{7}$', example: '79 123 45 67' },
  { code: '+31', name: 'Netherlands', flag: '🇳🇱', iso: 'NL', digits: 9, pattern: '^6\\d{8}$', example: '6 12345678' },
  { code: '+46', name: 'Sweden', flag: '🇸🇪', iso: 'SE', digits: 9, pattern: '^7[02369]\\d{7}$', example: '70 123 45 67' },
  { code: '+47', name: 'Norway', flag: '🇳🇴', iso: 'NO', digits: 8, pattern: '^[49]\\d{7}$', example: '412 34 567' },
  { code: '+64', name: 'New Zealand', flag: '🇳🇿', iso: 'NZ', digits: 9, pattern: '^2\\d{7,9}$', example: '21 123 4567' },
  { code: '+60', name: 'Malaysia', flag: '🇲🇾', iso: 'MY', digits: 10, pattern: '^1\\d{8,9}$', example: '12 345 6789' },
  { code: '+66', name: 'Thailand', flag: '🇹🇭', iso: 'TH', digits: 9, pattern: '^[689]\\d{8}$', example: '81 234 5678' },
  { code: '+84', name: 'Vietnam', flag: '🇻🇳', iso: 'VN', digits: 9, pattern: '^[35789]\\d{8}$', example: '91 234 5678' },
  { code: '+82', name: 'South Korea', flag: '🇰🇷', iso: 'KR', digits: 10, pattern: '^1[016-9]\\d{7,8}$', example: '10 1234 5678' },
  { code: '+90', name: 'Turkey', flag: '🇹🇷', iso: 'TR', digits: 10, pattern: '^5\\d{9}$', example: '532 123 4567' },
  { code: '+48', name: 'Poland', flag: '🇵🇱', iso: 'PL', digits: 9, pattern: '^[4-8]\\d{8}$', example: '512 345 678' },
  { code: '+351', name: 'Portugal', flag: '🇵🇹', iso: 'PT', digits: 9, pattern: '^9[1236]\\d{7}$', example: '912 345 678' },
  { code: '+353', name: 'Ireland', flag: '🇮🇪', iso: 'IE', digits: 9, pattern: '^8[3-9]\\d{7}$', example: '87 123 4567' },
  { code: '+32', name: 'Belgium', flag: '🇧🇪', iso: 'BE', digits: 9, pattern: '^4[5-9]\\d{7}$', example: '470 12 34 56' },
  { code: '+43', name: 'Austria', flag: '🇦🇹', iso: 'AT', digits: 10, pattern: '^6\\d{9}$', example: '664 1234567' },
  { code: '+30', name: 'Greece', flag: '🇬🇷', iso: 'GR', digits: 10, pattern: '^69\\d{8}$', example: '691 234 5678' },
  { code: '+45', name: 'Denmark', flag: '🇩🇰', iso: 'DK', digits: 8, pattern: '^[2-9]\\d{7}$', example: '20 12 34 56' },
  { code: '+358', name: 'Finland', flag: '🇫🇮', iso: 'FI', digits: 9, pattern: '^4\\d{8}$', example: '40 1234567' },
  { code: '+420', name: 'Czech Republic', flag: '🇨🇿', iso: 'CZ', digits: 9, pattern: '^[67]\\d{8}$', example: '601 123 456' },
  { code: '+36', name: 'Hungary', flag: '🇭🇺', iso: 'HU', digits: 9, pattern: '^[237]0\\d{7}$', example: '20 123 4567' },
  { code: '+40', name: 'Romania', flag: '🇷🇴', iso: 'RO', digits: 9, pattern: '^7\\d{8}$', example: '712 345 678' },
  { code: '+380', name: 'Ukraine', flag: '🇺🇦', iso: 'UA', digits: 9, pattern: '^[3569]\\d{8}$', example: '50 123 4567' },
  { code: '+974', name: 'Qatar', flag: '🇶🇦', iso: 'QA', digits: 8, pattern: '^[3567]\\d{7}$', example: '3312 3456' },
  { code: '+965', name: 'Kuwait', flag: '🇰🇼', iso: 'KW', digits: 8, pattern: '^[569]\\d{7}$', example: '5123 4567' },
  { code: '+968', name: 'Oman', flag: '🇴🇲', iso: 'OM', digits: 8, pattern: '^[79]\\d{7}$', example: '9123 4567' },
  { code: '+973', name: 'Bahrain', flag: '🇧🇭', iso: 'BH', digits: 8, pattern: '^[36]\\d{7}$', example: '3912 3456' },
  { code: '+20', name: 'Egypt', flag: '🇪🇬', iso: 'EG', digits: 10, pattern: '^1[0125]\\d{8}$', example: '100 123 4567' },
  { code: '+212', name: 'Morocco', flag: '🇲🇦', iso: 'MA', digits: 9, pattern: '^[67]\\d{8}$', example: '612 345 678' },
  { code: '+254', name: 'Kenya', flag: '🇰🇪', iso: 'KE', digits: 9, pattern: '^[71]\\d{8}$', example: '712 345 678' },
  { code: '+233', name: 'Ghana', flag: '🇬🇭', iso: 'GH', digits: 9, pattern: '^[25]\\d{8}$', example: '24 123 4567' },
  { code: '+94', name: 'Sri Lanka', flag: '🇱🇰', iso: 'LK', digits: 9, pattern: '^7[0-8]\\d{7}$', example: '77 123 4567' },
  { code: '+977', name: 'Nepal', flag: '🇳🇵', iso: 'NP', digits: 10, pattern: '^9[78]\\d{8}$', example: '9841 234567' },
  { code: '+54', name: 'Argentina', flag: '🇦🇷', iso: 'AR', digits: 10, pattern: '^9?\\d{10}$', example: '11 1234 5678' },
  { code: '+57', name: 'Colombia', flag: '🇨🇴', iso: 'CO', digits: 10, pattern: '^3\\d{9}$', example: '300 123 4567' },
  { code: '+56', name: 'Chile', flag: '🇨🇱', iso: 'CL', digits: 9, pattern: '^9\\d{8}$', example: '9 1234 5678' },
  { code: '+51', name: 'Peru', flag: '🇵🇪', iso: 'PE', digits: 9, pattern: '^9\\d{8}$', example: '912 345 678' },
  { code: '+58', name: 'Venezuela', flag: '🇻🇪', iso: 'VE', digits: 10, pattern: '^4\\d{9}$', example: '412 123 4567' },
  { code: '+593', name: 'Ecuador', flag: '🇪🇨', iso: 'EC', digits: 9, pattern: '^9\\d{8}$', example: '99 123 4567' },
  // All remaining countries in alphabetical order
  { code: '+93', name: 'Afghanistan', flag: '🇦🇫', iso: 'AF', example: '70 123 4567' },
  { code: '+355', name: 'Albania', flag: '🇦🇱', iso: 'AL', example: '69 123 4567' },
  { code: '+213', name: 'Algeria', flag: '🇩🇿', iso: 'DZ', example: '551 23 45 67' },
  { code: '+376', name: 'Andorra', flag: '🇦🇩', iso: 'AD', example: '312 345' },
  { code: '+244', name: 'Angola', flag: '🇦🇴', iso: 'AO', example: '923 123 456' },
  { code: '+1264', name: 'Anguilla', flag: '🇦🇮', iso: 'AI', example: '264 235 1234' },
  { code: '+1268', name: 'Antigua and Barbuda', flag: '🇦🇬', iso: 'AG', example: '268 464 1234' },
  { code: '+374', name: 'Armenia', flag: '🇦🇲', iso: 'AM', example: '77 123456' },
  { code: '+297', name: 'Aruba', flag: '🇦🇼', iso: 'AW', example: '560 1234' },
  { code: '+994', name: 'Azerbaijan', flag: '🇦🇿', iso: 'AZ', example: '50 123 45 67' },
  { code: '+1242', name: 'Bahamas', flag: '🇧🇸', iso: 'BS', example: '242 359 1234' },
  { code: '+1246', name: 'Barbados', flag: '🇧🇧', iso: 'BB', example: '246 250 1234' },
  { code: '+375', name: 'Belarus', flag: '🇧🇾', iso: 'BY', example: '29 123 45 67' },
  { code: '+501', name: 'Belize', flag: '🇧🇿', iso: 'BZ', example: '622 1234' },
  { code: '+229', name: 'Benin', flag: '🇧🇯', iso: 'BJ', example: '97 12 34 56' },
  { code: '+1441', name: 'Bermuda', flag: '🇧🇲', iso: 'BM', example: '441 331 1234' },
  { code: '+975', name: 'Bhutan', flag: '🇧🇹', iso: 'BT', example: '17 12 34 56' },
  { code: '+591', name: 'Bolivia', flag: '🇧🇴', iso: 'BO', example: '71234567' },
  { code: '+387', name: 'Bosnia and Herzegovina', flag: '🇧🇦', iso: 'BA', example: '61 123 456' },
  { code: '+267', name: 'Botswana', flag: '🇧🇼', iso: 'BW', example: '71 123 456' },
  { code: '+673', name: 'Brunei', flag: '🇧🇳', iso: 'BN', example: '712 3456' },
  { code: '+359', name: 'Bulgaria', flag: '🇧🇬', iso: 'BG', example: '87 123 4567' },
  { code: '+226', name: 'Burkina Faso', flag: '🇧🇫', iso: 'BF', example: '70 12 34 56' },
  { code: '+257', name: 'Burundi', flag: '🇧🇮', iso: 'BI', example: '79 12 34 56' },
  { code: '+855', name: 'Cambodia', flag: '🇰🇭', iso: 'KH', example: '12 345 678' },
  { code: '+237', name: 'Cameroon', flag: '🇨🇲', iso: 'CM', example: '6 71 23 45 67' },
  { code: '+238', name: 'Cape Verde', flag: '🇨🇻', iso: 'CV', example: '991 12 34' },
  { code: '+1345', name: 'Cayman Islands', flag: '🇰🇾', iso: 'KY', example: '345 925 1234' },
  { code: '+236', name: 'Central African Republic', flag: '🇨🇫', iso: 'CF', example: '70 12 34 56' },
  { code: '+235', name: 'Chad', flag: '🇹🇩', iso: 'TD', example: '63 12 34 56' },
  { code: '+86', name: 'China', flag: '🇨🇳', iso: 'CN', digits: 11, pattern: '^1[3-9]\\d{9}$', example: '138 1234 5678' },
  { code: '+506', name: 'Costa Rica', flag: '🇨🇷', iso: 'CR', example: '8312 3456' },
  { code: '+385', name: 'Croatia', flag: '🇭🇷', iso: 'HR', example: '91 123 4567' },
  { code: '+53', name: 'Cuba', flag: '🇨🇺', iso: 'CU', example: '5 123 4567' },
  { code: '+357', name: 'Cyprus', flag: '🇨🇾', iso: 'CY', example: '96 123456' },
  { code: '+253', name: 'Djibouti', flag: '🇩🇯', iso: 'DJ', example: '77 12 34 56' },
  { code: '+1767', name: 'Dominica', flag: '🇩🇲', iso: 'DM', example: '767 225 1234' },
  { code: '+1809', name: 'Dominican Republic', flag: '🇩🇴', iso: 'DO', example: '809 234 5678' },
  { code: '+503', name: 'El Salvador', flag: '🇸🇻', iso: 'SV', example: '7012 3456' },
  { code: '+240', name: 'Equatorial Guinea', flag: '🇬🇶', iso: 'GQ', example: '222 12 34 56' },
  { code: '+372', name: 'Estonia', flag: '🇪🇪', iso: 'EE', example: '5123 4567' },
  { code: '+251', name: 'Ethiopia', flag: '🇪🇹', iso: 'ET', example: '91 123 4567' },
  { code: '+679', name: 'Fiji', flag: '🇫🇯', iso: 'FJ', example: '701 2345' },
  { code: '+241', name: 'Gabon', flag: '🇬🇦', iso: 'GA', example: '06 12 34 56' },
  { code: '+220', name: 'Gambia', flag: '🇬🇲', iso: 'GM', example: '701 2345' },
  { code: '+995', name: 'Georgia', flag: '🇬🇪', iso: 'GE', example: '555 12 34 56' },
  { code: '+502', name: 'Guatemala', flag: '🇬🇹', iso: 'GT', example: '5123 4567' },
  { code: '+224', name: 'Guinea', flag: '🇬🇳', iso: 'GN', example: '621 12 34 56' },
  { code: '+592', name: 'Guyana', flag: '🇬🇾', iso: 'GY', example: '621 1234' },
  { code: '+509', name: 'Haiti', flag: '🇭🇹', iso: 'HT', example: '3412 3456' },
  { code: '+504', name: 'Honduras', flag: '🇭🇳', iso: 'HN', example: '9123 4567' },
  { code: '+852', name: 'Hong Kong', flag: '🇭🇰', iso: 'HK', digits: 8, pattern: '^[569]\\d{7}$', example: '9123 4567' },
  { code: '+354', name: 'Iceland', flag: '🇮🇸', iso: 'IS', example: '612 3456' },
  { code: '+98', name: 'Iran', flag: '🇮🇷', iso: 'IR', example: '912 345 6789' },
  { code: '+964', name: 'Iraq', flag: '🇮🇶', iso: 'IQ', example: '790 123 4567' },
  { code: '+972', name: 'Israel', flag: '🇮🇱', iso: 'IL', digits: 9, pattern: '^5\\d{8}$', example: '50 123 4567' },
  { code: '+1876', name: 'Jamaica', flag: '🇯🇲', iso: 'JM', example: '876 210 1234' },
  { code: '+962', name: 'Jordan', flag: '🇯🇴', iso: 'JO', example: '7 9012 3456' },
  { code: '+7', name: 'Kazakhstan', flag: '🇰🇿', iso: 'KZ', example: '701 123 4567' },
  { code: '+996', name: 'Kyrgyzstan', flag: '🇰🇬', iso: 'KG', example: '700 123 456' },
  { code: '+856', name: 'Laos', flag: '🇱🇦', iso: 'LA', example: '20 23 123 456' },
  { code: '+371', name: 'Latvia', flag: '🇱🇻', iso: 'LV', example: '21 234 567' },
  { code: '+961', name: 'Lebanon', flag: '🇱🇧', iso: 'LB', example: '70 123 456' },
  { code: '+218', name: 'Libya', flag: '🇱🇾', iso: 'LY', example: '91 123 4567' },
  { code: '+370', name: 'Lithuania', flag: '🇱🇹', iso: 'LT', example: '612 34567' },
  { code: '+352', name: 'Luxembourg', flag: '🇱🇺', iso: 'LU', example: '621 123 456' },
  { code: '+853', name: 'Macau', flag: '🇲🇴', iso: 'MO', example: '6612 3456' },
  { code: '+261', name: 'Madagascar', flag: '🇲🇬', iso: 'MG', example: '32 12 345 67' },
  { code: '+960', name: 'Maldives', flag: '🇲🇻', iso: 'MV', example: '771 2345' },
  { code: '+356', name: 'Malta', flag: '🇲🇹', iso: 'MT', example: '9912 3456' },
  { code: '+230', name: 'Mauritius', flag: '🇲🇺', iso: 'MU', example: '5251 2345' },
  { code: '+373', name: 'Moldova', flag: '🇲🇩', iso: 'MD', example: '681 23 456' },
  { code: '+377', name: 'Monaco', flag: '🇲🇨', iso: 'MC', example: '6 12 34 56 78' },
  { code: '+976', name: 'Mongolia', flag: '🇲🇳', iso: 'MN', example: '8812 3456' },
  { code: '+382', name: 'Montenegro', flag: '🇲🇪', iso: 'ME', example: '67 123 456' },
  { code: '+95', name: 'Myanmar', flag: '🇲🇲', iso: 'MM', example: '9 251 234 567' },
  { code: '+264', name: 'Namibia', flag: '🇳🇦', iso: 'NA', example: '81 123 4567' },
  { code: '+505', name: 'Nicaragua', flag: '🇳🇮', iso: 'NI', example: '8123 4567' },
  { code: '+389', name: 'North Macedonia', flag: '🇲🇰', iso: 'MK', example: '70 123 456' },
  { code: '+507', name: 'Panama', flag: '🇵🇦', iso: 'PA', example: '6123 4567' },
  { code: '+595', name: 'Paraguay', flag: '🇵🇾', iso: 'PY', example: '981 123 456' },
  { code: '+381', name: 'Serbia', flag: '🇷🇸', iso: 'RS', example: '60 123 4567' },
  { code: '+421', name: 'Slovakia', flag: '🇸🇰', iso: 'SK', example: '912 345 678' },
  { code: '+386', name: 'Slovenia', flag: '🇸🇮', iso: 'SI', example: '41 123 456' },
  { code: '+886', name: 'Taiwan', flag: '🇹🇼', iso: 'TW', digits: 9, pattern: '^9\\d{8}$', example: '912 345 678' },
  { code: '+216', name: 'Tunisia', flag: '🇹🇳', iso: 'TN', example: '98 123 456' },
  { code: '+598', name: 'Uruguay', flag: '🇺🇾', iso: 'UY', example: '99 123 456' },
  { code: '+998', name: 'Uzbekistan', flag: '🇺🇿', iso: 'UZ', example: '90 123 45 67' },
  { code: '+260', name: 'Zambia', flag: '🇿🇲', iso: 'ZM', example: '97 1234567' },
  { code: '+263', name: 'Zimbabwe', flag: '🇿🇼', iso: 'ZW', example: '77 123 4567' }
];

export function validatePhoneNumber(rawNumber: string, country: CountryInfo): {
  isValid: boolean;
  message: string;
  cleaned: string;
} {
  const cleaned = rawNumber.replace(/\D/g, '');

  if (!cleaned) {
    return {
      isValid: false,
      message: 'Mobile number is required',
      cleaned: ''
    };
  }

  // Exact digits check if defined
  if (country.digits) {
    if (cleaned.length < country.digits) {
      return {
        isValid: false,
        message: `${country.name} numbers require ${country.digits} digits (currently ${cleaned.length})`,
        cleaned
      };
    }
    if (cleaned.length > country.digits) {
      return {
        isValid: false,
        message: `${country.name} numbers cannot exceed ${country.digits} digits (currently ${cleaned.length})`,
        cleaned
      };
    }
  }

  // Regex pattern check if defined
  if (country.pattern) {
    const reg = new RegExp(country.pattern);
    if (!reg.test(cleaned)) {
      if (country.code === '+91') {
        return {
          isValid: false,
          message: 'Indian mobile numbers must start with 6, 7, 8, or 9',
          cleaned
        };
      }
      return {
        isValid: false,
        message: `Please enter a valid ${country.name} mobile format (e.g. ${country.example})`,
        cleaned
      };
    }
  }

  // Global ITU-T fallback: 7 to 15 digits
  if (cleaned.length < 7) {
    return {
      isValid: false,
      message: 'Phone number is too short (min 7 digits)',
      cleaned
    };
  }
  if (cleaned.length > 15) {
    return {
      isValid: false,
      message: 'Phone number is too long (max 15 digits)',
      cleaned
    };
  }

  return {
    isValid: true,
    message: 'Valid phone number',
    cleaned
  };
}
