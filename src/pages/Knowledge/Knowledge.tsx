import { useState } from 'react'
import { ChevronDown, Zap, Settings, Shield, Car, Fuel, Battery } from 'lucide-react'
import styles from './Knowledge.module.css'

interface Topic {
  id: string
  icon: React.ReactNode
  title: string
  subtitle: string
  color: string
  sections: { heading: string; body: string; points?: string[] }[]
}

const TOPICS: Topic[] = [
  {
    id: 'engines',
    icon: <Settings size={22} />,
    title: 'Engine Types',
    subtitle: 'Petrol, Diesel, CNG, Hybrid, Electric — which is right for you?',
    color: '#f59e0b',
    sections: [
      { heading: 'Petrol (Gasoline)', body: 'The most common engine type. Available in naturally aspirated (NA) and turbocharged (TC) variants. Turbo engines offer more power from smaller displacement, improving efficiency.', points: ['Smooth power delivery', 'Lower initial purchase cost', 'Widely available fuel', 'Better for city stop-start traffic than diesel'] },
      { heading: 'Diesel', body: 'High torque at low RPM makes diesel ideal for highway commutes and towing. Modern BS6 diesels are cleaner, but require periodic DPF maintenance.', points: ['20-25% better fuel economy than petrol', 'Superior torque for overtaking', 'Better suited for 15,000+ km/year drivers', 'Higher purchase cost, maintenance cost'] },
      { heading: 'CNG (Compressed Natural Gas)', body: 'Factory-fitted CNG (bi-fuel) lets you run on petrol or CNG. Running cost is typically 40-50% lower than petrol, but boot space is reduced by the CNG cylinder.', points: ['₹1-2/km running cost vs ₹4-7/km on petrol', 'Lower CO2 and particulate emissions', 'Factory warranty preserved on factory CNG', 'Reduced range per tank; needs CNG infrastructure'] },
      { heading: 'Mild Hybrid (MHEV)', body: 'A 12V or 48V starter-generator assists the petrol engine during acceleration, reducing fuel consumption by 5-15%. No external charging needed. Used in Maruti K15C Smart Hybrid system.', points: ['No plug required', 'Moderate fuel savings (5-15%)', 'Transparent to the driver', 'Lower cost than full hybrid'] },
      { heading: 'Full Hybrid (HEV)', body: 'Large battery pack allows short distances on pure electric power. Engine automatically manages charging. Toyota\'s TNGA and Honda\'s e:HEV use this system.', points: ['Can run on electric-only at city speeds', '20-40% better fuel economy', 'Excellent stop-start performance', 'Highest savings in heavy city traffic'] },
      { heading: 'Battery Electric (BEV)', body: 'No combustion engine — 100% electric drive. Zero tailpipe emissions. Lowest per-km running cost but requires charging infrastructure.', points: ['₹0.5-1.5/km running cost', 'Zero tailpipe emissions', 'Instant torque from standstill', 'Requires home charging or public infrastructure'] },
    ],
  },
  {
    id: 'transmission',
    icon: <Settings size={22} />,
    title: 'Transmission Guide',
    subtitle: 'MT, AT, AMT, CVT, DCT — decoded simply.',
    color: '#8b5cf6',
    sections: [
      { heading: 'Manual (MT)', body: 'Driver manually selects gears using a clutch pedal and gear lever. Most fuel-efficient option when driven correctly. Standard on most budget cars.', points: ['Best fuel efficiency', 'Lower purchase cost', 'Full driver control', 'Requires skill; tiring in heavy traffic'] },
      { heading: 'Automatic Torque Converter (AT)', body: 'Traditional automatic with a fluid coupling (torque converter) instead of a clutch. Smooth, refined shifts. Common in SUVs and luxury cars.', points: ['Very smooth ride', 'Reliable and durable', 'Available in Sport/Paddle modes', '5-8% fuel penalty vs MT'] },
      { heading: 'Automated Manual (AMT)', body: 'A manual gearbox with actuators that handle clutch and gear changes automatically. Budget-friendly auto option. Can feel jerky during slow maneuvers.', points: ['Cheapest auto option (adds ₹30-70k)', 'MT-like fuel economy', 'Slight delay during gear changes', 'Best for occasional auto; not ideal in heavy traffic'] },
      { heading: 'CVT (Continuously Variable)', body: 'Uses a belt and pulley system for infinite gear ratios. No distinct gear steps. Engine stays near optimal RPM. Common in Honda, Maruti, and Nissan.', points: ['Smooth, stepless power delivery', 'Excellent for city fuel economy', 'Engine drone at high RPM (rubber-band feel)', 'Best suited for city-heavy drivers'] },
      { heading: 'DCT (Dual Clutch Transmission)', body: 'Two clutches pre-select the next gear for near-instantaneous shifts. Sporty and efficient. Used in Hyundai/Kia 7DCT and Volkswagen DSG.', points: ['Fastest automatic gearshifts', 'Sportier feel than AT or CVT', 'Can feel jerky at very low speeds', 'More complex; higher maintenance cost'] },
    ],
  },
  {
    id: 'safety',
    icon: <Shield size={22} />,
    title: 'Safety Technology',
    subtitle: 'ABS, NCAP, ESC, ADAS — what each system does.',
    color: '#10b981',
    sections: [
      { heading: 'ABS — Anti-lock Braking System', body: 'Prevents wheels from locking during hard braking, allowing the driver to steer while braking. Mandatory in India since 2019 on all new cars.', points: ['Prevents skidding on wet roads', 'Allows steering during emergency braking', 'Vibrating brake pedal = ABS working', 'Mandatory in India since April 2019'] },
      { heading: 'ESC — Electronic Stability Control', body: 'Detects and reduces loss of traction by selectively braking individual wheels. Prevents spinning out in corners or on slippery surfaces. Mandatory since 2022.', points: ['Prevents oversteer and understeer', 'Critical on highway curves', 'Mandatory in India since April 2022', 'Often bundled with traction control'] },
      { heading: 'Airbags', body: 'Passive safety devices that inflate on impact. 6 airbags (front + side + curtain) provide comprehensive protection. India mandates 6 airbags across all variants from Oct 2023.', points: ['2 front: covers driver + co-passenger', '4 side/curtain: covers rear passengers', '6-8 airbags recommended', '8 airbags = all-round protection'] },
      { heading: 'NCAP Safety Ratings (★★★★★)', body: 'Independent crash tests from 1-5 stars. Bharat NCAP (India) uses similar protocols to Global NCAP. 5 stars = highest protection in tested conditions.', points: ['Bharat NCAP: India-specific tests from 2023', 'Global NCAP: International standard', 'Tests adult occupant + child occupant separately', '5 stars does NOT mean indestructible — it\'s comparative'] },
      { heading: 'ADAS — Advanced Driver Assistance', body: 'Suite of active safety technologies. Level 1: individual systems (lane warning, blind spot alert). Level 2: simultaneous control of steering + braking (semi-autonomous).', points: ['Lane Departure Warning / Lane Keep Assist', 'Automatic Emergency Braking (AEB)', 'Blind Spot Monitor (BSM)', 'Adaptive Cruise Control (ACC)'] },
    ],
  },
  {
    id: 'body-types',
    icon: <Car size={22} />,
    title: 'Body Types Explained',
    subtitle: 'Hatchback, Sedan, SUV, MPV, Crossover — which suits you?',
    color: '#3b82f6',
    sections: [
      { heading: 'Hatchback', body: 'Two-box design with a rear door that includes the rear window. Compact, easy to park, affordable. Best for city use and small families.', points: ['Length typically under 4m', 'Large boot opening, flexible rear seat fold', 'Most fuel-efficient body type', 'Examples: Swift, Baleno, Altroz, i20'] },
      { heading: 'Sedan', body: 'Three-box design with a separate enclosed boot. Better NVH insulation than hatchbacks. Perceived as more premium and formal.', points: ['Boot is structurally separate (quieter cabin)', 'Better aerodynamics at highway speeds', 'Superior rear passenger experience', 'Examples: City, Verna, Dzire, Virtus, 3 Series'] },
      { heading: 'SUV (Sport Utility Vehicle)', body: 'High ground clearance, tall seating position, often available in 4WD. Ranges from compact to full-size. India\'s most popular segment.', points: ['Ground clearance: 170-230mm+', 'Commanding driver view', 'Better for broken roads and rough terrain', 'Examples: Creta, Nexon, Seltos, Fortuner, XUV700'] },
      { heading: 'Crossover / Compact SUV', body: 'SUV styling on a monocoque (car-like) platform. Better ride quality and fuel economy than body-on-frame SUVs. The dominant segment in India.', points: ['Car-like ride quality', 'More fuel efficient than true SUVs', 'No separate body-on-frame chassis', 'Examples: Brezza, Venue, Punch'] },
      { heading: 'MPV (Multi-Purpose Vehicle)', body: 'Prioritizes passenger and cargo space. Often 7-8 seats, sliding rear doors on minivans. Practical for large families and commercial use.', points: ['7-8 seat configurations typical', 'Flat floor for interior flexibility', 'Often higher roof for headroom', 'Examples: Innova Crysta, Carens, Ertiga'] },
    ],
  },
  {
    id: 'fuel-economy',
    icon: <Fuel size={22} />,
    title: 'Fuel Economy Ratings',
    subtitle: 'ARAI vs WLTP vs EPA — and what you\'ll really get.',
    color: '#ef4444',
    sections: [
      { heading: 'ARAI (India — Official Rating)', body: 'Automotive Research Association of India tests vehicles in controlled lab conditions. Results are typically 15-25% higher than real-world driving.', points: ['Lab test: set speed cycles, climate-controlled', 'No A/C, no traffic, no aggressive driving', 'Official figure legally required on all cars sold in India', 'Real-world: expect 15-25% less in Indian conditions'] },
      { heading: 'WLTP (Europe)', body: 'World Harmonised Light Vehicle Test Procedure. More realistic test cycles introduced in 2017. Includes city + suburban + rural + highway driving phases.', points: ['More realistic than old NEDC European test', 'Includes accessories, options in test weight', 'Still 10-20% higher than real-world EU results', 'Used by Hyundai Ioniq 5, BMW, Mercedes etc.'] },
      { heading: 'EPA (USA)', body: 'US Environmental Protection Agency gives separate City, Highway, and Combined figures. Generally the most realistic standardized test globally.', points: ['Separate city and highway figures', 'Closest to real-world of the three standards', 'Used for US-market Tesla, BMW, Hyundai', 'Figures shown in MPG (multiply by 0.425 for km/l)'] },
      { heading: 'Real-World Driving Tips', body: 'Simple habits can close the gap between rated and actual fuel economy significantly.', points: ['Maintain 60-80 km/h on highways for best economy', 'Tire pressure affects economy by 2-5%', 'A/C increases fuel use by 10-20% in city', 'Avoid aggressive acceleration from traffic lights', 'Service air filter and spark plugs on schedule'] },
    ],
  },
  {
    id: 'ev-tech',
    icon: <Battery size={22} />,
    title: 'EV Technology',
    subtitle: 'Battery chemistry, charging levels, and range — explained.',
    color: '#06b6d4',
    sections: [
      { heading: 'Battery Chemistry: NMC vs LFP', body: 'Two dominant chemistries in EVs today, each with different trade-offs in energy density, longevity and safety.', points: ['NMC (Nickel Manganese Cobalt): higher energy density, faster charging, more range per kg — but charge to 80% typically for longevity', 'LFP (Lithium Iron Phosphate): lower energy density, safer (thermally stable), 100% charge is fine daily — Tesla Standard Range, BYD use this', 'NMC = more range; LFP = more durability, lower cost'] },
      { heading: 'Charging Levels Explained', body: 'EVs can be charged at different speeds depending on the charger type and car\'s onboard charger capacity.', points: ['Level 1 (AC, ~2.4 kW): standard 15A plug, ~40-80 km/overnight', 'Level 2 (AC, 7.2-22 kW): home wallbox or public AC, 80% in 4-8 hrs', 'DC Fast Charge (50-150 kW): 10-80% in 30-60 min at fast chargers', 'Ultra-fast DC (150-350 kW): 10-80% in 15-20 min; Tesla Model 3, newer EVs'] },
      { heading: 'Charging Connectors in India', body: 'India uses primarily CCS2 (Combined Charging System Type 2) for DC fast charging, and Type 2 AC.', points: ['CCS2: standard in India for DC fast charging', 'Type 2 AC: standard AC charging', 'CHAdeMO: older standard, being phased out', 'Bharat DC-001: India-developed standard (3-phase 15A)'] },
      { heading: 'Understanding Range Claims', body: 'MIDC range (India) is a lab test similar to ARAI. Real-world range is typically 20-30% lower depending on conditions.', points: ['A/C use reduces EV range by 15-30%', 'Cold weather (not relevant in India mostly) reduces range', 'Highway speeds (100+ km/h) reduce range more than city', 'Eco mode + regenerative braking extends real range'] },
    ],
  },
]

export default function Knowledge() {
  const [openTopic, setOpenTopic] = useState<string | null>(null)
  const [openSection, setOpenSection] = useState<string | null>(null)

  const toggle = (topicId: string) => {
    setOpenTopic(openTopic === topicId ? null : topicId)
    setOpenSection(null)
  }

  return (
    <main className="page">
      {/* Hero */}
      <div className={styles.hero}>
        <div className="container">
          <span className="badge" style={{ marginBottom: '16px', display: 'inline-block' }}>Automotive Intelligence</span>
          <h1 className={styles.heroTitle}>Understand Cars Better</h1>
          <p className={styles.heroDesc}>
            From engine types to safety systems — a clear, jargon-free guide to everything under the hood.
          </p>
        </div>
      </div>

      {/* Topics */}
      <div className="container" style={{ padding: '40px var(--space-lg) 60px' }}>
        <div className={styles.topics}>
          {TOPICS.map(topic => {
            const isOpen = openTopic === topic.id
            return (
              <div key={topic.id} className={`${styles.topicCard} ${isOpen ? styles.topicOpen : ''}`}>
                <button className={styles.topicHeader} onClick={() => toggle(topic.id)}>
                  <div className={styles.topicHeaderLeft}>
                    <span className={styles.topicIcon} style={{ color: topic.color, background: `${topic.color}18` }}>
                      {topic.icon}
                    </span>
                    <div>
                      <h2 className={styles.topicTitle}>{topic.title}</h2>
                      <p className={styles.topicSub}>{topic.subtitle}</p>
                    </div>
                  </div>
                  <ChevronDown size={18} className={`${styles.chevron} ${isOpen ? styles.chevronOpen : ''}`} />
                </button>

                {isOpen && (
                  <div className={styles.topicBody}>
                    {topic.sections.map((section, i) => {
                      const sectionKey = `${topic.id}-${i}`
                      const isSectionOpen = openSection === sectionKey
                      return (
                        <div key={i} className={styles.section}>
                          <button
                            className={styles.sectionHeader}
                            onClick={() => setOpenSection(isSectionOpen ? null : sectionKey)}
                          >
                            <span className={styles.sectionNum}>{String(i + 1).padStart(2, '0')}</span>
                            <span className={styles.sectionTitle}>{section.heading}</span>
                            <ChevronDown size={14} className={`${styles.sectionChevron} ${isSectionOpen ? styles.chevronOpen : ''}`} />
                          </button>
                          {isSectionOpen && (
                            <div className={styles.sectionBody}>
                              <p className={styles.sectionText}>{section.body}</p>
                              {section.points && (
                                <ul className={styles.points}>
                                  {section.points.map((p, j) => (
                                    <li key={j} className={styles.point}>{p}</li>
                                  ))}
                                </ul>
                              )}
                            </div>
                          )}
                        </div>
                      )
                    })}
                  </div>
                )}
              </div>
            )
          })}
        </div>

        {/* Footer note */}
        <p className={styles.note}>
          All information is educational and based on general automotive knowledge. Specifications vary by market, model year and trim. Always verify with the manufacturer.
        </p>
      </div>
    </main>
  )
}
