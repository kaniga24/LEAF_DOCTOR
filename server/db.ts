import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { DatabaseSync } from 'node:sqlite';

const DATA_DIR = path.resolve(process.cwd(), process.env.DATA_DIR || 'data');
const DB_PATH = path.join(DATA_DIR, 'plantcare.db');

if (!fs.existsSync(DATA_DIR)) {
  fs.mkdirSync(DATA_DIR, { recursive: true });
}

export const db = new DatabaseSync(DB_PATH);

// Enable WAL mode and foreign keys for reliability and relational integrity
db.exec('PRAGMA journal_mode = WAL;');
db.exec('PRAGMA foreign_keys = ON;');

export function initDatabase(): void {
  db.exec(`
    CREATE TABLE IF NOT EXISTS users (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      email TEXT NOT NULL UNIQUE,
      password_hash TEXT NOT NULL,
      organization TEXT DEFAULT '',
      role_label TEXT DEFAULT 'Grower',
      farm_notes TEXT DEFAULT '',
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS sessions (
      token_hash TEXT PRIMARY KEY,
      user_id TEXT NOT NULL,
      expires_at TEXT NOT NULL,
      created_at TEXT NOT NULL,
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS diseases (
      id TEXT PRIMARY KEY,
      slug TEXT NOT NULL UNIQUE,
      name TEXT NOT NULL,
      scientific_name TEXT NOT NULL,
      category TEXT NOT NULL,
      severity_typical TEXT NOT NULL,
      affected_plants_json TEXT NOT NULL,
      image_url TEXT,
      summary TEXT NOT NULL,
      symptoms_json TEXT NOT NULL,
      causes_json TEXT NOT NULL,
      environmental_conditions TEXT NOT NULL,
      treatment_options_json TEXT NOT NULL,
      prevention_json TEXT NOT NULL,
      educational_notes TEXT NOT NULL,
      featured INTEGER NOT NULL DEFAULT 0
    );

    CREATE TABLE IF NOT EXISTS detections (
      id TEXT PRIMARY KEY,
      analysis_code TEXT NOT NULL UNIQUE,
      user_id TEXT NOT NULL,
      image_filename TEXT NOT NULL,
      original_filename TEXT NOT NULL,
      mime_type TEXT NOT NULL,
      file_size_bytes INTEGER NOT NULL,
      image_width INTEGER,
      image_height INTEGER,
      is_plant_leaf INTEGER NOT NULL,
      plant_name TEXT NOT NULL,
      scientific_name TEXT DEFAULT '',
      disease_name TEXT NOT NULL,
      disease_category TEXT NOT NULL,
      health_status TEXT NOT NULL,
      severity TEXT NOT NULL,
      confidence_level TEXT NOT NULL,
      confidence_note TEXT NOT NULL,
      visual_summary TEXT NOT NULL,
      symptoms_json TEXT NOT NULL,
      causes_json TEXT NOT NULL,
      treatments_json TEXT NOT NULL,
      prevention_json TEXT NOT NULL,
      additional_notes TEXT DEFAULT '',
      engine_source TEXT NOT NULL,
      created_at TEXT NOT NULL,
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    );

    CREATE INDEX IF NOT EXISTS idx_detections_user_date ON detections(user_id, created_at DESC);
    CREATE INDEX IF NOT EXISTS idx_sessions_user ON sessions(user_id);
  `);

  seedDiseaseLibrary();
}

interface DiseaseSeed {
  slug: string;
  name: string;
  scientific_name: string;
  category:
    | 'Fungal diseases'
    | 'Bacterial diseases'
    | 'Viral diseases'
    | 'Pest damage'
    | 'Nutrient deficiencies'
    | 'Environmental stress';
  severity_typical: 'Mild' | 'Moderate' | 'Severe';
  affected_plants: string[];
  image_url: string | null;
  summary: string;
  symptoms: string[];
  causes: string[];
  environmental_conditions: string;
  treatment_options: string[];
  prevention: string[];
  educational_notes: string;
  featured: boolean;
}

const DISEASE_SEEDS: DiseaseSeed[] = [
  {
    slug: 'late-blight',
    name: 'Late Blight',
    scientific_name: 'Phytophthora infestans',
    category: 'Fungal diseases',
    severity_typical: 'Severe',
    affected_plants: ['Tomato', 'Potato', 'Eggplant'],
    image_url: '/src/assets/images/disease_late_blight_1798032020205.jpg',
    summary:
      'A fast-spreading oomycete pathogen that causes dark, water-soaked lesions on foliage, stems, and fruit during cool, humid weather.',
    symptoms: [
      'Irregular, pale green to dark brown water-soaked blotches on leaf tips and margins',
      'Delicate white downy growth visible on leaf undersides during humid mornings',
      'Rapid browning, shriveling, and collapse of surrounding leaf tissue',
      'Firm, dark bronze lesions on stems and developing fruits',
    ],
    causes: [
      'Airborne sporangia of the water mold Phytophthora infestans',
      'Infected seed tubers, volunteer potato plants, or contaminated transplants',
      'Prolonged leaf wetness allowing spore germination and tissue penetration',
    ],
    environmental_conditions:
      'Favored by cool to moderate temperatures (12–21 °C), relative humidity above 85%, frequent fog, dew, or overhead irrigation.',
    treatment_options: [
      'Remove and bag heavily infected leaves or whole plants immediately rather than composting',
      'Apply regionally approved copper-based or targeted oomycete protectant fungicides according to label instructions',
      'Stop overhead watering immediately to reduce canopy moisture duration',
      'Consult a local agricultural extension officer if widespread canopy infection is confirmed',
    ],
    prevention: [
      'Select certified disease-free seed tubers and resistant cultivars where available',
      'Space plants generously to promote rapid morning airflow and leaf drying',
      'Use drip irrigation directed at the soil line instead of overhead sprinklers',
      'Practice at least a 3-year rotation away from Solanaceae crops',
    ],
    educational_notes:
      'Although routinely grouped with fungal diseases in field guides, Phytophthora infestans is technically an oomycete (water mold). Because it moves quickly under overcast wet conditions, early visual screening is critical.',
    featured: true,
  },
  {
    slug: 'powdery-mildew',
    name: 'Powdery Mildew',
    scientific_name: 'Podosphaera xanthii / Erysiphe spp.',
    category: 'Fungal diseases',
    severity_typical: 'Moderate',
    affected_plants: ['Cucumber', 'Squash', 'Pumpkin', 'Grape', 'Rose'],
    image_url: '/src/assets/images/disease_powdery_mildew_1798032020136.jpg',
    summary:
      'A ubiquitous surface-colonizing fungal disease easily recognized by dusty white to pale gray patches across upper leaf surfaces.',
    symptoms: [
      'Circular, flour-like white fungal spots expanding over upper leaf blades and petioles',
      'Gradual yellowing (chlorosis) beneath heavily colonized spots',
      'Premature curling, drying, and senescence of older lower leaves',
      'Reduced photosynthetic area leading to smaller yields and sunburned fruit',
    ],
    causes: [
      'Wind-dispersed fungal conidia colonizing epidermal plant cells',
      'Dense, shaded canopies with stagnant air circulation',
      'Excessive soft growth triggered by overly high nitrogen fertilization',
    ],
    environmental_conditions:
      'Thrives in warm, dry days (20–27 °C) paired with high nighttime humidity. Unlike many fungi, free standing water on leaves can actually suppress spore germination.',
    treatment_options: [
      'Prune out the most heavily coated older leaves to restore light penetration and airflow',
      'Use horticultural oils, potassium bicarbonate sprays, or sulfur-based fungicides following product label guidance',
      'Avoid spraying sulfur products during extreme heat (above 30 °C) to prevent foliage burn',
    ],
    prevention: [
      'Plant mildew-resistant cucurbit and ornamental varieties',
      'Maintain balanced fertility and avoid excessive nitrogen top-dressing',
      'Orient rows to capture prevailing breezes and morning sun',
      'Clear plant debris thoroughly at the end of the growing season',
    ],
    educational_notes:
      'Different genera of powdery mildew are generally host-specific—meaning mildew affecting squash typically does not infect roses or grapes directly, though environmental triggers are similar.',
    featured: true,
  },
  {
    slug: 'bacterial-leaf-spot',
    name: 'Bacterial Leaf Spot',
    scientific_name: 'Xanthomonas euvesicatoria / X. perforans',
    category: 'Bacterial diseases',
    severity_typical: 'Moderate',
    affected_plants: ['Pepper', 'Tomato', 'Stone Fruit'],
    image_url: '/src/assets/images/disease_leaf_spot_1798032021691.jpg',
    summary:
      'A bacterial infection producing scattered dark, angular to circular lesions often bordered by thin yellow chlorotic halos.',
    symptoms: [
      'Small water-soaked spots turning dark brown to black with papery centers',
      'Distinct pale yellow halos surrounding individual or clustered necrotic spots',
      'Lower canopy defoliation that exposes ripening fruit to direct sunscald',
      'Slightly raised, scabby lesions on developing peppers or tomatoes',
    ],
    causes: [
      'Xanthomonas bacteria entering through stomata, hydathodes, or mechanical wounds',
      'Rain splash or overhead irrigation transferring bacteria from soil and neighboring leaves',
      'Contaminated seed lots or handling wet foliage during pruning and harvesting',
    ],
    environmental_conditions:
      'Spreads aggressively during warm, rainy periods (24–30 °C) with driving wind and prolonged leaf wetness.',
    treatment_options: [
      'Avoid working inside crop rows while foliage is wet to prevent mechanical spread',
      'Remove severely affected lower leaves to slow splash dispersal',
      'Registered fixed copper bactericides can help suppress new infections when applied preventively, though copper-resistant strains exist',
    ],
    prevention: [
      'Source hot-water-treated or pathogen-tested commercial seed',
      'Sanitize pruning shears, stakes, and trays between crop cycles',
      'Mulch soil beds to minimize splash-up onto lower leaves',
      'Rotate away from pepper and tomato crops for 2–3 years',
    ],
    educational_notes:
      'Bacterial leaf spot can closely resemble early fungal leaf spots. Definitive confirmation typically requires observing bacterial streaming under microscopy or laboratory diagnostic testing.',
    featured: true,
  },
  {
    slug: 'nitrogen-deficiency',
    name: 'Nitrogen Deficiency',
    scientific_name: 'Abiotic nutrient chlorosis (N)',
    category: 'Nutrient deficiencies',
    severity_typical: 'Mild',
    affected_plants: ['Maize', 'Tomato', 'Wheat', 'Leafy Greens', 'Fruit Trees'],
    image_url: '/src/assets/images/disease_nitrogen_deficiency_1798032021417.jpg',
    summary:
      'A physiological yellowing pattern caused by insufficient plant-available nitrogen, first visible on older lower foliage.',
    symptoms: [
      'Uniform pale green to golden yellowing beginning at leaf tips and margins of older leaves',
      'V-shaped chlorosis progressing inward along the midrib in grasses and maize',
      'Overall stunted canopy vigor, thinner stems, and smaller new leaf expansion',
      'Premature drying and drop of lower leaves while upper growth remains greener',
    ],
    causes: [
      'Depleted soil organic matter or insufficient fertilization relative to crop demand',
      'Heavy rainfall or over-irrigation leaching mobile nitrate below the root zone',
      'Waterlogged or cold compacted soils slowing microbial mineralization and root uptake',
    ],
    environmental_conditions:
      'Most frequent in sandy, heavily leached soils, cool wet springs, or containers using aged unfertilized media.',
    treatment_options: [
      'Conduct a soil or tissue nutrient test before applying large fertilizer corrections',
      'Side-dress with a balanced organic amendment (composted manure, feather meal) or calibrated water-soluble nitrogen source',
      'Correct poor soil drainage and reduce excess irrigation to halt ongoing leaching',
    ],
    prevention: [
      'Incorporate legume cover crops and stable compost into seasonal rotations',
      'Split nitrogen applications across key growth stages rather than one heavy dose',
      'Monitor soil pH to keep nutrient availability inside the optimal range (6.0–7.0 for most crops)',
    ],
    educational_notes:
      'Because nitrogen is mobile inside plant tissue, plants relocate existing nitrogen from older lower leaves to support emerging shoots. That distribution pattern helps differentiate deficiency from root-borne wilt or viral yellowing.',
    featured: true,
  },
  {
    slug: 'early-blight',
    name: 'Early Blight',
    scientific_name: 'Alternaria solani',
    category: 'Fungal diseases',
    severity_typical: 'Moderate',
    affected_plants: ['Tomato', 'Potato', 'Eggplant'],
    image_url: null,
    summary:
      'A widespread fungal leaf spot distinguished by dark concentric rings forming a target-like pattern on mature lower foliage.',
    symptoms: [
      'Circular dark brown lesions with crisp concentric ridges resembling a target',
      'Broad yellow halos radiating outward from older lesions',
      'Gradual upward progression from the lowest canopy leaves toward younger foliage',
    ],
    causes: [
      'Overwintering spores of Alternaria solani surviving in crop residue and soil',
      'Rain splash onto aging or stressed lower foliage',
    ],
    environmental_conditions:
      'Favored by warm temperatures (24–29 °C) paired with alternating wet dew periods and dry afternoons.',
    treatment_options: [
      'Strip affected bottom leaves below the first fruit cluster once canopy establishes',
      'Apply protective organic or conventional fungicides per agricultural extension guidelines',
      'Improve plant vigor through balanced potassium and nitrogen nutrition',
    ],
    prevention: [
      'Apply straw or organic mulch around plant bases to block soil splash',
      'Stake or trellis vines off the ground to improve airflow',
      'Clear and dispose of spent vines immediately after harvest',
    ],
    educational_notes:
      'Early blight often appears most aggressively on older plants carrying heavy fruit loads when physiological stress reduces natural foliar defenses.',
    featured: false,
  },
  {
    slug: 'black-rot-cabbage',
    name: 'Black Rot of Brassicas',
    scientific_name: 'Xanthomonas campestris pv. campestris',
    category: 'Bacterial diseases',
    severity_typical: 'Severe',
    affected_plants: ['Cabbage', 'Broccoli', 'Kale', 'Cauliflower'],
    image_url: null,
    summary:
      'A vascular bacterial disease marked by distinctive V-shaped yellow lesions extending inward from leaf margins.',
    symptoms: [
      'Wedge-shaped yellow patches starting at leaf margins and pointing toward the midrib',
      'Darkened, blackened leaf veins clearly visible inside yellowing zones',
      'Drying, papery margins that collapse under midday heat stress',
    ],
    causes: [
      'Systemic bacterial colonization entering through marginal hydathodes or insect feeding wounds',
      'Seed-borne inoculum surviving on untreated brassica seed coats',
    ],
    environmental_conditions:
      'Develops quickly in warm (25–30 °C), humid weather with heavy morning dew or splash irrigation.',
    treatment_options: [
      'Remove infected outer leaves or entire stunted heads to reduce secondary spread',
      'There is no curative spray for systemic vascular bacterial infection once established',
      'Avoid overhead irrigation and field equipment movement during wet conditions',
    ],
    prevention: [
      'Purchase certified pathogen-free or hot-water-treated brassica seed',
      'Follow a strict 3-year rotation excluding all cruciferous crops and wild mustard weeds',
      'Control flea beetles and caterpillars that create entry wounds',
    ],
    educational_notes:
      'Slicing a symptomatic petiole crosswise often reveals a ring of darkened vascular bundles, distinguishing black rot from marginal nutrient scorch.',
    featured: false,
  },
  {
    slug: 'tomato-yellow-leaf-curl',
    name: 'Tomato Yellow Leaf Curl Virus',
    scientific_name: 'Begomovirus (TYLCV)',
    category: 'Viral diseases',
    severity_typical: 'Severe',
    affected_plants: ['Tomato', 'Pepper', 'Bean'],
    image_url: null,
    summary:
      'A whitefly-transmitted viral disease causing upward leaf cupping, yellowing margins, and pronounced shoot stunting.',
    symptoms: [
      'Young upper leaves become noticeably smaller, thickened, and curled sharply upward',
      'Yellowing along leaf margins and between fine veins without necrotic spots',
      'Shortened internodes creating a dense, bushy appearance with poor fruit set',
    ],
    causes: [
      'Persistent transmission by the silverleaf whitefly (Bemisia tabaci)',
      'Introduction of infected transplants or proximity to weed reservoir hosts',
    ],
    environmental_conditions:
      'Most prevalent in warm, dry regions and enclosed greenhouses where whitefly populations multiply rapidly.',
    treatment_options: [
      'Remove and seal infected plants early to stop whiteflies from acquiring and spreading virus',
      'There are no chemical sprays that cure plant viruses once inside the host',
      'Manage whitefly vectors using integrated pest management strategies and physical screening',
    ],
    prevention: [
      'Install fine-mesh insect exclusion netting on greenhouse vents and seedling houses',
      'Plant TYLCV-tolerant cultivars in areas with known seasonal pressure',
      'Maintain weed-free perimeter borders and yellow sticky monitoring traps',
    ],
    educational_notes:
      'Because viral symptoms can overlap with herbicide drift or physiological leaf roll, inspecting the lower leaf surface for whiteflies and confirming growth pattern helps guide accurate assessment.',
    featured: false,
  },
  {
    slug: 'cucumber-mosaic-virus',
    name: 'Cucumber Mosaic Virus',
    scientific_name: 'Cucumovirus (CMV)',
    category: 'Viral diseases',
    severity_typical: 'Moderate',
    affected_plants: ['Cucumber', 'Squash', 'Tomato', 'Spinach', 'Pepper'],
    image_url: null,
    summary:
      'A broad-host viral pathogen producing mottled light-and-dark green leaf mosaics and distorted narrow leaf blades.',
    symptoms: [
      'Irregular alternating patches of pale yellow-green and dark green across younger leaves',
      'Leaf distortion, wrinkling, or extreme narrowing known as shoestringing in tomato',
      'Stunted plant vines and bumpy, mottled fruit coloration',
    ],
    causes: [
      'Non-persistent transmission by dozens of aphid species feeding briefly on foliage',
      'Mechanical spread via contaminated pruning blades or hands',
    ],
    environmental_conditions:
      'Occurs across temperate and warm climates whenever spring aphid migrations move from perennial weeds into young crops.',
    treatment_options: [
      'Rogue and dispose of symptomatic plants away from production beds',
      'Sanitize tools with diluted bleach or disinfectant solutions between plants',
      'Do not spray broad-spectrum insecticides expecting to stop immediate non-persistent transmission',
    ],
    prevention: [
      'Eliminate overwintering perennial weed hosts surrounding field margins',
      'Use reflective silver mulches early in the season to deter incoming aphids',
      'Select virus-tolerant hybrids whenever available',
    ],
    educational_notes:
      'Because aphids transmit CMV within seconds of probing a leaf, cultural barriers like netting, reflective mulch, and clean weed margins are far more reliable than reactive spraying.',
    featured: false,
  },
  {
    slug: 'spider-mite-damage',
    name: 'Two-Spotted Spider Mite Damage',
    scientific_name: 'Tetranychus urticae',
    category: 'Pest damage',
    severity_typical: 'Moderate',
    affected_plants: ['Tomato', 'Strawberry', 'Bean', 'Cucumber', 'Ornamentals'],
    image_url: null,
    summary:
      'Fine pin-point yellow stippling across leaves accompanied by delicate silk webbing underneath hot, dry canopies.',
    symptoms: [
      'Minute pale yellow or silvery speckles densely scattered across upper leaf surfaces',
      'Bronzing, drying, and crisp leaf margins during advanced infestations',
      'Fine gossamer webbing stretched between petioles and leaf undersides',
    ],
    causes: [
      'Piercing-sucking feeding of microscopic arachnids extracting chlorophyll from mesophyll cells',
      'Outbreaks triggered by dusty dry foliage or disruption of beneficial predatory mites',
    ],
    environmental_conditions:
      'Explodes rapidly during hot (28–35 °C), dry, low-humidity weather and inside unmisted high tunnels.',
    treatment_options: [
      'Rinse undersides of sturdy foliage with a steady stream of water to physically dislodge mites',
      'Introduce beneficial predatory mites such as Phytoseiulus persimilis in protected crops',
      'Apply targeted horticultural oils or insecticidal soaps thoroughly contacting leaf undersides',
    ],
    prevention: [
      'Reduce dusty field edges and maintain adequate plant hydration to avoid drought stress',
      'Inspect leaf undersides weekly using a 10x hand lens during summer heat waves',
      'Avoid unnecessary broad-spectrum pyrethroids that wipe out natural predators',
    ],
    educational_notes:
      'Spider mites are arachnids rather than true insects, so conventional insecticides often fail to control them and can worsen outbreaks by eliminating competing beneficial species.',
    featured: false,
  },
  {
    slug: 'leaf-miner-tunnels',
    name: 'Serpentine Leaf Miner Damage',
    scientific_name: 'Liriomyza spp.',
    category: 'Pest damage',
    severity_typical: 'Mild',
    affected_plants: ['Spinach', 'Swiss Chard', 'Tomato', 'Bean', 'Citrus'],
    image_url: null,
    summary:
      'Pale winding trails etched inside leaf tissue where fly larvae feed safely between the upper and lower epidermis.',
    symptoms: [
      'Irregular, winding translucent or white trails snaking across the leaf blade',
      'Small pin-prick stippling marks from adult female feeding punctures',
      'Dried brown blotches where heavy tunneling merges inside leafy greens',
    ],
    causes: [
      'Tiny yellow-and-black fly larvae hatching inside leaf mesophyll tissue',
      'Overwintering pupae emerging from soil beneath prior host crops',
    ],
    environmental_conditions:
      'Most active during warm spring and early autumn weather when tender young leaves flush rapidly.',
    treatment_options: [
      'Pinch and remove individual heavily mined leaves on small plantings to break the lifecycle',
      'Preserve natural parasitic wasps that routinely suppress leaf miner populations',
      'Use approved biological treatments only when aesthetic damage affects marketable leafy crops',
    ],
    prevention: [
      'Cover newly seeded beds of spinach and chard with lightweight floating row covers',
      'Remove crop residues promptly so larvae cannot drop to the soil to pupate',
      'Encourage flowering insectary borders to sustain beneficial parasitoids',
    ],
    educational_notes:
      'On mature fruiting crops such as tomatoes, minor leaf miner tunneling rarely lowers yield significantly; intervention is primarily needed on leafy greens or severely defoliated seedlings.',
    featured: false,
  },
  {
    slug: 'iron-chlorosis',
    name: 'Iron Deficiency Chlorosis',
    scientific_name: 'Interveinal chlorosis (Fe)',
    category: 'Nutrient deficiencies',
    severity_typical: 'Mild',
    affected_plants: ['Citrus', 'Blueberry', 'Soybean', 'Strawberry', 'Rose'],
    image_url: null,
    summary:
      'Bright yellowing of tissue between leaf veins while the veins themselves remain distinctly dark green, appearing first on new shoots.',
    symptoms: [
      'Youngest terminal leaves turn pale yellow to ivory while primary and secondary veins remain green',
      'Crisp brown necrosis along margins if deficiency remains uncorrected for weeks',
      'Older lower leaves typically retain normal deep green coloration',
    ],
    causes: [
      'High alkaline soil pH (above 7.2) binding iron into insoluble forms unavailable to roots',
      'Cool, waterlogged soils impairing fine root respiration and active nutrient uptake',
      'Excessive phosphorus or heavy lime applications antagonizing iron absorption',
    ],
    environmental_conditions:
      'Frequently seen in calcareous soils, irrigated dryland regions, and overwatered greenhouse containers.',
    treatment_options: [
      'Test soil pH first—adding iron alone rarely solves deficiency in high-pH soil',
      'Apply chelated iron (Fe-EDDHA for alkaline soils) as a soil drench or temporary foliar mist',
      'Reduce irrigation frequency if roots show signs of saturation',
    ],
    prevention: [
      'Match acid-loving crops like blueberries to appropriately buffered soil pH (4.5–5.5)',
      'Incorporate elemental sulfur cautiously when lowering alkaline soil pH over time',
      'Maintain well-aerated root zones rich in mature compost',
    ],
    educational_notes:
      'Iron is immobile within plants, which is why symptoms appear first at the newest growing tips—opposite to nitrogen deficiency, which expresses first on older basal leaves.',
    featured: false,
  },
  {
    slug: 'sunscald-heat-stress',
    name: 'Leaf Scorch & Heat Stress',
    scientific_name: 'Abiotic thermal / water stress',
    category: 'Environmental stress',
    severity_typical: 'Mild',
    affected_plants: ['Tomato', 'Pepper', 'Maple', 'Avocado', 'Lettuce'],
    image_url: null,
    summary:
      'Dry, papery tanning or curling along exposed leaf edges caused by rapid moisture loss, intense sunlight, or drying winds.',
    symptoms: [
      'Crispy tan or pale brown bleaching along sun-facing leaf tips and outer margins',
      'Tight upward leaf rolling during peak afternoon radiation that partially relaxes overnight',
      'Sharp boundary between healthy green tissue and desiccated bleached zones without fungal fuzz',
    ],
    causes: [
      'High radiant heat and low humidity exceeding root water transport capacity',
      'Sudden exposure of shade-grown seedlings to full outdoor sunlight without hardening off',
      'Root restriction, compacted soil, or excessive soluble salt buildup near the root zone',
    ],
    environmental_conditions:
      'Occurs abruptly during sudden heat waves, dry winds, greenhouse venting failures, or unacclimated transplanting.',
    treatment_options: [
      'Provide temporary 30–50% shade cloth during extreme midday heat spikes',
      'Water deeply and consistently at the root zone during early morning hours',
      'Leave slightly scorched green leaves intact until completely brown so they continue shading interior stems',
    ],
    prevention: [
      'Gradually harden off greenhouse transplants over 7–10 days before planting out',
      'Maintain organic surface mulch to moderate soil temperatures and evaporation',
      'Avoid pruning excessive canopy foliage immediately ahead of forecast heat waves',
    ],
    educational_notes:
      'Unlike infectious blights, environmental scorch affects plants uniformly across exposed rows simultaneously and does not spread progressively when temperatures stabilize.',
    featured: false,
  },
];

function seedDiseaseLibrary(): void {
  const existing = db.prepare('SELECT COUNT(*) as count FROM diseases').get() as { count: number };
  if (existing.count > 0) {
    return;
  }

  const insert = db.prepare(`
    INSERT INTO diseases (
      id, slug, name, scientific_name, category, severity_typical,
      affected_plants_json, image_url, summary, symptoms_json, causes_json,
      environmental_conditions, treatment_options_json, prevention_json,
      educational_notes, featured
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);

  for (const item of DISEASE_SEEDS) {
    insert.run(
      crypto.randomUUID(),
      item.slug,
      item.name,
      item.scientific_name,
      item.category,
      item.severity_typical,
      JSON.stringify(item.affected_plants),
      item.image_url,
      item.summary,
      JSON.stringify(item.symptoms),
      JSON.stringify(item.causes),
      item.environmental_conditions,
      JSON.stringify(item.treatment_options),
      JSON.stringify(item.prevention),
      item.educational_notes,
      item.featured ? 1 : 0,
    );
  }
}
