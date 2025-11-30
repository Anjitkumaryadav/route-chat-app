import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/sequelize';
import { User } from './models/user.model';
import { Op } from 'sequelize';
import { CreateUserDto } from './dto/create-user.dto';
import { UpdateUserDto } from './dto/update-user.dto';
import { ConflictException } from '@nestjs/common';

@Injectable()
export class UsersService {
    constructor(
        @InjectModel(User)
        private userModel: typeof User,
    ) { }

    async create(createUserDto: CreateUserDto): Promise<User> {
        try {
            return await this.userModel.create(createUserDto as any);
        } catch (error) {
            if (error.name === 'SequelizeUniqueConstraintError') {
                const fields = Object.keys(error.fields).join(', ');
                throw new ConflictException(`${fields} already exists`);
            }
            throw error;
        }
    }

    async findOneByEmail(email: string): Promise<User | null> {
        return this.userModel.findOne({ where: { email } });
    }

    async findOneById(id: string): Promise<User | null> {
        return this.userModel.findByPk(id);
    }

    async update(id: string, updateData: UpdateUserDto): Promise<[number, User[]]> {
        return this.userModel.update(updateData, { where: { id }, returning: true });
    }

    async findMatchingUsers(source: string, destination: string, currentUserId: string): Promise<User[]> {
        // Simple matching logic:
        // 1. Same source AND same destination (High priority)
        // 2. Same source OR same destination (Medium/Low priority)
        // We can fetch all and sort in memory or use complex query.
        // For MVP, let's fetch potential matches and sort.

        const users = await this.userModel.findAll({
            where: {
                id: { [Op.ne]: currentUserId },
                [Op.or]: [
                    { source },
                    { destination },
                ],
            },
        });
        console.log("user is here", users)

        return users.sort((a, b) => {
            const aScore = (a.source === source ? 2 : 0) + (a.destination === destination ? 1 : 0);
            const bScore = (b.source === source ? 2 : 0) + (b.destination === destination ? 1 : 0);
            return bScore - aScore;
        });
    }
}
