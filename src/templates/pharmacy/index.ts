import type { ComponentType } from 'react';
import type { TemplateId } from '../../shared/config.js';
import type { TemplateProps } from '../../types/index.js';
import { ClassicProfessionalTemplate } from './classic-professional/ClassicProfessionalTemplate.js';
import { MinimalBlueTemplate } from './minimal-blue/MinimalBlueTemplate.js';
import { ModernClinicalTemplate } from './modern-clinical/ModernClinicalTemplate.js';
import { PremiumPharmacyTemplate } from './premium-pharmacy/PremiumPharmacyTemplate.js';
import { GreenHealthcareTemplate } from './green-healthcare/GreenHealthcareTemplate.js';
import { LocalMedicalStoreTemplate } from './local-medical-store/LocalMedicalStoreTemplate.js';
import { MobileFirstTemplate } from './mobile-first/MobileFirstTemplate.js';
import { DarkModernTemplate } from './dark-modern/DarkModernTemplate.js';
import { AyurvedaWellnessTemplate } from './ayurveda-wellness/AyurvedaWellnessTemplate.js';
import { CorporateHealthcareTemplate } from './corporate-healthcare/CorporateHealthcareTemplate.js';

export const TEMPLATE_REGISTRY: Record<TemplateId, ComponentType<TemplateProps>> = {
  'classic-professional': ClassicProfessionalTemplate,
  'minimal-blue': MinimalBlueTemplate,
  'modern-clinical': ModernClinicalTemplate,
  'premium-pharmacy': PremiumPharmacyTemplate,
  'green-healthcare': GreenHealthcareTemplate,
  'local-medical-store': LocalMedicalStoreTemplate,
  'mobile-first': MobileFirstTemplate,
  'dark-modern': DarkModernTemplate,
  'ayurveda-wellness': AyurvedaWellnessTemplate,
  'corporate-healthcare': CorporateHealthcareTemplate,
};
