// Parameter helpers
// n(): numeric parameter with reference range (optional female-specific range)
// t(): qualitative / text parameter with expected normal value
const n = (name, unit, low, high, lowF, highF) => ({
  name, unit, type: 'numeric', low, high,
  ...(lowF !== undefined ? { lowF, highF } : {}),
})
const t = (name, normal, unit = '') => ({ name, unit, type: 'text', normal })

export const CATEGORIES = [
  'Haematology', 'Biochemistry', 'Hormones', 'Vitamins', 'Immunology',
  'Serology', 'Clinical Pathology', 'Microbiology', 'Coagulation', 'Cardiac',
]

export const SAMPLE_TYPES = ['Blood', 'Serum', 'Plasma', 'Whole Blood (EDTA)', 'Urine', 'Stool', 'Swab', 'Sputum']
export const CONTAINERS = ['Lavender (EDTA)', 'Red / Gold (SST)', 'Grey (Fluoride)', 'Blue (Citrate)', 'Sterile Container', 'Urine Container']

const base = (o) => ({ discount: 0, active: true, description: '', ...o })

// Master catalog owned by the Main Lab
export const MAIN_TESTS = [
  base({ id: 't1', code: 'CBC', name: 'Complete Blood Count (CBC)', category: 'Haematology', sampleType: 'Whole Blood (EDTA)', container: 'Lavender (EDTA)', fasting: false, tat: '6 hours', price: 350, method: 'Automated Cell Counter',
    parameters: [n('Haemoglobin', 'g/dL', 13, 17, 12, 15), n('Total RBC Count', 'mill/cumm', 4.5, 5.5, 3.8, 4.8), n('Total WBC Count', '/cumm', 4000, 11000), n('Platelet Count', '/cumm', 150000, 410000), n('PCV / Haematocrit', '%', 40, 50, 36, 46), n('MCV', 'fL', 83, 101), n('MCH', 'pg', 27, 32), n('MCHC', 'g/dL', 31.5, 34.5), n('Neutrophils', '%', 40, 80), n('Lymphocytes', '%', 20, 40)] }),
  base({ id: 't2', code: 'ESR', name: 'Erythrocyte Sedimentation Rate (ESR)', category: 'Haematology', sampleType: 'Whole Blood (EDTA)', container: 'Lavender (EDTA)', fasting: false, tat: '4 hours', price: 120, method: 'Westergren',
    parameters: [n('ESR', 'mm/hr', 0, 15, 0, 20)] }),
  base({ id: 't3', code: 'BGRH', name: 'Blood Group & Rh Typing', category: 'Haematology', sampleType: 'Whole Blood (EDTA)', container: 'Lavender (EDTA)', fasting: false, tat: '4 hours', price: 150, method: 'Slide / Tube Agglutination',
    parameters: [t('ABO Group', '—'), t('Rh Factor', '—')] }),
  base({ id: 't4', code: 'FBS', name: 'Fasting Blood Sugar (FBS)', category: 'Biochemistry', sampleType: 'Plasma', container: 'Grey (Fluoride)', fasting: true, tat: '4 hours', price: 80, method: 'Hexokinase',
    parameters: [n('Glucose, Fasting', 'mg/dL', 70, 100)] }),
  base({ id: 't5', code: 'PPBS', name: 'Post Prandial Blood Sugar (PPBS)', category: 'Biochemistry', sampleType: 'Plasma', container: 'Grey (Fluoride)', fasting: false, tat: '4 hours', price: 80, method: 'Hexokinase',
    parameters: [n('Glucose, Post Prandial', 'mg/dL', 70, 140)] }),
  base({ id: 't6', code: 'HBA1C', name: 'Glycosylated Haemoglobin (HbA1c)', category: 'Biochemistry', sampleType: 'Whole Blood (EDTA)', container: 'Lavender (EDTA)', fasting: false, tat: '12 hours', price: 450, method: 'HPLC',
    parameters: [n('HbA1c', '%', 4, 5.6), n('Estimated Average Glucose', 'mg/dL', 68, 114)] }),
  base({ id: 't7', code: 'LIPID', name: 'Lipid Profile', category: 'Biochemistry', sampleType: 'Serum', container: 'Red / Gold (SST)', fasting: true, tat: '8 hours', price: 600, method: 'Enzymatic',
    parameters: [n('Total Cholesterol', 'mg/dL', 0, 200), n('Triglycerides', 'mg/dL', 0, 150), n('HDL Cholesterol', 'mg/dL', 40, 60), n('LDL Cholesterol', 'mg/dL', 0, 100), n('VLDL Cholesterol', 'mg/dL', 5, 40)] }),
  base({ id: 't8', code: 'LFT', name: 'Liver Function Test (LFT)', category: 'Biochemistry', sampleType: 'Serum', container: 'Red / Gold (SST)', fasting: false, tat: '8 hours', price: 650, method: 'Spectrophotometry',
    parameters: [n('Bilirubin Total', 'mg/dL', 0.3, 1.2), n('Bilirubin Direct', 'mg/dL', 0, 0.3), n('SGOT (AST)', 'U/L', 0, 40), n('SGPT (ALT)', 'U/L', 0, 41), n('Alkaline Phosphatase', 'U/L', 44, 147), n('Total Protein', 'g/dL', 6.4, 8.3), n('Albumin', 'g/dL', 3.5, 5.2)] }),
  base({ id: 't9', code: 'KFT', name: 'Kidney Function Test (KFT)', category: 'Biochemistry', sampleType: 'Serum', container: 'Red / Gold (SST)', fasting: false, tat: '8 hours', price: 600, method: 'Spectrophotometry / ISE',
    parameters: [n('Blood Urea', 'mg/dL', 17, 43), n('Serum Creatinine', 'mg/dL', 0.7, 1.3, 0.6, 1.1), n('Uric Acid', 'mg/dL', 3.5, 7.2, 2.6, 6), n('Sodium', 'mmol/L', 136, 145), n('Potassium', 'mmol/L', 3.5, 5.1), n('Chloride', 'mmol/L', 98, 107)] }),
  base({ id: 't10', code: 'CA', name: 'Serum Calcium', category: 'Biochemistry', sampleType: 'Serum', container: 'Red / Gold (SST)', fasting: false, tat: '6 hours', price: 200, method: 'Arsenazo III',
    parameters: [n('Calcium', 'mg/dL', 8.6, 10.3)] }),
  base({ id: 't11', code: 'IRON', name: 'Iron Studies', category: 'Biochemistry', sampleType: 'Serum', container: 'Red / Gold (SST)', fasting: true, tat: '24 hours', price: 900, method: 'Colorimetric / CLIA',
    parameters: [n('Serum Iron', 'µg/dL', 65, 175, 50, 170), n('TIBC', 'µg/dL', 250, 450), n('Ferritin', 'ng/mL', 30, 400, 13, 150)] }),
  base({ id: 't12', code: 'AMYL', name: 'Amylase & Lipase', category: 'Biochemistry', sampleType: 'Serum', container: 'Red / Gold (SST)', fasting: false, tat: '8 hours', price: 700, method: 'Enzymatic',
    parameters: [n('Amylase', 'U/L', 28, 100), n('Lipase', 'U/L', 13, 60)] }),
  base({ id: 't13', code: 'TFT', name: 'Thyroid Profile (T3, T4, TSH)', category: 'Hormones', sampleType: 'Serum', container: 'Red / Gold (SST)', fasting: false, tat: '12 hours', price: 550, method: 'CLIA',
    parameters: [n('Total T3', 'ng/mL', 0.8, 2), n('Total T4', 'µg/dL', 5.1, 14.1), n('TSH', 'µIU/mL', 0.27, 4.2)] }),
  base({ id: 't14', code: 'TSH', name: 'TSH (Ultrasensitive)', category: 'Hormones', sampleType: 'Serum', container: 'Red / Gold (SST)', fasting: false, tat: '12 hours', price: 300, method: 'CLIA',
    parameters: [n('TSH', 'µIU/mL', 0.27, 4.2)] }),
  base({ id: 't15', code: 'PSA', name: 'Prostate Specific Antigen (PSA), Total', category: 'Hormones', sampleType: 'Serum', container: 'Red / Gold (SST)', fasting: false, tat: '24 hours', price: 800, method: 'CLIA',
    parameters: [n('PSA Total', 'ng/mL', 0, 4)] }),
  base({ id: 't16', code: 'BHCG', name: 'Beta HCG', category: 'Hormones', sampleType: 'Serum', container: 'Red / Gold (SST)', fasting: false, tat: '12 hours', price: 750, method: 'CLIA',
    parameters: [n('Beta HCG', 'mIU/mL', 0, 5)] }),
  base({ id: 't17', code: 'VITD', name: 'Vitamin D (25-OH)', category: 'Vitamins', sampleType: 'Serum', container: 'Red / Gold (SST)', fasting: false, tat: '24 hours', price: 1200, method: 'CLIA',
    parameters: [n('25-OH Vitamin D', 'ng/mL', 30, 100)] }),
  base({ id: 't18', code: 'VITB12', name: 'Vitamin B12', category: 'Vitamins', sampleType: 'Serum', container: 'Red / Gold (SST)', fasting: false, tat: '24 hours', price: 1000, method: 'CLIA',
    parameters: [n('Vitamin B12', 'pg/mL', 211, 911)] }),
  base({ id: 't19', code: 'CRP', name: 'C-Reactive Protein (CRP), Quantitative', category: 'Immunology', sampleType: 'Serum', container: 'Red / Gold (SST)', fasting: false, tat: '6 hours', price: 450, method: 'Immunoturbidimetry',
    parameters: [n('CRP', 'mg/L', 0, 6)] }),
  base({ id: 't20', code: 'RA', name: 'Rheumatoid Factor (RA), Quantitative', category: 'Immunology', sampleType: 'Serum', container: 'Red / Gold (SST)', fasting: false, tat: '8 hours', price: 450, method: 'Immunoturbidimetry',
    parameters: [n('RA Factor', 'IU/mL', 0, 14)] }),
  base({ id: 't21', code: 'WIDAL', name: 'Widal Test (Slide)', category: 'Serology', sampleType: 'Serum', container: 'Red / Gold (SST)', fasting: false, tat: '6 hours', price: 200, method: 'Slide Agglutination',
    parameters: [t('S. Typhi O', 'Non-reactive'), t('S. Typhi H', 'Non-reactive'), t('S. Paratyphi AH', 'Non-reactive'), t('S. Paratyphi BH', 'Non-reactive')] }),
  base({ id: 't22', code: 'DENG', name: 'Dengue NS1 Antigen', category: 'Serology', sampleType: 'Serum', container: 'Red / Gold (SST)', fasting: false, tat: '6 hours', price: 600, method: 'Rapid Card / ELISA',
    parameters: [t('Dengue NS1 Antigen', 'Negative')] }),
  base({ id: 't23', code: 'MAL', name: 'Malaria Antigen (Pf / Pv)', category: 'Serology', sampleType: 'Whole Blood (EDTA)', container: 'Lavender (EDTA)', fasting: false, tat: '4 hours', price: 400, method: 'Rapid Card',
    parameters: [t('P. falciparum', 'Negative'), t('P. vivax', 'Negative')] }),
  base({ id: 't24', code: 'HBSAG', name: 'HBsAg (Hepatitis B Surface Antigen)', category: 'Serology', sampleType: 'Serum', container: 'Red / Gold (SST)', fasting: false, tat: '8 hours', price: 350, method: 'CLIA',
    parameters: [t('HBsAg', 'Non-reactive')] }),
  base({ id: 't25', code: 'URINE', name: 'Urine Routine & Microscopy', category: 'Clinical Pathology', sampleType: 'Urine', container: 'Urine Container', fasting: false, tat: '4 hours', price: 150, method: 'Dipstick / Microscopy',
    parameters: [t('Colour', 'Pale Yellow'), t('Appearance', 'Clear'), n('pH', '', 4.6, 8), n('Specific Gravity', '', 1.005, 1.03), t('Protein', 'Negative'), t('Glucose', 'Negative'), n('Pus Cells', '/hpf', 0, 5), n('RBCs', '/hpf', 0, 2), n('Epithelial Cells', '/hpf', 0, 5)] }),
  base({ id: 't26', code: 'STOOL', name: 'Stool Routine Examination', category: 'Clinical Pathology', sampleType: 'Stool', container: 'Sterile Container', fasting: false, tat: '6 hours', price: 200, method: 'Microscopy',
    parameters: [t('Consistency', 'Formed'), t('Occult Blood', 'Negative'), t('Ova / Cysts', 'Not Seen'), n('Pus Cells', '/hpf', 0, 5)] }),
  base({ id: 't27', code: 'UCS', name: 'Urine Culture & Sensitivity', category: 'Microbiology', sampleType: 'Urine', container: 'Sterile Container', fasting: false, tat: '72 hours', price: 800, method: 'Culture',
    parameters: [t('Organism Isolated', 'No growth'), t('Colony Count', '< 10^3 CFU/mL')] }),
  base({ id: 't28', code: 'PTINR', name: 'Prothrombin Time (PT / INR)', category: 'Coagulation', sampleType: 'Plasma', container: 'Blue (Citrate)', fasting: false, tat: '6 hours', price: 350, method: 'Clotting Assay',
    parameters: [n('Prothrombin Time', 'sec', 11, 13.5), n('INR', '', 0.8, 1.1)] }),
  base({ id: 't29', code: 'TROP', name: 'Troponin I (High Sensitive)', category: 'Cardiac', sampleType: 'Serum', container: 'Red / Gold (SST)', fasting: false, tat: '4 hours', price: 1100, method: 'CLIA',
    parameters: [n('hs-Troponin I', 'ng/L', 0, 19)] }),
  base({ id: 't30', code: 'FHP', name: 'Full Body Health Checkup (Basic)', category: 'Biochemistry', sampleType: 'Serum', container: 'Red / Gold (SST)', fasting: true, tat: '24 hours', price: 1999, discount: 10, method: 'Multiple',
    parameters: [n('Glucose, Fasting', 'mg/dL', 70, 100), n('Total Cholesterol', 'mg/dL', 0, 200), n('Serum Creatinine', 'mg/dL', 0.7, 1.3, 0.6, 1.1), n('SGPT (ALT)', 'U/L', 0, 41), n('TSH', 'µIU/mL', 0.27, 4.2), n('Haemoglobin', 'g/dL', 13, 17, 12, 15)] }),
]
