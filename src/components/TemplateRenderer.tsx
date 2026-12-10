import React from 'react';
import type { TemplateId } from '../types/invoice';
import {
  ClassicBoxedTemplate,
  type InvoiceTemplateProps,
} from './templates/ClassicBoxedTemplate';
import { ModernMinimalTemplate } from './templates/ModernMinimalTemplate';
import { RetailBillbookTemplate } from './templates/RetailBillbookTemplate';
import { CompactGstTemplate } from './templates/CompactGstTemplate';

export const TEMPLATE_OPTIONS: {
  id: TemplateId;
  name: string;
  description: string;
}[] = [
  {
    id: 'classic-boxed',
    name: 'Classic Boxed GST',
    description: 'Traditional bordered grid layout (like Vyapar / Tally)',
  },
  {
    id: 'modern-minimal',
    name: 'Modern Minimalist',
    description: 'Clean indigo header with card-based party & bank blocks',
  },
  {
    id: 'retail-billbook',
    name: 'Retail Bill-Book',
    description: 'Double-bordered serif stationery cash/tax memo style',
  },
  {
    id: 'compact-gst',
    name: 'Bold Dark Header',
    description: 'High-contrast charcoal header with clean bordered table',
  },
];

interface TemplateRendererProps extends InvoiceTemplateProps {
  templateId: TemplateId;
}

export const TemplateRenderer: React.FC<TemplateRendererProps> = ({
  templateId,
  ...props
}) => {
  switch (templateId) {
    case 'modern-minimal':
      return <ModernMinimalTemplate {...props} />;
    case 'retail-billbook':
      return <RetailBillbookTemplate {...props} />;
    case 'compact-gst':
      return <CompactGstTemplate {...props} />;
    case 'classic-boxed':
    default:
      return <ClassicBoxedTemplate {...props} />;
  }
};
