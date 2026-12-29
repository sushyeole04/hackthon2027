export type MainTrackId = 'Cybersecurity' | 'Agritech' | 'EdTech';

export type SubTrack = {
  id: string;
  title: string;
  description: string;
};

export type MainTrack = {
  id: MainTrackId;
  label: string;
  tagline: string;
  subTracks: SubTrack[];
};

export const TRACKS: MainTrack[] = [
  {
    id: 'Cybersecurity',
    label: 'Cybersecurity',
    tagline: 'Defend systems, networks, and cryptographic infrastructure.',
    subTracks: [
      {
        id: 'Tamper Attack Prevention System',
        title: 'Tamper Attack Prevention System',
        description:
          'Build a system that detects physical and digital tampering on hardware/software systems with real-time monitoring and automated response mechanisms.',
      },
      {
        id: 'AI-Generated Phishing Detection',
        title: 'AI-Generated Phishing Detection',
        description:
          'Develop a detection framework analyzing linguistic and behavioral markers to identify AI-crafted phishing emails, texts, and websites.',
      },
      {
        id: 'Malware Behavior Classification',
        title: 'Malware Behavior Classification',
        description:
          'Create behavioral pattern analyzers to classify malware families and recommend real-time mitigations without relying purely on static signatures.',
      },
      {
        id: 'Cloud IAM Risk Visualizer',
        title: 'Cloud IAM Risk Visualizer',
        description:
          'Build automated tooling to analyze cloud access configurations, expose over-privileged accounts, and recommend security posture improvements.',
      },
      {
        id: 'Automated QBOM / Post-Quantum Readiness Framework',
        title: 'Automated QBOM / Post-Quantum Readiness Framework',
        description:
          'Build a cryptographic bill of materials (CBOM/QBOM) scanner to evaluate public-facing apps against NIST post-quantum standards.',
      },
    ],
  },
  {
    id: 'Agritech',
    label: 'Agritech',
    tagline: 'Smart farming, precision agriculture, and supply-chain tech.',
    subTracks: [
      {
        id: 'AI-Based Crop Disease & Pest Detection',
        title: 'AI-Based Crop Disease & Pest Detection',
        description:
          'Mobile computer-vision tools for farmers to snap leaf photos, diagnose blights, and recommend localized treatment offline.',
      },
      {
        id: 'Smart Irrigation & Water Optimization',
        title: 'Smart Irrigation & Water Optimization',
        description:
          'Soil-moisture and weather-driven variable rate irrigation algorithms maximizing crop yield while minimizing water consumption.',
      },
      {
        id: 'Portable Soil Health Assessment',
        title: 'Portable Soil Health Assessment',
        description:
          'Low-cost field testing hardware/software kits to evaluate macro/micro-nutrients and provide fertilizer optimization guidance.',
      },
      {
        id: 'Supply Chain Traceability & Cold Storage',
        title: 'Supply Chain Traceability & Cold Storage',
        description:
          'Blockchain and sensor-based logistics tracking from farm gate to consumer markets to reduce post-harvest spoilage.',
      },
      {
        id: 'AgriStack & Geospatial Analytics',
        title: 'AgriStack & Geospatial Analytics',
        description:
          'Integrating satellite imagery (KrishiDSS) and farmer digital IDs for automated crop acreage and risk assessment.',
      },
    ],
  },
  {
    id: 'EdTech',
    label: 'EdTech',
    tagline: 'Personalized, accessible, and verifiable learning platforms.',
    subTracks: [
      {
        id: 'Personalized Learning Gap Analyzer',
        title: 'Personalized Learning Gap Analyzer',
        description:
          'AI tool analyzing student assessment responses to map knowledge gaps to curriculum nodes and generate tailored microlessons.',
      },
      {
        id: 'AI-Driven Inclusive Assessment Tools',
        title: 'AI-Driven Inclusive Assessment Tools',
        description:
          'Adaptive evaluation interfaces tailored for students with diverse learning styles and physical accessibility requirements.',
      },
      {
        id: 'Accessible Job Application & Skill Co-pilot',
        title: 'Accessible Job Application & Skill Co-pilot',
        description:
          'AI assistants that read job descriptions, auto-fill forms, and adapt portals for visual or motor impairments.',
      },
      {
        id: 'Digital Credential Verification Platform',
        title: 'Digital Credential Verification Platform',
        description:
          'Secure, decentralized ledger solutions for verifying academic achievements and micro-credentials across institutions.',
      },
      {
        id: 'Crowdsourced Societal Challenge & Learning Hub',
        title: 'Crowdsourced Societal Challenge & Learning Hub',
        description:
          'University-industry collaboration platforms enabling students to solve real-world problems as part of their coursework.',
      },
    ],
  },
];

export const MAIN_TRACK_IDS = TRACKS.map((t) => t.id) as [MainTrackId, ...MainTrackId[]];

export function getMainTrack(id: string): MainTrack | undefined {
  return TRACKS.find((t) => t.id === id);
}

export function isValidSubTrack(mainTrackId: string, subTrackTitle: string): boolean {
  const track = getMainTrack(mainTrackId);
  if (!track) return false;
  return track.subTracks.some((st) => st.title === subTrackTitle);
}

export function parseLegacyTheme(theme: string): { mainTrack: string; subTrack: string } {
  const sep = ' — ';
  const idx = theme.indexOf(sep);
  if (idx === -1) return { mainTrack: theme, subTrack: '' };
  return {
    mainTrack: theme.slice(0, idx).trim(),
    subTrack: theme.slice(idx + sep.length).trim(),
  };
}
