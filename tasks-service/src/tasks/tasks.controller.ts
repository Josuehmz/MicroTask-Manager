import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  UseGuards,
  Request,
  Query,
  ParseUUIDPipe,
} from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiBearerAuth,
  ApiQuery,
  ApiParam,
} from '@nestjs/swagger';
import { TasksService, TaskFilters } from './tasks.service';
import { CreateTaskDto } from './dto/create-task.dto';
import { UpdateTaskDto } from './dto/update-task.dto';
import { AuthGuard } from '../auth/auth.guard';
import { TaskStatus, TaskPriority } from './entities/task.entity';

@ApiTags('Tasks')
@Controller('tasks')
@UseGuards(AuthGuard)
@ApiBearerAuth()
export class TasksController {
  constructor(private readonly tasksService: TasksService) {}

  @Post()
  @ApiOperation({ summary: 'Crear una nueva tarea' })
  @ApiResponse({
    status: 201,
    description: 'Tarea creada exitosamente',
    schema: {
      type: 'object',
      properties: {
        id: { type: 'string' },
        title: { type: 'string' },
        description: { type: 'string' },
        status: { type: 'string' },
        priority: { type: 'string' },
        createdBy: { type: 'string' },
        assignedTo: { type: 'string', nullable: true },
        dueDate: { type: 'string', nullable: true },
        createdAt: { type: 'string' },
        updatedAt: { type: 'string' },
      },
    },
  })
  @ApiResponse({ status: 400, description: 'Datos de entrada inválidos' })
  @ApiResponse({ status: 401, description: 'No autenticado' })
  create(@Body() createTaskDto: CreateTaskDto, @Request() req) {
    return this.tasksService.create(createTaskDto, req.user.id);
  }

  @Get()
  @ApiOperation({ summary: 'Obtener todas las tareas con filtros y paginación' })
  @ApiQuery({ name: 'page', required: false, description: 'Número de página', example: 1 })
  @ApiQuery({ name: 'limit', required: false, description: 'Tareas por página', example: 10 })
  @ApiQuery({ name: 'status', required: false, enum: TaskStatus, description: 'Filtrar por estado' })
  @ApiQuery({ name: 'priority', required: false, enum: TaskPriority, description: 'Filtrar por prioridad' })
  @ApiQuery({ name: 'search', required: false, description: 'Buscar en título y descripción' })
  @ApiQuery({ name: 'assignedTo', required: false, description: 'Filtrar por usuario asignado' })
  @ApiResponse({
    status: 200,
    description: 'Lista de tareas obtenida exitosamente',
    schema: {
      type: 'object',
      properties: {
        tasks: {
          type: 'array',
          items: {
            type: 'object',
            properties: {
              id: { type: 'string' },
              title: { type: 'string' },
              description: { type: 'string' },
              status: { type: 'string' },
              priority: { type: 'string' },
              createdBy: { type: 'string' },
              assignedTo: { type: 'string', nullable: true },
              dueDate: { type: 'string', nullable: true },
              createdAt: { type: 'string' },
              updatedAt: { type: 'string' },
            },
          },
        },
        total: { type: 'number' },
        page: { type: 'number' },
        limit: { type: 'number' },
        totalPages: { type: 'number' },
      },
    },
  })
  @ApiResponse({ status: 401, description: 'No autenticado' })
  findAll(@Query() filters: TaskFilters, @Request() req) {
    return this.tasksService.findAll(filters, req.user.id);
  }

  @Get('stats')
  @ApiOperation({ summary: 'Obtener estadísticas de tareas del usuario' })
  @ApiResponse({
    status: 200,
    description: 'Estadísticas obtenidas exitosamente',
    schema: {
      type: 'object',
      properties: {
        total: { type: 'number' },
        todo: { type: 'number' },
        inProgress: { type: 'number' },
        completed: { type: 'number' },
        completionRate: { type: 'number' },
      },
    },
  })
  @ApiResponse({ status: 401, description: 'No autenticado' })
  getStats(@Request() req) {
    return this.tasksService.getTaskStats(req.user.id);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Obtener una tarea por ID' })
  @ApiParam({ name: 'id', description: 'ID de la tarea', example: '123e4567-e89b-12d3-a456-426614174000' })
  @ApiResponse({
    status: 200,
    description: 'Tarea obtenida exitosamente',
    schema: {
      type: 'object',
      properties: {
        id: { type: 'string' },
        title: { type: 'string' },
        description: { type: 'string' },
        status: { type: 'string' },
        priority: { type: 'string' },
        createdBy: { type: 'string' },
        assignedTo: { type: 'string', nullable: true },
        dueDate: { type: 'string', nullable: true },
        createdAt: { type: 'string' },
        updatedAt: { type: 'string' },
      },
    },
  })
  @ApiResponse({ status: 404, description: 'Tarea no encontrada' })
  @ApiResponse({ status: 403, description: 'Sin permisos para ver esta tarea' })
  @ApiResponse({ status: 401, description: 'No autenticado' })
  findOne(@Param('id', ParseUUIDPipe) id: string, @Request() req) {
    return this.tasksService.findOne(id, req.user.id);
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Actualizar una tarea' })
  @ApiParam({ name: 'id', description: 'ID de la tarea', example: '123e4567-e89b-12d3-a456-426614174000' })
  @ApiResponse({
    status: 200,
    description: 'Tarea actualizada exitosamente',
    schema: {
      type: 'object',
      properties: {
        id: { type: 'string' },
        title: { type: 'string' },
        description: { type: 'string' },
        status: { type: 'string' },
        priority: { type: 'string' },
        createdBy: { type: 'string' },
        assignedTo: { type: 'string', nullable: true },
        dueDate: { type: 'string', nullable: true },
        completedAt: { type: 'string', nullable: true },
        createdAt: { type: 'string' },
        updatedAt: { type: 'string' },
      },
    },
  })
  @ApiResponse({ status: 400, description: 'Datos de entrada inválidos' })
  @ApiResponse({ status: 404, description: 'Tarea no encontrada' })
  @ApiResponse({ status: 403, description: 'Sin permisos para actualizar esta tarea' })
  @ApiResponse({ status: 401, description: 'No autenticado' })
  update(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() updateTaskDto: UpdateTaskDto,
    @Request() req,
  ) {
    return this.tasksService.update(id, updateTaskDto, req.user.id);
  }

  @Patch(':id/assign')
  @ApiOperation({ summary: 'Asignar una tarea a un usuario' })
  @ApiParam({ name: 'id', description: 'ID de la tarea', example: '123e4567-e89b-12d3-a456-426614174000' })
  @ApiResponse({
    status: 200,
    description: 'Tarea asignada exitosamente',
    schema: {
      type: 'object',
      properties: {
        id: { type: 'string' },
        title: { type: 'string' },
        assignedTo: { type: 'string' },
      },
    },
  })
  @ApiResponse({ status: 404, description: 'Tarea no encontrada' })
  @ApiResponse({ status: 403, description: 'Sin permisos para asignar esta tarea' })
  @ApiResponse({ status: 401, description: 'No autenticado' })
  assignTask(
    @Param('id', ParseUUIDPipe) id: string,
    @Body('assignedTo', ParseUUIDPipe) assignedTo: string,
    @Request() req,
  ) {
    return this.tasksService.assignTask(id, assignedTo, req.user.id);
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Eliminar una tarea' })
  @ApiParam({ name: 'id', description: 'ID de la tarea', example: '123e4567-e89b-12d3-a456-426614174000' })
  @ApiResponse({ status: 200, description: 'Tarea eliminada exitosamente' })
  @ApiResponse({ status: 404, description: 'Tarea no encontrada' })
  @ApiResponse({ status: 403, description: 'Sin permisos para eliminar esta tarea' })
  @ApiResponse({ status: 401, description: 'No autenticado' })
  remove(@Param('id', ParseUUIDPipe) id: string, @Request() req) {
    return this.tasksService.remove(id, req.user.id);
  }
}
