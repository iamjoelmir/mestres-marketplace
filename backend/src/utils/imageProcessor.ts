import sharp from 'sharp';
import path from 'path';
import fs from 'fs/promises';

export interface ImageProcessOptions {
  width?: number;
  height?: number;
  quality?: number;
}

export const processImage = async (
  inputPath: string,
  options: ImageProcessOptions = {}
): Promise<string> => {
  const { width = 800, height, quality = 80 } = options;

  const outputPath = inputPath.replace(
    path.extname(inputPath),
    '-optimized' + path.extname(inputPath)
  );

  await sharp(inputPath)
    .resize(width, height, {
      fit: 'inside',
      withoutEnlargement: true,
    })
    .jpeg({ quality })
    .toFile(outputPath);

  // Deletar arquivo original
  await fs.unlink(inputPath);

  return outputPath;
};

export const deleteImage = async (imagePath: string): Promise<void> => {
  try {
    await fs.unlink(imagePath);
  } catch (error) {
    console.error('Erro ao deletar imagem:', error);
  }
};
