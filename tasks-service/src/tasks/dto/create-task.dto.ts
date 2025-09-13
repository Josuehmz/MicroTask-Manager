import { IsString, IsEnum, IsOptional, IsDateString, IsArray, IsUUID, MinLength, MaxLength } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { TaskPriority } from '../entities/task.entity';

export class CreateTaskDto {
  @ApiProperty({
    description: 'Título de la tarea',
    example: 'Implementar autenticación JWT',
    minLength: 3,
    maxLength: 200
  })
  @IsString({ message: 'El título debe ser una cadena de texto' })
  @MinLength(3, { message: 'El título debe tener al menos 3 caracteres' })
  @MaxLength(200, { message: 'El título no puede tener más de 200 caracteres' })
  title: string;

  @ApiProperty({
    description: 'Descripción detallada de la tarea',
    example: 'Implementar el sistema de autenticación usando JWT con refresh tokens'
  })
  @IsString({ message: 'La descripción debe ser una cadena de texto' })
  @MinLength(10, { message: 'La descripción debe tener al menos 10 caracteres' })
  description: string;

  @ApiPropertyOptional({
    description: 'Prioridad de la tarea',
    enum: TaskPriority,
    example: TaskPriority.HIGH
  })
  @IsOptional()
  @IsEnum(TaskPriority, { message: 'La prioridad debe ser: low, medium, high o urgent' })
  priority?: TaskPriority;

  @ApiPropertyOptional({
    description: 'ID del usuario asignado a la tarea',
    example: '123e4567-e89b-12d3-a456-426614174000'
  })
  @IsOptional()
  @IsUUID(4, { message: 'El ID del usuario asignado debe ser un UUID válido' })
  assignedTo?: string;

  @ApiPropertyOptional({
    description: 'Fecha límite para completar la tarea',
    example: '2024-12-31T23:59:59.000Z'
  })
  @IsOptional()
  @IsDateString({}, { message: 'La fecha límite debe ser una fecha válida en formato ISO 8601' })
  dueDate?: string;

  @ApiPropertyOptional({
    description: 'Notas adicionales sobre la tarea',
    example: 'Recordar implementar validación de tokens expirados'
  })
  @IsOptional()
  @IsString({ message: 'Las notas deben ser una cadena de texto' })
  notes?: string;

  @ApiPropertyOptional({
    description: 'Etiquetas para categorizar la tarea',
    example: ['backend', 'security', 'authentication'],
    type: [String]
  })
  @IsOptional()
  @IsArray({ message: 'Las etiquetas deben ser un array' })
  @IsString({ each: true, message: 'Cada etiqueta debe ser una cadena de texto' })
  tags?: string[];
}
