import { Injectable, NotFoundException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { PrismaService } from '../prisma/prisma.service';
import * as fs from 'fs';
import * as path from 'path';
import { v4 as uuidv4 } from 'uuid';

@Injectable()
export class UploadService {
    private uploadDir: string;

    constructor(
        private prisma: PrismaService,
        private configService: ConfigService,
    ) {
        this.uploadDir = this.configService.get('UPLOAD_DIR') || './uploads';

        // Ensure upload directory exists
        if (!fs.existsSync(this.uploadDir)) {
            fs.mkdirSync(this.uploadDir, { recursive: true });
        }
    }

    async uploadFile(file: Express.Multer.File, userId: string) {
        const fileId = uuidv4();
        const ext = path.extname(file.originalname);
        const fileName = `${fileId}${ext}`;
        const filePath = path.join(this.uploadDir, fileName);

        // Write file
        fs.writeFileSync(filePath, file.buffer);

        // Get base URL
        const baseUrl = this.configService.get('API_URL') || 'http://localhost:4000';
        const url = `${baseUrl}/uploads/${fileName}`;

        // Save to database
        const upload = await this.prisma.fileUpload.create({
            data: {
                originalName: file.originalname,
                fileName,
                mimeType: file.mimetype,
                size: file.size,
                url,
                uploadedBy: userId,
            },
        });

        return {
            id: upload.id,
            url: upload.url,
            originalName: upload.originalName,
            mimeType: upload.mimeType,
            size: upload.size,
        };
    }

    async deleteFile(fileId: string, userId: string) {
        const file = await this.prisma.fileUpload.findUnique({
            where: { id: fileId },
        });

        if (!file) {
            throw new NotFoundException('File not found');
        }

        // Only allow uploader to delete
        if (file.uploadedBy !== userId) {
            throw new NotFoundException('File not found');
        }

        // Delete from filesystem
        const filePath = path.join(this.uploadDir, file.fileName);
        if (fs.existsSync(filePath)) {
            fs.unlinkSync(filePath);
        }

        // Delete from database
        await this.prisma.fileUpload.delete({ where: { id: fileId } });

        return { message: 'File deleted successfully' };
    }
}
