import fs from 'fs';
import path from 'path';
import https from 'https';
import sharp from 'sharp';
import { initializeApp, cert, getApps } from 'firebase-admin/app';
import { getFirestore } from 'firebase-admin/firestore';

// Configuration Firestore si disponible
if (!getApps().length && process.env.FIREBASE_SERVICE_ACCOUNT) {
  try {
    const serviceAccount = JSON.parse(process.env.FIREBASE_SERVICE_ACCOUNT);
    initializeApp({
      credential: cert(serviceAccount),
    });
    console.log('Firebase Admin initialisé.');
  } catch (e) {
    console.error('Impossible d\'initialiser Firebase Admin:', e);
  }
}

const db = getApps().length ? getFirestore() : null;
const IMAGES_COLLECTION = db ? db.collection('portfolio_images') : null;

// Liste des images recensées avec leur nomenclature
export const IMAGE_INVENTORY = [
  {
    key: 'hero_portrait',
    url: 'https://images.pexels.com/photos/18267320/pexels-photo-18267320.jpeg?auto=compress&cs=tinysrgb&w=1920',
    filename: 'hero_portrait.jpg',
    category: 'Hero',
    label: 'Hero Main Portrait'
  },
  {
    key: 'about_portrait',
    url: 'https://images.pexels.com/photos/36514956/pexels-photo-36514956.jpeg?auto=compress&cs=tinysrgb&w=800',
    filename: 'about_portrait.jpg',
    category: 'About',
    label: 'About Biography Portrait'
  },
  {
    key: 'contact_portrait',
    url: 'https://images.pexels.com/photos/2505377/pexels-photo-2505377.jpeg?auto=compress&cs=tinysrgb&w=800',
    filename: 'contact_portrait.jpg',
    category: 'Contact',
    label: 'Contact Section Image'
  },
  // Projects
  {
    key: 'project_njangaan',
    url: 'https://images.pexels.com/photos/32293359/pexels-photo-32293359.jpeg?auto=compress&cs=tinysrgb&w=800',
    filename: 'project_njangaan.jpg',
    category: 'Projects',
    label: 'Project: Njàngaan, Kanam yu yees'
  },
  {
    key: 'project_ndongo',
    url: 'https://images.pexels.com/photos/30253027/pexels-photo-30253027.jpeg?auto=compress&cs=tinysrgb&w=800',
    filename: 'project_ndongo.jpg',
    category: 'Projects',
    label: 'Project: Ndongo'
  },
  {
    key: 'project_mars_virtuel',
    url: 'https://images.pexels.com/photos/13136106/pexels-photo-13136106.jpeg?auto=compress&cs=tinysrgb&w=800',
    filename: 'project_mars_virtuel.jpg',
    category: 'Projects',
    label: 'Project: Mars Virtuel'
  },
  {
    key: 'project_seesd',
    url: 'https://images.pexels.com/photos/13080475/pexels-photo-13080475.jpeg?auto=compress&cs=tinysrgb&w=800',
    filename: 'project_seesd.jpg',
    category: 'Projects',
    label: 'Project: SeeSD Communication'
  },
  {
    key: 'project_mosquee',
    url: 'https://images.pexels.com/photos/33972547/pexels-photo-33972547.jpeg?auto=compress&cs=tinysrgb&w=800',
    filename: 'project_mosquee.jpg',
    category: 'Projects',
    label: 'Project: Mosquée de la Divinité'
  },
  {
    key: 'project_daily_life',
    url: 'https://images.pexels.com/photos/28075371/pexels-photo-28075371.jpeg?auto=compress&cs=tinysrgb&w=800',
    filename: 'project_daily_life.jpg',
    category: 'Projects',
    label: 'Project: Daily Life'
  },
  // Photo Series
  {
    key: 'series_documentary',
    url: 'https://images.pexels.com/photos/32968668/pexels-photo-32968668.jpeg?auto=compress&cs=tinysrgb&w=1280',
    filename: 'series_documentary.jpg',
    category: 'Photo Series',
    label: 'Series: Documentary Photography'
  },
  {
    key: 'series_portraits',
    url: 'https://images.pexels.com/photos/10641808/pexels-photo-10641808.jpeg?auto=compress&cs=tinysrgb&w=800',
    filename: 'series_portraits.jpg',
    category: 'Photo Series',
    label: 'Series: Portraits'
  },
  {
    key: 'series_community',
    url: 'https://images.pexels.com/photos/27879059/pexels-photo-27879059.jpeg?auto=compress&cs=tinysrgb&w=800',
    filename: 'series_community.jpg',
    category: 'Photo Series',
    label: 'Series: Community & Culture'
  },
  {
    key: 'series_education',
    url: 'https://images.pexels.com/photos/34379886/pexels-photo-34379886.jpeg?auto=compress&cs=tinysrgb&w=800',
    filename: 'series_education.jpg',
    category: 'Photo Series',
    label: 'Series: Education & Youth'
  },
  {
    key: 'series_personal',
    url: 'https://images.pexels.com/photos/36969840/pexels-photo-36969840.jpeg?auto=compress&cs=tinysrgb&w=800',
    filename: 'series_personal.jpg',
    category: 'Photo Series',
    label: 'Series: Personal Projects'
  },
  // Film Projects
  {
    key: 'film_njangaan',
    url: 'https://images.pexels.com/photos/35670095/pexels-photo-35670095.jpeg?auto=compress&cs=tinysrgb&w=800',
    filename: 'film_njangaan.jpg',
    category: 'Films',
    label: 'Film: Njàngaan'
  },
  {
    key: 'film_ndongo',
    url: 'https://images.pexels.com/photos/31325259/pexels-photo-31325259.jpeg?auto=compress&cs=tinysrgb&w=800',
    filename: 'film_ndongo.jpg',
    category: 'Films',
    label: 'Film: Ndongo'
  },
  {
    key: 'film_seesd',
    url: 'https://images.pexels.com/photos/8042458/pexels-photo-8042458.jpeg?auto=compress&cs=tinysrgb&w=800',
    filename: 'film_seesd.jpg',
    category: 'Films',
    label: 'Film: SeeSD Stories'
  }
];

const TARGET_DIR = path.join(process.cwd(), 'public', 'images');
const IMAGE_DB_FILE = path.join(process.cwd(), 'data', 'images.json');

if (!fs.existsSync(TARGET_DIR)) {
  fs.mkdirSync(TARGET_DIR, { recursive: true });
}

if (!fs.existsSync(IMAGE_DB_FILE)) {
  fs.writeFileSync(IMAGE_DB_FILE, JSON.stringify([], null, 2), 'utf-8');
}

interface ImageMetadataRecord {
  key: string;
  label?: string;
  category?: string;
  originalUrl?: string;
  localUrl?: string;
  filename?: string;
  sizeBytes?: number;
  updatedAt?: string;
}

function readImageCatalog(): ImageMetadataRecord[] {
  try {
    const raw = fs.readFileSync(IMAGE_DB_FILE, 'utf-8');
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch (err) {
    return [];
  }
}

function writeImageCatalog(records: ImageMetadataRecord[]) {
  fs.writeFileSync(IMAGE_DB_FILE, JSON.stringify(records, null, 2), 'utf-8');
}

async function syncImageRecord(record: ImageMetadataRecord) {
  const current = readImageCatalog();
  const index = current.findIndex((item) => item.key === record.key);
  if (index >= 0) {
    current[index] = { ...current[index], ...record };
  } else {
    current.push(record);
  }
  writeImageCatalog(current);

  if (IMAGES_COLLECTION) {
    await IMAGES_COLLECTION.doc(record.key).set(record, { merge: true });
  }
}

function downloadFile(url: string, destPath: string): Promise<number> {
  return new Promise((resolve, reject) => {
    const tempPath = `${destPath}.tmp`;
    const file = fs.createWriteStream(tempPath);
    https.get(url, (response) => {
      if (response.statusCode === 301 || response.statusCode === 302) {
        if (response.headers.location) {
          return downloadFile(response.headers.location, destPath).then(resolve).catch(reject);
        }
      }
      if (response.statusCode !== 200) {
        return reject(new Error(`Failed to download ${url}, status code: ${response.statusCode}`));
      }

      response.pipe(file);
      file.on('finish', () => {
        file.close();
        (async () => {
          try {
            const image = sharp(tempPath);
            const metadata = await image.metadata();
            const width = metadata.width || 1600;
            const maxWidth = width > 1600 ? 1600 : width;

            await image
              .resize({ width: maxWidth, withoutEnlargement: true })
              .jpeg({ quality: 82, progressive: true, mozjpeg: true })
              .toFile(destPath);

            const stats = fs.statSync(destPath);
            fs.unlinkSync(tempPath);
            resolve(stats.size);
          } catch (err) {
            fs.unlinkSync(tempPath, { force: true });
            reject(err);
          }
        })();
      });
    }).on('error', (err) => {
      fs.unlinkSync(tempPath, { force: true });
      reject(err);
    });
  });
}

async function run() {
  console.log(`Starting image download and sync for ${IMAGE_INVENTORY.length} images...`);

  for (const item of IMAGE_INVENTORY) {
    const dest = path.join(TARGET_DIR, item.filename);
    const localUrl = `/images/${item.filename}`;
    try {
      console.log(`[${item.key}] Downloading ${item.url}...`);
      const sizeBytes = await downloadFile(item.url, dest);
      console.log(` -> Saved to ${dest} (${sizeBytes} bytes)`);

      await syncImageRecord({
        key: item.key,
        label: item.label,
        category: item.category,
        originalUrl: item.url,
        localUrl: localUrl,
        filename: item.filename,
        sizeBytes: sizeBytes,
        updatedAt: new Date().toISOString()
      });
      console.log(` -> Synced metadata to local catalog and Firestore (portfolio_images/${item.key})`);
    } catch (err) {
      console.error(`Error processing ${item.key}:`, err);
    }
  }

  console.log('\nAll images downloaded and processed successfully!');
}

run();
