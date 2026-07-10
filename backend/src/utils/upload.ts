import multer from 'multer';
import path from 'path';
import fs from 'fs';
import { config } from '../config';

// Criar pasta de uploads se não existir
const createUploadsFolder = () => {
  const folders = [
    path.join(config.uploadPath, 'perfil'),
    path.join(config.uploadPath, 'portfolio'),
  ];

  folders.forEach((folder) => {
    if (!fs.existsSync(folder)) {
      fs.mkdirSync(folder, { recursive: true });
    }
  });
};

createUploadsFolder();

// Configuração de armazenamento
const storage = multer.diskStorage({
  destination: (_req, file, cb) => {
    const folder = file.fieldname === 'fotoPerfil' ? 'perfil' : 'portfolio';
    cb(null, path.join(config.uploadPath, folder));
  },
  filename: (_req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1e9);
    cb(
      null,
      file.fieldname + '-' + uniqueSuffix + path.extname(file.originalname)
    );
  },
});

// Filtro de arquivos (apenas imagens)
const fileFilter = (_req: any, file: Express.Multer.File, cb: any) => {
  const allowedTypes = /jpeg|jpg|png|webp/;
  const extname = allowedTypes.test(
    path.extname(file.originalname).toLowerCase()
  );
  const mimetype = allowedTypes.test(file.mimetype);

  if (mimetype && extname) {
    return cb(null, true);
  } else {
    cb(new Error('Apenas imagens são permitidas (jpeg, jpg, png, webp)'));
  }
};

export const upload = multer({
  storage,
  limits: { fileSize: config.maxFileSize },
  fileFilter,
});
