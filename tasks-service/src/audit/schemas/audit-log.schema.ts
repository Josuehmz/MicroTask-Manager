import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';

export type AuditLogDocument = AuditLog & Document;

@Schema({ timestamps: true })
export class AuditLog {
  @Prop({ required: true })
  taskId: string;

  @Prop({ required: true })
  userId: string;

  @Prop({ required: true })
  action: string; // CREATE, UPDATE, DELETE, ASSIGN, etc.

  @Prop({ type: Object })
  details: Record<string, any>;

  @Prop({ default: Date.now })
  timestamp: Date;

  @Prop()
  userAgent?: string;

  @Prop()
  ipAddress?: string;
}

export const AuditLogSchema = SchemaFactory.createForClass(AuditLog);
