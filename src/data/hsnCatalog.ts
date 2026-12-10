export interface HsnEntry {
  hsn: string;
  description: string;
  gstRate: number;
  unit: string;
  category: string;
}

export const HSN_CATALOG: HsnEntry[] = [
  // CCTV & Security (matches Demo Invoice #1)
  { hsn: '8521', description: 'DVR / NVR Video Recorder', gstRate: 18, unit: 'Nos', category: 'Security & CCTV' },
  { hsn: '8525', description: 'CCTV Camera (HD / IP)', gstRate: 18, unit: 'Nos', category: 'Security & CCTV' },
  { hsn: '8471', description: 'Hard Disk Drive (HDD / SSD)', gstRate: 18, unit: 'Nos', category: 'Electronics & IT' },
  { hsn: '8504', description: 'SMPS / Power Supply 8CH / 12V', gstRate: 18, unit: 'Nos', category: 'Security & CCTV' },
  { hsn: '8544', description: 'Coaxial / CAT6 / CCTV Cable', gstRate: 18, unit: 'Roll', category: 'Electricals' },
  { hsn: '8536', description: 'Video Balun / DC Connector / Box', gstRate: 18, unit: 'Set', category: 'Security & CCTV' },

  // Electronics & Mobile
  { hsn: '8517', description: 'Mobile Phone / Smartphone', gstRate: 18, unit: 'Nos', category: 'Electronics & IT' },
  { hsn: '8471', description: 'Laptop / Desktop Computer', gstRate: 18, unit: 'Nos', category: 'Electronics & IT' },
  { hsn: '8528', description: 'LED Monitor / Television', gstRate: 18, unit: 'Nos', category: 'Electronics & IT' },
  { hsn: '8443', description: 'Printer / Toner Cartridge', gstRate: 18, unit: 'Nos', category: 'Electronics & IT' },

  // Electrical & Hardware
  { hsn: '8539', description: 'LED Bulb / Tube Light', gstRate: 12, unit: 'Pcs', category: 'Electricals' },
  { hsn: '8414', description: 'Ceiling / Exhaust Fan', gstRate: 18, unit: 'Nos', category: 'Electricals' },
  { hsn: '8536', description: 'Switches, Sockets & MCB', gstRate: 18, unit: 'Pcs', category: 'Electricals' },
  { hsn: '7318', description: 'Screws, Bolts, Fasteners', gstRate: 18, unit: 'Kg', category: 'Hardware' },
  { hsn: '3208', description: 'Paints & Varnishes', gstRate: 28, unit: 'Ltr', category: 'Hardware' },
  { hsn: '2523', description: 'Cement', gstRate: 28, unit: 'Bag', category: 'Construction' },

  // Stationery & Office
  { hsn: '4820', description: 'Notebooks & Registers', gstRate: 12, unit: 'Pcs', category: 'Stationery' },
  { hsn: '4802', description: 'A4 Printing Paper', gstRate: 12, unit: 'Ream', category: 'Stationery' },
  { hsn: '9608', description: 'Ball Pens & Markers', gstRate: 18, unit: 'Box', category: 'Stationery' },

  // Apparel & Textiles
  { hsn: '6205', description: 'Readymade Garments (<= ₹1000)', gstRate: 5, unit: 'Pcs', category: 'Apparel' },
  { hsn: '6205', description: 'Readymade Garments (> ₹1000)', gstRate: 12, unit: 'Pcs', category: 'Apparel' },
  { hsn: '6403', description: 'Footwear (<= ₹1000)', gstRate: 12, unit: 'Pair', category: 'Apparel' },

  // Grocery & Food
  { hsn: '1006', description: 'Rice / Wheat (Unbranded)', gstRate: 0, unit: 'Kg', category: 'Grocery' },
  { hsn: '1006', description: 'Rice / Wheat (Pre-packaged)', gstRate: 5, unit: 'Kg', category: 'Grocery' },
  { hsn: '1507', description: 'Edible Cooking Oil', gstRate: 5, unit: 'Ltr', category: 'Grocery' },
  { hsn: '0902', description: 'Tea / Coffee', gstRate: 5, unit: 'Kg', category: 'Grocery' },

  // Services (SAC)
  { hsn: '9954', description: 'Installation & Commissioning Service', gstRate: 18, unit: 'Job', category: 'Services (SAC)' },
  { hsn: '9987', description: 'Repair & Maintenance Service', gstRate: 18, unit: 'Job', category: 'Services (SAC)' },
  { hsn: '9965', description: 'Freight / Delivery Charges', gstRate: 18, unit: 'Job', category: 'Services (SAC)' },
];

export const GST_SLABS = [0, 5, 12, 18, 28];
