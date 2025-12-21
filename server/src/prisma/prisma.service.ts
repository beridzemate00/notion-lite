import { Injectable, OnModuleInit, OnModuleDestroy } from '@nestjs/common';
import { PrismaClient } from '@prisma/client';

@Injectable()
export class PrismaService extends PrismaClient implements OnModuleInit, OnModuleDestroy {
    async onModuleInit() {
        await this.$connect();
    }

    async onModuleDestroy() {
        await this.$disconnect();
    }

    async cleanDatabase() {
        if (process.env.NODE_ENV === 'production') {
            throw new Error('cleanDatabase is not allowed in production');
        }

        // Delete in correct order to avoid foreign key constraints
        await this.comment.deleteMany();
        await this.pageVersion.deleteMany();
        await this.pageShare.deleteMany();
        await this.block.deleteMany();
        await this.page.deleteMany();
        await this.workspaceMember.deleteMany();
        await this.workspace.deleteMany();
        await this.session.deleteMany();
        await this.fileUpload.deleteMany();
        await this.user.deleteMany();
    }
}
