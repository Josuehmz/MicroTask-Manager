import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { AuditLog, AuditLogDocument } from './schemas/audit-log.schema';

export interface TaskAuditData {
  taskId: string;
  userId: string;
  action: string;
  details?: Record<string, any>;
  userAgent?: string;
  ipAddress?: string;
}

@Injectable()
export class AuditService {
  constructor(
    @InjectModel(AuditLog.name) private auditLogModel: Model<AuditLogDocument>,
  ) {}

  async logTaskAction(auditData: TaskAuditData): Promise<AuditLog> {
    try {
      const auditLog = new this.auditLogModel({
        ...auditData,
        timestamp: new Date(),
      });

      return await auditLog.save();
    } catch (error) {
      // En caso de error en el log de auditoría, no queremos que falle la operación principal
      console.error('Error al guardar log de auditoría:', error);
      return null;
    }
  }

  async getTaskAuditLog(taskId: string): Promise<AuditLog[]> {
    return this.auditLogModel
      .find({ taskId })
      .sort({ timestamp: -1 })
      .exec();
  }

  async getUserAuditLog(userId: string, limit: number = 50): Promise<AuditLog[]> {
    return this.auditLogModel
      .find({ userId })
      .sort({ timestamp: -1 })
      .limit(limit)
      .exec();
  }

  async getAuditStats(userId: string): Promise<any> {
    const pipeline = [
      { $match: { userId } },
      {
        $group: {
          _id: '$action',
          count: { $sum: 1 },
        },
      },
    ];

    const results = await this.auditLogModel.aggregate(pipeline).exec();
    
    const stats = {
      CREATE: 0,
      UPDATE: 0,
      DELETE: 0,
      ASSIGN: 0,
    };

    results.forEach((result) => {
      if (stats.hasOwnProperty(result._id)) {
        stats[result._id] = result.count;
      }
    });

    return stats;
  }
}
