import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { User, UserDocument, UserStatus } from './schemas/user.schema';

export interface UserFilters {
  search?: string;
  page?: number;
  limit?: number;
}

export interface PaginatedUsers {
  users: User[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

@Injectable()
export class UsersService {
  constructor(
    @InjectModel(User.name)
    private userModel: Model<UserDocument>,
  ) {}

  async findAll(filters: UserFilters = {}, currentUserId: string): Promise<PaginatedUsers> {
    const { page = 1, limit = 10, search } = filters;
    const skip = (page - 1) * limit;

    const query: any = { status: UserStatus.ACTIVE };

    if (search) {
      query.$or = [
        { firstName: { $regex: search, $options: 'i' } },
        { lastName: { $regex: search, $options: 'i' } },
        { email: { $regex: search, $options: 'i' } }
      ];
    }

    const [users, total] = await Promise.all([
      this.userModel.find(query)
        .select('_id email firstName lastName role status avatar lastLoginAt createdAt')
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .exec(),
      this.userModel.countDocuments(query).exec()
    ]);

    return {
      users,
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    };
  }

  async findById(id: string): Promise<User> {
    const user = await this.userModel.findById(id)
      .select('_id email firstName lastName role status avatar lastLoginAt createdAt updatedAt')
      .exec();

    if (!user) {
      throw new NotFoundException('Usuario no encontrado');
    }

    return user;
  }

  async findAssignableUsers(search?: string): Promise<Partial<User>[]> {
    const query: any = { status: UserStatus.ACTIVE };

    if (search) {
      query.$or = [
        { firstName: { $regex: search, $options: 'i' } },
        { lastName: { $regex: search, $options: 'i' } },
        { email: { $regex: search, $options: 'i' } }
      ];
    }

    return this.userModel.find(query)
      .select('_id email firstName lastName avatar')
      .sort({ firstName: 1 })
      .limit(20)
      .exec();
  }

  async getUserStats(): Promise<any> {
    const [total, active, inactive, suspended] = await Promise.all([
      this.userModel.countDocuments().exec(),
      this.userModel.countDocuments({ status: UserStatus.ACTIVE }).exec(),
      this.userModel.countDocuments({ status: UserStatus.INACTIVE }).exec(),
      this.userModel.countDocuments({ status: UserStatus.SUSPENDED }).exec(),
    ]);

    return {
      total,
      active,
      inactive,
      suspended,
      activePercentage: total > 0 ? Math.round((active / total) * 100) : 0,
    };
  }
}
