import multer from 'multer';
import path from 'path';
import { fileURLToPath } from 'url';
import { v2 as cloudinary } from 'cloudinary';

const dir = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', 'uploads');

// Cloudinary is used when its env vars are set (needed for hosting such as Render,
// where local files are wiped). Otherwise images are saved to server/uploads.
export const useCloud = !!(process.env.CLOUDINARY_CLOUD_NAME && process.env.CLOUDINARY_API_KEY && process.env.CLOUDINARY_API_SECRET);

if (useCloud) {
  cloudinary.config({
    cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
    api_key: process.env.CLOUDINARY_API_KEY,
    api_secret: process.env.CLOUDINARY_API_SECRET,
  });
}

const storage = useCloud
  ? multer.memoryStorage()
  : multer.diskStorage({
      destination: dir,
      filename: (req, file, cb) =>
        cb(null, `${Date.now()}-${Math.round(Math.random() * 1e6)}${path.extname(file.originalname).toLowerCase()}`),
    });

const upload = multer({
  storage,
  limits: { fileSize: 5 * 1024 * 1024 },
  fileFilter: (req, file, cb) =>
    file.mimetype.startsWith('image/') ? cb(null, true) : cb(new Error('Only image files are allowed.')),
});

// Turns uploaded files into image URLs to store on the listing
export async function imageUrls(files = []) {
  if (!useCloud) return files.map((f) => `/uploads/${f.filename}`);
  return Promise.all(
    files.map(
      (f) =>
        new Promise((resolve, reject) => {
          cloudinary.uploader
            .upload_stream({ folder: 'stayly' }, (err, result) => (err ? reject(err) : resolve(result.secure_url)))
            .end(f.buffer);
        })
    )
  );
}

export default upload;
