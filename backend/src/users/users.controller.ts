import { Controller, Get, UseGuards, Request, Post, Body, UsePipes, ValidationPipe, Put, Query } from '@nestjs/common';
import { UsersService } from './users.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { CreateUserDto } from './dto/create-user.dto';
import { UpdateUserDto } from './dto/update-user.dto';
import { FilterUserDto } from './dto/filter-user.dto';

@Controller('user')
export class UsersController {
    constructor(private readonly usersService: UsersService) { }

    @UseGuards(JwtAuthGuard)
    @Get('me')
    getProfile(@Request() req) {
        return req.user;
    }

    @Post()
    @UsePipes(new ValidationPipe())
    create(@Body() createUserDto: CreateUserDto) {
        return this.usersService.create(createUserDto);
    }

    @UseGuards(JwtAuthGuard)
    @Put('me')
    @UsePipes(new ValidationPipe())
    update(@Request() req, @Body() updateUserDto: UpdateUserDto) {
        return this.usersService.update(req.user.id, updateUserDto);
    }

    @Get()
    findAll(@Query() filterUserDto: FilterUserDto) {

        return [];
    }

    @UseGuards(JwtAuthGuard)
    @Get('recommend')
    async getRecommendations(@Request() req) {
        const userId = req.user.id;
        const user = await this.usersService.findOneById(userId);
        if (!user) return [];
        return this.usersService.findMatchingUsers(user.source, user.destination, user.id);
    }
}
