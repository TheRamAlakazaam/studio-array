import apprenticeShipProgram6002 from '../assets/images/Apprentice-Ship-Program-6002.jpg';
import apprenticeShipProgram6009 from '../assets/images/Apprentice-Ship-Program-6009.jpg';
import apprenticeShipProgram6012 from '../assets/images/Apprentice-Ship-Program-6012.jpg';
import apprenticeShipProgram6020 from '../assets/images/Apprentice-Ship-Program-6020.jpg';
import apprenticeShipProgram6024 from '../assets/images/Apprentice-Ship-Program-6024.jpg';
import apprenticeShipProgram6028 from '../assets/images/Apprentice-Ship-Program-6028.jpg';
import apprenticeShipProgram6032 from '../assets/images/Apprentice-Ship-Program-6032.jpg';
import apprenticeShipProgram6035 from '../assets/images/Apprentice-Ship-Program-6035.jpg';
import apprenticeShipProgram6043 from '../assets/images/Apprentice-Ship-Program-6043.jpg';
import apprenticeShipProgram6055 from '../assets/images/Apprentice-Ship-Program-6055.jpg';
import apprenticeShipProgram6060 from '../assets/images/Apprentice-Ship-Program-6060.jpg';
import apprenticeShipProgram6064 from '../assets/images/Apprentice-Ship-Program-6064.jpg';
import apprenticeShipProgram6070 from '../assets/images/Apprentice-Ship-Program-6070.jpg';
import apprenticeShipProgram6082 from '../assets/images/Apprentice-Ship-Program-6082.jpg';
import apprenticeShipProgram6101 from '../assets/images/Apprentice-Ship-Program-6101.jpg';
import photoMay16 from '../assets/images/Photo May 16 2026, 7 46 12 PM.jpg';
import photoMay17 from '../assets/images/Photo May 17 2026, 7 35 10 PM.jpg';
import photoMay19 from '../assets/images/Photo May 19 2026, 9 12 11 PM.jpg';

export const mediaLibrary = {
  'apprentice-ship-program-6002': apprenticeShipProgram6002,
  'apprentice-ship-program-6009': apprenticeShipProgram6009,
  'apprentice-ship-program-6012': apprenticeShipProgram6012,
  'apprentice-ship-program-6020': apprenticeShipProgram6020,
  'apprentice-ship-program-6024': apprenticeShipProgram6024,
  'apprentice-ship-program-6028': apprenticeShipProgram6028,
  'apprentice-ship-program-6032': apprenticeShipProgram6032,
  'apprentice-ship-program-6035': apprenticeShipProgram6035,
  'apprentice-ship-program-6043': apprenticeShipProgram6043,
  'apprentice-ship-program-6055': apprenticeShipProgram6055,
  'apprentice-ship-program-6060': apprenticeShipProgram6060,
  'apprentice-ship-program-6064': apprenticeShipProgram6064,
  'apprentice-ship-program-6070': apprenticeShipProgram6070,
  'apprentice-ship-program-6082': apprenticeShipProgram6082,
  'apprentice-ship-program-6101': apprenticeShipProgram6101,
  'photo-may-16-2026-746pm': photoMay16,
  'photo-may-17-2026-735pm': photoMay17,
  'photo-may-19-2026-912pm': photoMay19,
} as const;

export type MediaKey = keyof typeof mediaLibrary;

export const placeholderImages = Object.values(mediaLibrary);
