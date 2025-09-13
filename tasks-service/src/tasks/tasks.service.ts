import { Injectable, NotFoundException, ForbiddenException, BadRequestException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { Task, TaskDocument, TaskStatus } from './schemas/task.schema';
import { CreateTaskDto } from './dto/create-task.dto';
import { UpdateTaskDto } from './dto/update-task.dto';
import { AuditService } from '../audit/audit.service';

export interface TaskFilters {
  status?: TaskStatus;
  priority?: string;
  assignedTo?: string;
  createdBy?: string;
  search?: string;
  page?: number;
  limit?: number;
}

export interface PaginatedTasks {
  tasks: Task[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

@Injectable()
export class TasksService {
  constructor(
    @InjectModel(Task.name)
    private taskModel: Model<TaskDocument>,
    private auditService: AuditService,
  ) {}

  async create(createTaskDto: CreateTaskDto, userId: string): Promise<Task> {
    const task = new this.taskModel({
      ...createTaskDto,
      createdBy: new Types.ObjectId(userId),
      dueDate: createTaskDto.dueDate ? new Date(createTaskDto.dueDate) : undefined,
    });

    const savedTask = await task.save();

    // Registrar en auditoría
    await this.auditService.logTaskAction({
      taskId: savedTask._id.toString(),
      userId,
      action: 'CREATE',
      details: { title: savedTask.title, status: savedTask.status },
    });

    return savedTask;
  }

  async findAll(filters: TaskFilters = {}, userId: string): Promise<PaginatedTasks> {
    const { page = 1, limit = 10, search, ...otherFilters } = filters;
    const skip = (page - 1) * limit;

    const query: any = {};

    // Aplicar filtros
    if (otherFilters.status) {
      query.status = otherFilters.status;
    }
    if (otherFilters.priority) {
      query.priority = otherFilters.priority;
    }
    if (otherFilters.assignedTo) {
      query.assignedTo = new Types.ObjectId(otherFilters.assignedTo);
    }
    if (otherFilters.createdBy) {
      query.createdBy = new Types.ObjectId(otherFilters.createdBy);
    }

    // Solo mostrar tareas propias o asignadas al usuario
    query.$or = [
      { createdBy: new Types.ObjectId(userId) },
      { assignedTo: new Types.ObjectId(userId) }
    ];

    // Búsqueda por texto
    if (search) {
      query.$and = [
        { $or: query.$or }, // Mantener el filtro de usuario
        {
          $or: [
            { title: { $regex: search, $options: 'i' } },
            { description: { $regex: search, $options: 'i' } }
          ]
        }
      ];
      delete query.$or; // Remover el anterior $or ya que está en $and
    }

    const [tasks, total] = await Promise.all([
      this.taskModel.find(query)
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .exec(),
      this.taskModel.countDocuments(query).exec()
    ]);

    return {
      tasks,
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    };
  }

  async findOne(id: string, userId: string): Promise<Task> {
    if (!Types.ObjectId.isValid(id)) {
      throw new NotFoundException('ID de tarea inválido');
    }

    const task = await this.taskModel.findById(id).exec();

    if (!task) {
      throw new NotFoundException('Tarea no encontrada');
    }

    // Verificar permisos: solo el creador o el asignado pueden ver la tarea
    const userObjectId = new Types.ObjectId(userId);
    if (!task.createdBy.equals(userObjectId) && 
        (!task.assignedTo || !task.assignedTo.equals(userObjectId))) {
      throw new ForbiddenException('No tienes permisos para ver esta tarea');
    }

    return task;
  }

  async update(id: string, updateTaskDto: UpdateTaskDto, userId: string): Promise<Task> {
    const task = await this.findOne(id, userId);

    // Solo el creador puede actualizar la tarea
    const userObjectId = new Types.ObjectId(userId);
    if (!task.createdBy.equals(userObjectId)) {
      throw new ForbiddenException('Solo el creador puede actualizar esta tarea');
    }

    const updateData: any = { ...updateTaskDto };

    // Si se está marcando como completada, establecer fecha de completado
    if (updateTaskDto.status === TaskStatus.COMPLETED && task.status !== TaskStatus.COMPLETED) {
      updateData.completedAt = new Date();
    }

    // Si se está cambiando de completada a otro estado, limpiar fecha de completado
    if (updateTaskDto.status && updateTaskDto.status !== TaskStatus.COMPLETED) {
      updateData.completedAt = null;
    }

    // Actualizar fecha límite si se proporciona
    if (updateTaskDto.dueDate) {
      updateData.dueDate = new Date(updateTaskDto.dueDate);
    }

    const updatedTask = await this.taskModel.findByIdAndUpdate(
      id, 
      updateData, 
      { new: true }
    ).exec();

    // Registrar en auditoría
    await this.auditService.logTaskAction({
      taskId: id,
      userId,
      action: 'UPDATE',
      details: updateTaskDto,
    });

    return updatedTask;
  }

  async remove(id: string, userId: string): Promise<void> {
    const task = await this.findOne(id, userId);

    // Solo el creador puede eliminar la tarea
    const userObjectId = new Types.ObjectId(userId);
    if (!task.createdBy.equals(userObjectId)) {
      throw new ForbiddenException('Solo el creador puede eliminar esta tarea');
    }

    await this.taskModel.findByIdAndDelete(id).exec();

    // Registrar en auditoría
    await this.auditService.logTaskAction({
      taskId: id,
      userId,
      action: 'DELETE',
      details: { title: task.title },
    });
  }

  async assignTask(id: string, assignedToUserId: string, userId: string): Promise<Task> {
    const task = await this.findOne(id, userId);

    // Solo el creador puede asignar la tarea
    const userObjectId = new Types.ObjectId(userId);
    if (!task.createdBy.equals(userObjectId)) {
      throw new ForbiddenException('Solo el creador puede asignar esta tarea');
    }

    const updatedTask = await this.taskModel.findByIdAndUpdate(
      id,
      { assignedTo: new Types.ObjectId(assignedToUserId) },
      { new: true }
    ).exec();

    // Registrar en auditoría
    await this.auditService.logTaskAction({
      taskId: id,
      userId,
      action: 'ASSIGN',
      details: { assignedTo: assignedToUserId },
    });

    return updatedTask;
  }

  async getTaskStats(userId: string): Promise<any> {
    const userObjectId = new Types.ObjectId(userId);
    
    const [total, todo, inProgress, completed] = await Promise.all([
      this.taskModel.countDocuments({ createdBy: userObjectId }).exec(),
      this.taskModel.countDocuments({ createdBy: userObjectId, status: TaskStatus.TODO }).exec(),
      this.taskModel.countDocuments({ createdBy: userObjectId, status: TaskStatus.IN_PROGRESS }).exec(),
      this.taskModel.countDocuments({ createdBy: userObjectId, status: TaskStatus.COMPLETED }).exec(),
    ]);

    return {
      total,
      todo,
      inProgress,
      completed,
      completionRate: total > 0 ? Math.round((completed / total) * 100) : 0,
    };
  }
}
