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
  ParseIntPipe,
  ForbiddenException,
} from '@nestjs/common';
import { UsersService } from './users.service';
import { CreateUserDto } from './dto/create-user.dto';
import { UpdateUserDto } from './dto/update-user.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth/jwt-auth.guard';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';

@Controller('users')
@ApiTags('users')
@ApiBearerAuth('access-token')
@UseGuards(JwtAuthGuard) // Todas las rutas requieren autenticación
export class UsersController {
  constructor(private readonly usersService: UsersService) {}

  @Post()
  @ApiOperation({ summary: 'Create a new user' })
  create(@Body() createUserDto: CreateUserDto) {
    return this.usersService.create(createUserDto);
  }

  @Get()
  @ApiOperation({ summary: 'Get paginated list of users' })
  findAll(
    @Query('page') page?: string,
    @Query('limit') limit?: string,
    @Query('search') search?: string,
  ) {
    const pageNumber = page ? parseInt(page, 10) : 1;
    const limitNumber = limit ? parseInt(limit, 10) : 10;

    return this.usersService.findAll({
      page: pageNumber,
      limit: limitNumber,
      search,
    });
  }

  @Get('profile')
  @ApiOperation({ summary: 'Get authenticated user profile' })
  getProfile(@Request() req) {
    // Obtener perfil del usuario autenticado
    return this.usersService.findById(req.user.id);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get user by id' })
  findOne(@Param('id', ParseIntPipe) id: number, @Request() req) {
    // Solo admins pueden ver otros usuarios, o el mismo usuario
    if (req.user.id !== id && !req.user.isAdmin) {
      throw new ForbiddenException('No tienes permisos para ver este usuario');
    }

    return this.usersService.findById(id);
  }

  @Patch('profile')
  @ApiOperation({ summary: 'Update authenticated user profile' })
  updateProfile(@Request() req, @Body() updateUserDto: UpdateUserDto) {
    // Usuario puede actualizar su propio perfil
    return this.usersService.update(req.user.id, updateUserDto);
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Update a user' })
  update(
    @Param('id', ParseIntPipe) id: number,
    @Body() updateUserDto: UpdateUserDto,
    @Request() req,
  ) {
    // Solo admins pueden actualizar otros usuarios, o el mismo usuario
    if (req.user.id !== id && !req.user.isAdmin) {
      throw new ForbiddenException(
        'No tienes permisos para actualizar este usuario',
      );
    }

    return this.usersService.update(id, updateUserDto);
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Delete a user' })
  remove(@Param('id', ParseIntPipe) id: number, @Request() req) {
    // Solo admins pueden eliminar usuarios
    if (!req.user.isAdmin) {
      throw new ForbiddenException(
        'Solo los administradores pueden eliminar usuarios',
      );
    }

    // No permitir auto-eliminación
    if (req.user.id === id) {
      throw new ForbiddenException('No puedes eliminar tu propia cuenta');
    }

    return this.usersService.remove(id);
  }

  @Patch(':id/activate')
  @ApiOperation({ summary: 'Activate a user' })
  activate(@Param('id', ParseIntPipe) id: number, @Request() req) {
    // Solo admins
    if (!req.user.isAdmin) {
      throw new ForbiddenException(
        'Solo los administradores pueden activar usuarios',
      );
    }

    return this.usersService.activate(id);
  }

  @Patch(':id/deactivate')
  @ApiOperation({ summary: 'Deactivate a user' })
  deactivate(@Param('id', ParseIntPipe) id: number, @Request() req) {
    // Solo admins
    if (!req.user.isAdmin) {
      throw new ForbiddenException(
        'Solo los administradores pueden desactivar usuarios',
      );
    }

    // No permitir auto-desactivación
    if (req.user.id === id) {
      throw new ForbiddenException('No puedes desactivar tu propia cuenta');
    }

    return this.usersService.deactivate(id);
  }

  @Get(':id/orders')
  @ApiOperation({ summary: 'Get user orders' })
  getUserOrders(@Param('id', ParseIntPipe) id: number, @Request() req) {
    // Solo el usuario puede ver sus propias órdenes o admins
    if (req.user.id !== id && !req.user.isAdmin) {
      throw new ForbiddenException(
        'No tienes permisos para ver las órdenes de este usuario',
      );
    }

    return this.usersService.getUserOrders(id);
  }

  @Post(':id/change-role')
  @ApiOperation({ summary: 'Change user role' })
  changeUserRole(
    @Param('id', ParseIntPipe) id: number,
    @Body() roleData: { role: string },
    @Request() req,
  ) {
    // Solo admins pueden cambiar roles
    if (!req.user.isAdmin) {
      throw new ForbiddenException(
        'Solo los administradores pueden cambiar roles',
      );
    }

    return this.usersService.changeRole(id, roleData.role);
  }
}
